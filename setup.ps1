# Bootstrap workspace after `git clone` / `git pull` on a new computer
$ErrorActionPreference = "Stop"

Write-Host "1/3 Installing Node dependencies..." -ForegroundColor Cyan
npm install

Write-Host "2/3 Checking Python ElevenLabs dependencies..." -ForegroundColor Cyan
if (Test-Path ".venv\Scripts\python.exe") {
    $hasEl = & .venv\Scripts\python.exe -c "import elevenlabs, dotenv" 2>$null
    if ($LASTEXITCODE -ne 0) {
        if (Get-Command uv -ErrorAction SilentlyContinue) {
            uv pip install --python .venv\Scripts\python.exe elevenlabs python-dotenv
        } else {
            & .venv\Scripts\python.exe -m pip install elevenlabs python-dotenv
        }
    }
} else {
    Write-Warning ".venv\Scripts\python.exe tidak ditemukan. Buat venv Python atau install elevenlabs & python-dotenv secara manual."
}

Write-Host "3/3 Configuring ElevenLabs & Nara voice..." -ForegroundColor Cyan
& .venv\Scripts\python.exe scripts\setup_elevenlabs.py --connect
