<#
.SYNOPSIS
  Timestamped backup script for Kalvi AI persistent ChromaDB and SQLite storage (Windows).
#>
param(
  [string]$BackupDir = "backups",
  [int]$RetentionDays = 14
)

$ErrorActionPreference = "Stop"
$Stamp = (Get-Date).ToUniversalTime().ToString("yyyyMMddTHHmmssZ")
New-Item -ItemType Directory -Force -Path $BackupDir | Out-Null

$ChromaDir = "backend\data\chroma"
if (Test-Path $ChromaDir) {
  $ChromaZip = Join-Path $BackupDir "chroma_$Stamp.zip"
  Compress-Archive -Path $ChromaDir -DestinationPath $ChromaZip -Force
  Write-Host "Backed up ChromaDB -> $ChromaZip"
}

$SqliteFile = "backend\data\kalvi_memory.db"
if (Test-Path $SqliteFile) {
  $DbCopy = Join-Path $BackupDir "kalvi_memory_$Stamp.db"
  Copy-Item -Path $SqliteFile -Destination $DbCopy -Force
  Write-Host "Backed up SQLite -> $DbCopy"
}

$Cutoff = (Get-Date).AddDays(-$RetentionDays)
Get-ChildItem -Path $BackupDir -File | Where-Object { $_.LastWriteTime -lt $Cutoff } | Remove-Item -Force
Write-Host "Backup complete (retention: $RetentionDays days)."
