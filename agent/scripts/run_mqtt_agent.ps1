param(
    [string]$Config = '',
    [switch]$AllowSimulatedActuation
)
$ErrorActionPreference = 'Stop'
$AgentRoot = Split-Path $PSScriptRoot -Parent
$Root = Split-Path $AgentRoot -Parent
if (-not $Config) { $Config = Join-Path $AgentRoot 'config\agent.mqtt-local.example.json' }
$env:TEMP = Join-Path $Root 'tmp\agent-checks'
$env:TMP = $env:TEMP
$env:TMPDIR = $env:TEMP
$env:PYTHONPYCACHEPREFIX = Join-Path $Root '.cache\pycache'
$env:PIP_CACHE_DIR = Join-Path $Root '.cache\pip'
$env:RUFF_CACHE_DIR = Join-Path $Root '.cache\ruff'
$env:MYPY_CACHE_DIR = Join-Path $Root 'tmp\agent-checks\mypy-cache'
New-Item -ItemType Directory -Force -Path $env:TEMP | Out-Null
$Python = Join-Path $AgentRoot '.venv\Scripts\python.exe'
$Arguments = @('-m', 'cloudwing_agent.mqtt_main', '--config', $Config)
if ($AllowSimulatedActuation) { $Arguments += '--allow-simulated-actuation' }
& $Python @Arguments
exit $LASTEXITCODE
