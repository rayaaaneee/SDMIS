# Script PowerShell pour installer Maven automatiquement
Write-Host "🚀 Installation automatique de Maven pour OpenStreetMap" -ForegroundColor Green
Write-Host ""

# Configuration
$mavenVersion = "3.9.6"
$mavenHome = "C:\Program Files\Apache\Maven"
$mavenUrl = "https://archive.apache.org/dist/maven/maven-3/$mavenVersion/binaries/apache-maven-$mavenVersion-bin.zip"
$tempDir = "$env:TEMP\maven-install"
$zipFile = "$tempDir\maven.zip"

# Vérifier si Maven est déjà installé
Write-Host "🔍 Vérification de l'installation existante..." -ForegroundColor Yellow
try {
    $mvnVersion = mvn --version 2>$null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Maven est déjà installé et configuré!" -ForegroundColor Green
        Write-Host $mvnVersion
        Write-Host ""
        Write-Host "🎉 Vous pouvez utiliser: .\run-maven.bat" -ForegroundColor Green
        Read-Host "Appuyez sur Entrée pour continuer"
        exit 0
    }
} catch {
    Write-Host "Maven n'est pas encore installé" -ForegroundColor Yellow
}

# Vérifier les permissions administrateur
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole] "Administrator")
if (-not $isAdmin) {
    Write-Host "⚠️  Ce script nécessite des droits administrateur" -ForegroundColor Red
    Write-Host "📝 Relancez PowerShell en tant qu'administrateur" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "💡 Alternative: Utilisez run.bat (version simple sans Maven)" -ForegroundColor Cyan
    Read-Host "Appuyez sur Entrée pour continuer"
    exit 1
}

# Créer le dossier temporaire
Write-Host "📁 Création du dossier temporaire..." -ForegroundColor Yellow
New-Item -ItemType Directory -Path $tempDir -Force | Out-Null

try {
    # Télécharger Maven
    Write-Host "📥 Téléchargement de Maven $mavenVersion..." -ForegroundColor Yellow
    Write-Host "URL: $mavenUrl" -ForegroundColor Gray
    
    $webClient = New-Object System.Net.WebClient
    $webClient.DownloadFile($mavenUrl, $zipFile)
    
    Write-Host "✅ Téléchargement terminé" -ForegroundColor Green
    
    # Créer le dossier Maven
    Write-Host "📁 Création du dossier Maven..." -ForegroundColor Yellow
    New-Item -ItemType Directory -Path $mavenHome -Force | Out-Null
    
    # Extraire l'archive
    Write-Host "📦 Extraction de Maven..." -ForegroundColor Yellow
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    [System.IO.Compression.ZipFile]::ExtractToDirectory($zipFile, $tempDir)
    
    # Déplacer les fichiers
    $extractedDir = Get-ChildItem -Path $tempDir -Directory | Where-Object { $_.Name -like "apache-maven-*" } | Select-Object -First 1
    if ($extractedDir) {
        Write-Host "📂 Installation de Maven dans $mavenHome..." -ForegroundColor Yellow
        Copy-Item -Path "$($extractedDir.FullName)\*" -Destination $mavenHome -Recurse -Force
        Write-Host "✅ Maven installé avec succès" -ForegroundColor Green
    } else {
        throw "Dossier Maven extrait non trouvé"
    }
    
    # Configurer le PATH
    Write-Host "🔧 Configuration du PATH système..." -ForegroundColor Yellow
    $mavenBin = "$mavenHome\bin"
    
    # Obtenir le PATH actuel
    $currentPath = [Environment]::GetEnvironmentVariable("Path", "Machine")
    
    # Vérifier si Maven est déjà dans le PATH
    if ($currentPath -notlike "*$mavenBin*") {
        $newPath = "$currentPath;$mavenBin"
        [Environment]::SetEnvironmentVariable("Path", $newPath, "Machine")
        Write-Host "✅ PATH mis à jour" -ForegroundColor Green
        
        # Mettre à jour le PATH de la session actuelle
        $env:Path = "$env:Path;$mavenBin"
    } else {
        Write-Host "✅ Maven déjà dans le PATH" -ForegroundColor Green
    }
    
    # Nettoyer les fichiers temporaires
    Write-Host "🧹 Nettoyage..." -ForegroundColor Yellow
    Remove-Item -Path $tempDir -Recurse -Force
    
    # Vérifier l'installation
    Write-Host "🔍 Vérification de l'installation..." -ForegroundColor Yellow
    Start-Sleep -Seconds 2
    
    try {
        $mvnVersion = & "$mavenBin\mvn.cmd" --version 2>$null
        if ($LASTEXITCODE -eq 0) {
            Write-Host ""
            Write-Host "🎉 Maven installé avec succès!" -ForegroundColor Green
            Write-Host $mvnVersion -ForegroundColor Cyan
            Write-Host ""
            Write-Host "✅ Vous pouvez maintenant utiliser: .\run-maven.bat" -ForegroundColor Green
            Write-Host "🗺️  Cela activera la carte OpenStreetMap interactive!" -ForegroundColor Cyan
        } else {
            throw "Maven ne répond pas correctement"
        }
    } catch {
        Write-Host "⚠️  Installation terminée mais vérification échouée" -ForegroundColor Yellow
        Write-Host "🔄 Redémarrez votre terminal et essayez: mvn --version" -ForegroundColor Yellow
    }
    
} catch {
    Write-Host ""
    Write-Host "❌ Erreur lors de l'installation: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
    Write-Host "📝 Installation manuelle recommandée:" -ForegroundColor Yellow
    Write-Host "1. Allez sur: https://maven.apache.org/download.cgi" -ForegroundColor Gray
    Write-Host "2. Téléchargez 'Binary zip archive'" -ForegroundColor Gray
    Write-Host "3. Extrayez dans: $mavenHome" -ForegroundColor Gray
    Write-Host "4. Ajoutez $mavenHome\bin au PATH système" -ForegroundColor Gray
    Write-Host ""
    Write-Host "💡 Alternative: Utilisez run.bat (version simple qui fonctionne déjà)" -ForegroundColor Cyan
} finally {
    # Nettoyer en cas d'erreur
    if (Test-Path $tempDir) {
        Remove-Item -Path $tempDir -Recurse -Force -ErrorAction SilentlyContinue
    }
}

Write-Host ""
Read-Host "Appuyez sur Entrée pour continuer"