# Build Android APK for "Игры разума" (Godot 4) from the command line.
# Usage (from the godot/ folder):
#   powershell -ExecutionPolicy Bypass -File .\build-apk.ps1
# Optional: -GodotPath "C:\path\to\Godot_v4.3-stable_win64_console.exe"
param(
    [string]$GodotPath = ""
)

$ErrorActionPreference = "Stop"
$ProjectDir = $PSScriptRoot
$OutApk = Join-Path $ProjectDir "builds\igra-razuma-debug.apk"

function Find-Godot {
    if ($GodotPath -and (Test-Path $GodotPath)) { return $GodotPath }
    $cmd = Get-Command "godot" -ErrorAction SilentlyContinue
    if ($cmd) { return $cmd.Source }
    $roots = @(
        "$env:LOCALAPPDATA\Programs\Godot",
        "$env:LOCALAPPDATA\Programs",
        "$env:USERPROFILE\Desktop",
        "$env:USERPROFILE\Downloads",
        "C:\Godot"
    )
    foreach ($root in $roots) {
        if (Test-Path $root) {
            $exe = Get-ChildItem -Path $root -Filter "Godot_v*_win64_console.exe" -Recurse -ErrorAction SilentlyContinue |
                   Select-Object -First 1
            if ($exe) { return $exe.FullName }
            $exe = Get-ChildItem -Path $root -Filter "Godot_v*_win64.exe" -Recurse -ErrorAction SilentlyContinue |
                   Select-Object -First 1
            if ($exe) { return $exe.FullName }
        }
    }
    return ""
}

$godot = Find-Godot
if (-not $godot) {
    Write-Host "Godot executable not found." -ForegroundColor Red
    Write-Host "Install Godot 4.3+ from https://godotengine.org/download/windows/zip/"
    Write-Host "or run: .\build-apk.ps1 -GodotPath `"C:\path\to\Godot_v4.3-stable_win64_console.exe`""
    exit 1
}
Write-Host "Godot: $godot"

if (-not (Get-Command java -ErrorAction SilentlyContinue)) {
    Write-Host "WARNING: java not found in PATH. Android export needs JDK 17." -ForegroundColor Yellow
    Write-Host "Install Temurin JDK 17 from https://adoptium.net/ and set it in Godot:"
    Write-Host "Editor -> Editor Settings -> Android -> Android SDK / Java SDK Path (Sdk Path)."
}

New-Item -ItemType Directory -Force -Path (Split-Path $OutApk) | Out-Null
Write-Host "Exporting Android APK..."
& $godot --headless --path $ProjectDir --export-debug "Android" $OutApk
if ($LASTEXITCODE -ne 0) {
    Write-Host "Export FAILED (exit $LASTEXITCODE)." -ForegroundColor Red
    Write-Host "Common causes:"
    Write-Host " 1) Export templates missing: in Godot open Editor -> Manage Templates -> Download and Install."
    Write-Host " 2) Android SDK / JDK paths not set: Editor -> Editor Settings -> Android."
    Write-Host " 3) Open the project in the Godot editor once and click Project -> Export to re-save presets."
    exit 1
}
Write-Host "OK: $OutApk" -ForegroundColor Green
Write-Host "Install on phone: adb install `"$OutApk`" (with phone/emulator connected and USB debugging on)"
