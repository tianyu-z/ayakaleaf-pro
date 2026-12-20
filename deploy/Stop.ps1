$ErrorActionPreference = 'Stop'
Push-Location $PSScriptRoot
try {
  docker compose stop
  if ($LASTEXITCODE -ne 0) { throw 'Unable to stop Ayakaleaf.' }
}
finally { Pop-Location }
