param(
    [ValidateSet('api', 'web', 'preview', 'sync', 'python')]
    [string]$Task = 'api'
)

$project = Join-Path $PSScriptRoot '..\Python Practice'
Push-Location -LiteralPath $PSScriptRoot
try {
    switch ($Task) {
        'api'    { uv run --project $project --no-sync python -m uvicorn backend.main:app --reload --reload-dir backend }
        'web'    { npm.cmd --prefix web run dev }
        'preview' {
            npm.cmd --prefix web run build
            if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
            npm.cmd --prefix web run preview -- --host 127.0.0.1 --port 4273 --strictPort
        }
        'sync'   { uv sync --project $project --locked --inexact --group pawstudio }
        'python' { uv run --project $project --no-sync python @args }
    }
    exit $LASTEXITCODE
} finally {
    Pop-Location
}
