Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  SDMIS Simulator with Keycloak Auth" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Set Keycloak configuration
$env:KEYCLOAK_BASE_URL = "http://localhost:8080"
$env:KEYCLOAK_REALM = "sdmis-realm"
$env:KEYCLOAK_CLIENT_ID = "simulator-client"

# Option 1: Password grant
$env:KEYCLOAK_USERNAME = "simulator"
$env:KEYCLOAK_PASSWORD = "Sim123"

# Option 2: Client credentials (uncomment if using)
# $env:KEYCLOAK_CLIENT_SECRET = "your-secret-here"

Write-Host "Starting simulator with authentication..." -ForegroundColor Green
Write-Host "Using user: $env:KEYCLOAK_USERNAME" -ForegroundColor Yellow
Write-Host ""

# Create build and libs directories
if (-not (Test-Path "build")) {
    New-Item -ItemType Directory -Path "build" | Out-Null
}
if (-not (Test-Path "libs")) {
    New-Item -ItemType Directory -Path "libs" | Out-Null
}

# Download dependencies if needed
$dependencies = @{
    "libs\amqp-client-5.20.0.jar" = "https://repo1.maven.org/maven2/com/rabbitmq/amqp-client/5.20.0/amqp-client-5.20.0.jar"
    "libs\gson-2.10.1.jar" = "https://repo1.maven.org/maven2/com/google/code/gson/gson/2.10.1/gson-2.10.1.jar"
    "libs\slf4j-api-1.7.36.jar" = "https://repo1.maven.org/maven2/org/slf4j/slf4j-api/1.7.36/slf4j-api-1.7.36.jar"
    "libs\slf4j-simple-1.7.36.jar" = "https://repo1.maven.org/maven2/org/slf4j/slf4j-simple/1.7.36/slf4j-simple-1.7.36.jar"
}

foreach ($jar in $dependencies.Keys) {
    if (-not (Test-Path $jar)) {
        Write-Host "Downloading $jar..." -ForegroundColor Yellow
        Invoke-WebRequest -Uri $dependencies[$jar] -OutFile $jar
    }
}

$CLASSPATH = "libs\amqp-client-5.20.0.jar;libs\gson-2.10.1.jar;libs\slf4j-api-1.7.36.jar;libs\slf4j-simple-1.7.36.jar"

# Detect Java
$JAVA_CMD = "java"
$JAVAC_CMD = "javac"

try {
    javac -version 2>&1 | Out-Null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "Using system Java" -ForegroundColor Green
    }
} catch {
    $intellijPath = "C:\Program Files\JetBrains\IntelliJ IDEA Community Edition 2024.3\jbr\bin"
    if (Test-Path "$intellijPath\javac.exe") {
        Write-Host "System Java not found, using IntelliJ JBR" -ForegroundColor Yellow
        $JAVA_CMD = "$intellijPath\java.exe"
        $JAVAC_CMD = "$intellijPath\javac.exe"
    } else {
        Write-Host "ERROR: No Java found!" -ForegroundColor Red
        Write-Host "Please install Java or IntelliJ IDEA" -ForegroundColor Red
        Read-Host "Press Enter to exit"
        exit 1
    }
}

# Compilation
Write-Host ""
Write-Host "Compiling with $JAVAC_CMD..." -ForegroundColor Cyan
& $JAVAC_CMD -encoding UTF-8 -cp $CLASSPATH -d build `
    src\fr\cpe\sdmis\sim\*.java `
    src\fr\cpe\sdmis\sim\gui\*.java `
    src\fr\cpe\sdmis\sim\model\*.java `
    src\fr\cpe\sdmis\sim\api\*.java `
    src\fr\cpe\sdmis\sim\auth\*.java `
    src\fr\cpe\sdmis\sim\rabbitmq\*.java

if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "Compilation failed!" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host "Compilation successful!" -ForegroundColor Green
Write-Host ""
Write-Host "ðŸ” Keycloak Config:" -ForegroundColor Cyan
Write-Host "   Base URL: $env:KEYCLOAK_BASE_URL" -ForegroundColor White
Write-Host "   Realm: $env:KEYCLOAK_REALM" -ForegroundColor White
Write-Host "   Client: $env:KEYCLOAK_CLIENT_ID" -ForegroundColor White
Write-Host "   User: $env:KEYCLOAK_USERNAME" -ForegroundColor White
Write-Host ""
Write-Host "Launching simulator with authentication..." -ForegroundColor Green
Write-Host ""

# Launch with classpath including libs
$mainClass = "fr.cpe.sdmis.sim.App"
& $JAVA_CMD -cp "build;$CLASSPATH" $mainClass

Read-Host "Press Enter to exit"
