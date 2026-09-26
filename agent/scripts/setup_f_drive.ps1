param(
    [string]$PythonCommand = "python"
)

$ErrorActionPreference = "Stop"
$AgentRoot = Split-Path -Parent $PSScriptRoot
$WorkspaceRoot = Split-Path -Parent $AgentRoot
$VenvRoot = Join-Path $AgentRoot ".venv"
$LocalCache = Join-Path $WorkspaceRoot ".cache"
$LocalTemp = Join-Path $WorkspaceRoot "tmp\python-deps"

$env:PIP_CACHE_DIR = Join-Path $LocalCache "pip"
$env:PYTHONPYCACHEPREFIX = Join-Path $LocalCache "pycache"
$env:TEMP = $LocalTemp
$env:TMP = $LocalTemp
$env:TMPDIR = $LocalTemp
$env:PIP_DISABLE_PIP_VERSION_CHECK = "1"

New-Item -ItemType Directory -Force -Path @(
    $env:PIP_CACHE_DIR,
    $env:PYTHONPYCACHEPREFIX,
    $env:TEMP
) | Out-Null

if (-not (Test-Path (Join-Path $VenvRoot "Scripts\python.exe"))) {
    & $PythonCommand -m venv $VenvRoot
}

$VenvPython = Join-Path $VenvRoot "Scripts\python.exe"
& $VenvPython -m pip install -e "$AgentRoot[dev]"

Write-Host "Agent virtual environment: $VenvRoot"
Write-Host "pip cache: $env:PIP_CACHE_DIR"
Write-Host "temporary files: $env:TEMP"
