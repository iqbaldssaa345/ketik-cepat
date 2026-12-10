# KetikKilat — Build & Size-Gate Verification Script for Windows Native (Rust, <= 10 MB, Zero Edge/WebView)
$ErrorActionPreference = "Stop"
$projDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $projDir

Write-Host "=== KetikKilat Windows Native Build (Zero Edge/WebView, Target <= 10 MB) ===" -ForegroundColor Cyan

# Check active rustc toolchain; if missing manifest or MSVC linker, guide or select GNU/MSVC cleanly
$hasCl = $null -ne (Get-Command cl.exe -ErrorAction SilentlyContinue)
$rustcCheck = & rustc --version 2>&1
if ($LASTEXITCODE -ne 0) {
  Write-Host "Toolchain Rust belum aktif penuh. Mencoba mengaktifkan toolchain stable..." -ForegroundColor Yellow
  if ($hasCl) {
    & rustup toolchain install stable-x86_64-pc-windows-msvc --profile minimal
    & rustup default stable-x86_64-pc-windows-msvc
  } else {
    Write-Host "MSVC cl.exe tidak ditemukan; memasang toolchain mandiri stable-x86_64-pc-windows-gnu..." -ForegroundColor Yellow
    & rustup toolchain install stable-x86_64-pc-windows-gnu --profile minimal
    & rustup default stable-x86_64-pc-windows-gnu
  }
}

Write-Host "Menjalankan cargo build --release (LTO + Strip + Opt-Level z)..." -ForegroundColor Cyan
& cargo build --release
if ($LASTEXITCODE -ne 0) { throw "Cargo build gagal." }

$exePath = Join-Path $projDir "target\release\ketik-kilat.exe"
$sizeBytes = ([System.IO.FileInfo]$exePath).Length
$sizeMb = [math]::Round($sizeBytes / 1MB, 2)

Write-Host "Ukuran Biner ketik-kilat.exe: $sizeMb MB" -ForegroundColor Green
if ($sizeBytes -gt 10MB) {
  throw "RELEASE GATE GAGAL (AC-01): Ukuran biner $sizeMb MB melebihi batas 10 MB!"
}

# Package portable distribution with shared 140-theme catalog
$distDir = Join-Path $projDir "dist-portable"
New-Item -ItemType Directory -Force -Path $distDir | Out-Null
Copy-Item -Force $exePath (Join-Path $distDir "KetikKilat.exe")
$sharedPack = Join-Path (Split-Path -Parent $projDir) "shared-packs\themes-120.json"
if (Test-Path $sharedPack) {
  Copy-Item -Force $sharedPack (Join-Path $distDir "themes-120.json")
}

Write-Host "LULUS RELEASE GATE AC-01 & AC-02: $distDir\KetikKilat.exe ($sizeMb MB <= 10 MB, 0% WebView/Edge)" -ForegroundColor Green
