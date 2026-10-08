Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "  Digital Twin Platform Launcher (Docker) " -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan

# Check if Docker is available
if (Get-Command docker -ErrorAction SilentlyContinue) {
    Write-Host "Starting with Docker Compose..." -ForegroundColor Green
    docker compose up --build
} else {
    Write-Host "Docker not found. Falling back to local Node launcher..." -ForegroundColor Yellow
    npm run start:all
}
