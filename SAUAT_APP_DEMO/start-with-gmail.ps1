$ErrorActionPreference = 'Stop'
$gmail = Read-Host 'Gmail address that will send SAUAT codes'
if ($gmail -notmatch '^[^\s@]+@gmail\.com$') {
    throw 'Enter a Gmail address.'
}
$secure = Read-Host 'Gmail app password (input hidden; not your regular password)' -AsSecureString
$pointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try {
    $env:SAUAT_SMTP_HOST = 'smtp.gmail.com'
    $env:SAUAT_SMTP_PORT = '587'
    $env:SAUAT_SMTP_USER = $gmail
    $env:SAUAT_SMTP_FROM = $gmail
    $env:SAUAT_SMTP_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer)
    $env:SAUAT_PORT = '8766'
    Write-Host 'Open http://127.0.0.1:8766/ after startup.'
    $bundledPython = Join-Path $env:USERPROFILE '.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe'
    if (Test-Path -LiteralPath $bundledPython) {
        & $bundledPython (Join-Path $PSScriptRoot 'server.py')
    } elseif (Get-Command py -ErrorAction SilentlyContinue) {
        & py -3 (Join-Path $PSScriptRoot 'server.py')
    } else {
        & python (Join-Path $PSScriptRoot 'server.py')
    }
} finally {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer)
    Remove-Item Env:SAUAT_SMTP_PASSWORD -ErrorAction SilentlyContinue
    Remove-Item Env:SAUAT_SMTP_USER -ErrorAction SilentlyContinue
    Remove-Item Env:SAUAT_SMTP_FROM -ErrorAction SilentlyContinue
    Remove-Item Env:SAUAT_SMTP_HOST -ErrorAction SilentlyContinue
    Remove-Item Env:SAUAT_SMTP_PORT -ErrorAction SilentlyContinue
    Remove-Item Env:SAUAT_PORT -ErrorAction SilentlyContinue
}
