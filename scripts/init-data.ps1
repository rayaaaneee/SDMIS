# Initialize SDMIS Database with Fire Stations and Vehicles

# First, insert fire stations directly via SQL
$casernes = @"
INSERT INTO caserne (nom, latitude, longitude, capacite_parking) VALUES
('Caserne Lyon-Confluence', 45.740, 4.819, 10),
('Caserne Lyon-Rochat', 45.750, 4.850, 8),
('Caserne Villeurbanne-Cusset', 45.760, 4.890, 12)
ON CONFLICT DO NOTHING;
"@

Write-Host "Inserting fire stations via SQL..."
# You'll need to run this via psql or pgAdmin:
Write-Host $casernes

# Wait for manual SQL execution
Read-Host "Press Enter after running the SQL above in pgAdmin or psql"

# Now insert vehicles via API
Write-Host "`nInserting vehicles..."

$vehicles = @(
    @{
        caserneId = 1
        immatriculation = "AB-123-CD"
        nomRadio = "FPT-CONF"
        statut = "CASERNE"
        disponibilite = $true
        capaciteEau = 3000
        placesAssis = 6
        hauteur = 3.2
        latitude = 45.740
        longitude = 4.819
    },
    @{
        caserneId = 2
        immatriculation = "EF-456-GH"
        nomRadio = "EPA-ROCH"
        statut = "CASERNE"
        disponibilite = $true
        porteeEchelle = 30
        placesAssis = 2
        hauteur = 3.5
        latitude = 45.750
        longitude = 4.850
    },
    @{
        caserneId = 3
        immatriculation = "IJ-789-KL"
        nomRadio = "VLM-VIL"
        statut = "CASERNE"
        disponibilite = $true
        estMedicalise = $true
        placesAssis = 2
        hauteur = 1.8
        latitude = 45.760
        longitude = 4.890
    },
    @{
        caserneId = 1
        immatriculation = "XX-000-ZZ"
        nomRadio = "VIRT-01"
        statut = "CASERNE"
        disponibilite = $true
        hauteur = 3.0
        latitude = 45.740
        longitude = 4.819
    }
)

foreach ($v in $vehicles) {
    try {
        $body = $v | ConvertTo-Json -Depth 10
        Write-Host "Creating vehicle: $($v.nomRadio)..."
        $result = Invoke-RestMethod -Uri "http://localhost:8081/api/vehicules" -Method Post -Body $body -ContentType "application/json"
        Write-Host "  ✓ Created: $($result.nomRadio) (ID: $($result.id))" -ForegroundColor Green
    }
    catch {
        Write-Host "  ✗ Error: $($_.Exception.Message)" -ForegroundColor Red
        Write-Host "  Response: $($_.ErrorDetails.Message)" -ForegroundColor Yellow
    }
}

Write-Host "`nDone! Check http://localhost:8081/api/vehicules/disponibles"
