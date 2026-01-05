# Reset and seed SDMIS dev data (Windows PowerShell)
# - Truncates app tables in Postgres (CASCADE)
# - Inserts sample casernes
# - Creates sample vehicles (teams) via API
# - Creates sample incidents via API and links an intervention

param(
    [string]$ApiBase = "http://localhost:8081",
    [string]$DbContainer = "sdmis_db",
    [string]$DbName = "sdmis_db",
    [string]$DbUser = "sdmis_user",
    [string]$DbPassword = "sdmis_pass",
    [switch]$SkipDbReset
)

$ErrorActionPreference = 'Stop'

function Ensure-DbContainer() {
    try {
        $running = (& docker inspect --format '{{.State.Running}}' $DbContainer) 2>$null
    } catch { $running = $null }
    if ($running -ne 'true') {
        Write-Host "Starting database container via docker compose..." -ForegroundColor Yellow
        $proc = Start-Process -FilePath 'docker' -ArgumentList @('compose','up','-d','database') -NoNewWindow -PassThru -Wait
        if ($proc.ExitCode -ne 0) { throw "Failed to start database via docker compose." }
        Start-Sleep -Seconds 3
    }
}

function Wait-Db([int]$TimeoutSec = 60) {
    $deadline = (Get-Date).AddSeconds($TimeoutSec)
    while ((Get-Date) -lt $deadline) {
        try {
            $env:PGPASSWORD = $DbPassword
            $args = @('exec', $DbContainer, 'psql', '-U', $DbUser, '-d', $DbName, '-c', 'SELECT 1;')
            $proc = Start-Process -FilePath 'docker' -ArgumentList $args -NoNewWindow -PassThru -Wait
            if ($proc.ExitCode -eq 0) { return $true }
        } catch { }
        Start-Sleep -Seconds 2
    }
    return $false
}

function Invoke-DbCommand([string]$Sql) {
    Write-Host "[DB] Executing: $Sql" -ForegroundColor Cyan
    $env:PGPASSWORD = $DbPassword
    & docker exec $DbContainer psql -U $DbUser -d $DbName -v ON_ERROR_STOP=1 -c "$Sql"
    if ($LASTEXITCODE -ne 0) {
        throw "psql command failed: $Sql"
    }
}

function Wait-Api([string]$ProbeUrl, [int]$TimeoutSec = 60) {
    $deadline = (Get-Date).AddSeconds($TimeoutSec)
    while ((Get-Date) -lt $deadline) {
        try {
            $r = Invoke-WebRequest -UseBasicParsing -Uri $ProbeUrl -TimeoutSec 5
            if ($r.StatusCode -ge 200 -and $r.StatusCode -lt 500) {
                return $true
            }
        } catch { }
        Start-Sleep -Seconds 2
    }
    return $false
}

Write-Host "Reset & seed starting..." -ForegroundColor Green

if (-not $SkipDbReset) {
    Ensure-DbContainer
    if (-not (Wait-Db 60)) { throw "Database not ready. Try again after a moment." }
    Write-Host "Step 1/4: Truncating app tables in Postgres (CASCADE)" -ForegroundColor Green
    $tables = @(
        'intervention_vehicule',
        'vehicule_position',
        'intervention',
        'historique_incident',
        'incident',
        'type_incident',
        'vehicule',
        'caserne'
    )
    foreach ($t in $tables) {
        Invoke-DbCommand "TRUNCATE TABLE $t CASCADE;"
    }

    Write-Host "Step 2/4: Seeding casernes" -ForegroundColor Green
    $insertCasernes = @"
INSERT INTO caserne (nom, latitude, longitude, capacite_parking) VALUES
('Caserne Lyon-Confluence', 45.740, 4.819, 10),
('Caserne Lyon-Rochat', 45.750, 4.850, 8),
('Caserne Villeurbanne-Cusset', 45.760, 4.890, 12)
ON CONFLICT DO NOTHING;
"@
    Invoke-DbCommand $insertCasernes
} else {
    Write-Host "Skipping DB reset per parameter." -ForegroundColor Yellow
}

Write-Host "Step 3/4: Ensuring API is up ($ApiBase)" -ForegroundColor Green
if (-not (Wait-Api "$ApiBase/api/vehicules/disponibles")) {
    Write-Host "API not reachable, trying to start via docker compose..." -ForegroundColor Yellow
    $proc = Start-Process -FilePath 'docker' -ArgumentList @('compose','up','-d','api') -NoNewWindow -PassThru -Wait
    if ($proc.ExitCode -ne 0) { throw "Failed to start API via docker compose." }
    if (-not (Wait-Api "$ApiBase/api/vehicules/disponibles")) {
        throw "API not reachable at $ApiBase after starting containers."
    }
}

Write-Host "Seeding vehicles (teams)..." -ForegroundColor Green
$vehicles = @(
    @{ caserneId = 1; immatriculation = 'AB-123-CD'; nomRadio = 'FPT-CONF'; statut = 'CASERNE'; disponibilite = $true; capaciteEau = 3000; placesAssis = 6; hauteur = 3.2; latitude = 45.740; longitude = 4.819 },
    @{ caserneId = 2; immatriculation = 'EF-456-GH'; nomRadio = 'EPA-ROCH'; statut = 'CASERNE'; disponibilite = $true; porteeEchelle = 30; placesAssis = 2; hauteur = 3.5; latitude = 45.750; longitude = 4.850 },
    @{ caserneId = 3; immatriculation = 'IJ-789-KL'; nomRadio = 'VLM-VIL'; statut = 'CASERNE'; disponibilite = $true; estMedicalise = $true; placesAssis = 2; hauteur = 1.8; latitude = 45.760; longitude = 4.890 },
    @{ caserneId = 1; immatriculation = 'XX-000-ZZ'; nomRadio = 'VIRT-01'; statut = 'CASERNE'; disponibilite = $true; hauteur = 3.0; latitude = 45.740; longitude = 4.819 }
)

$createdVehicles = @()
foreach ($v in $vehicles) {
    try {
        $body = ($v | ConvertTo-Json -Depth 10)
        $res = Invoke-RestMethod -Uri "$ApiBase/api/vehicules" -Method Post -Body $body -ContentType 'application/json'
        $createdVehicles += $res
        Write-Host "  Created vehicle $($res.nomRadio) (ID: $($res.id))" -ForegroundColor Green
    } catch {
        Write-Host "  Vehicle error: $($_.Exception.Message)" -ForegroundColor Red
        if ($_.ErrorDetails.Message) { Write-Host "    -> $($_.ErrorDetails.Message)" -ForegroundColor Yellow }
    }
}

$createdIncidents = @()
foreach ($i in $incidents) {
    try {
        $body = ($i | ConvertTo-Json -Depth 10)
        $res = Invoke-RestMethod -Uri "$ApiBase/api/incidents" -Method Post -Body $body -ContentType 'application/json'
        $createdIncidents += $res
        Write-Host "  Created incident type=$($res.type) (ID: $($res.id), statut=$($res.statut))" -ForegroundColor Green
    } catch {
        Write-Host "  Incident error: $($_.Exception.Message)" -ForegroundColor Red
        if ($_.ErrorDetails.Message) { Write-Host "    -> $($_.ErrorDetails.Message)" -ForegroundColor Yellow }
    }
}

Write-Host "Step 4/4: Linking an intervention (example)" -ForegroundColor Green
try {
    if ($createdIncidents.Count -gt 1 -and $createdVehicles.Count -ge 2) {
        $interventionReq = @{ incident_id = $createdIncidents[1].id; vehicule_ids = @($createdVehicles[0].id, $createdVehicles[1].id); decision_auto = $false }
        $body = $interventionReq | ConvertTo-Json -Depth 10
        $res = Invoke-RestMethod -Uri "$ApiBase/api/interventions" -Method Post -Body $body -ContentType 'application/json'
        Write-Host "  Intervention created for incident ID $($createdIncidents[1].id)" -ForegroundColor Green
    } else {
        Write-Host "  Skipped: Need >=2 vehicles and >=2 incidents to create example intervention." -ForegroundColor Yellow
    }
} catch {
    Write-Host "  Intervention error: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.ErrorDetails.Message) { Write-Host "    -> $($_.ErrorDetails.Message)" -ForegroundColor Yellow }
}

Write-Host "\nDone!" -ForegroundColor Green
Write-Host ("Check: {0}/api/vehicules/disponibles and {0}/api/incidents" -f $ApiBase)
