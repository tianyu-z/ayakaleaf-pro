$ErrorActionPreference = 'Stop'
Push-Location $PSScriptRoot
try {
  if (-not (Test-Path '.env')) {
    throw 'Missing .env in deploy/. Copy .env.example to .env and configure your secrets first.'
  }
  docker compose up -d --build
  if ($LASTEXITCODE -ne 0) { throw 'Unable to start Ayakaleaf.' }
}
finally { Pop-Location }
