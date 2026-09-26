$ErrorActionPreference = "Stop"

python "$PSScriptRoot\verify.py" --check all
if ($LASTEXITCODE -ne 0) {
    exit $LASTEXITCODE
}

python "$PSScriptRoot\verify.py" --run-modules
exit $LASTEXITCODE
