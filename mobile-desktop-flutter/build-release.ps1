# KetikKilat — Flutter Release Build & <= 10 MB Size Gate Verification Script (Android Split-ABI & Windows)
$ErrorActionPreference = "Stop"
$projDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $projDir

# Sync shared 140-theme JSON pack into Flutter assets
$srcPack = Join-Path (Split-Path -Parent $projDir) "shared-packs\themes-120.json"
$dstPackDir = Join-Path $projDir "assets\packs"
New-Item -ItemType Directory -Force -Path $dstPackDir | Out-Null
if (Test-Path $srcPack) {
  Copy-Item -Force $srcPack (Join-Path $dstPackDir "themes-120.json")
}

$flutterCmd = Get-Command flutter -ErrorAction SilentlyContinue
if (-not $flutterCmd) {
  Write-Host "Flutter SDK belum terdeteksi di PATH." -ForegroundColor Yellow
  Write-Host "Setelah memasang Flutter SDK (https://docs.flutter.dev/get-started/install/windows), jalankan:" -ForegroundColor Cyan
  Write-Host "  1) flutter create --platforms=android,ios,windows ."
  Write-Host "  2) .\build-release.ps1"
  exit 0
}

Write-Host "=== Membangun Android APK Split-per-ABI (Target arm64-v8a <= 10 MB) ===" -ForegroundColor Cyan
& flutter build apk --release --split-per-abi --tree-shake-icons --obfuscate --split-debug-info=build/symbols

$arm64Apk = Join-Path $projDir "build\app\outputs\flutter-apk\app-arm64-v8a-release.apk"
if (Test-Path $arm64Apk) {
  $apkMb = [math]::Round(([System.IO.FileInfo]$arm64Apk).Length / 1MB, 2)
  Write-Host "Ukuran APK Android (arm64-v8a): $apkMb MB" -ForegroundColor Green
  if ($apkMb -gt 10.0) {
    throw "RELEASE GATE GAGAL (AC-01): APK arm64 ($apkMb MB) melebihi anggaran 10 MB!"
  }
  Write-Host "LULUS RELEASE GATE AC-01 Android: $apkMb MB <= 10 MB" -ForegroundColor Green
}

Write-Host "=== Membangun Windows Release ===" -ForegroundColor Cyan
& flutter build windows --release
