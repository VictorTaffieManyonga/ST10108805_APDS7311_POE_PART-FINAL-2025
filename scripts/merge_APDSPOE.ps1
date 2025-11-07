<#
Safely merge folder C:\Users\User\Documents\APDSPOE into this project.
- Creates a backup of the destination before merging.
- Uses robocopy to copy files recursively and skip large/temporary folders.
- Excludes: node_modules, .git, build, dist

Usage (PowerShell run as Administrator recommended):
    .\merge_APDSPOE.ps1 -Source "C:\Users\User\Documents\APDSPOE" -Destination "C:\Users\User\Pictures\APDS7311POE-main"

If you omit parameters, defaults are used (the folders above).
#>
[CmdletBinding()]
param(
    [string]$Source = "C:\Users\User\Documents\APDSPOE",
    [string]$Destination = "C:\Users\User\Pictures\APDS7311POE-main",
    [switch]$WhatIf
)

function AbortIf($msg){ Write-Error $msg; exit 1 }

Write-Host "Merge Script"
Write-Host "Source: $Source"
Write-Host "Destination: $Destination"

if (-not (Test-Path $Source)) { AbortIf "Source path does not exist: $Source" }
if (-not (Test-Path $Destination)) { AbortIf "Destination path does not exist: $Destination" }

# Create backup of destination using robocopy to a new folder with timestamp
$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$backupFolder = "$Destination-backup-$timestamp"
Write-Host "Creating backup of destination at: $backupFolder"

if ($WhatIf) { Write-Host "WhatIf: skipping copy operations." ; return }

# Use robocopy which is robust for large copies. /MIR mirrors; be careful. We will copy files into backup.
$robocopyBackupCmd = "robocopy `"$Destination`" `"$backupFolder`" /E /COPYALL /R:3 /W:5"
Write-Host "Running: $robocopyBackupCmd"
cmd.exe /c $robocopyBackupCmd | Out-Default

# Verify backup was created (robocopy returns 0 or 1 for success)
if (-not (Test-Path $backupFolder)) { AbortIf "Backup failed. Aborting merge." }

# Now perform the merge from Source -> Destination, excluding node_modules and .git and build folders.
$excludeFiles = @('node_modules','build','dist','.git')
$excludeParams = "/XD " + ($excludeFiles -join " ")
$robocopyMergeCmd = "robocopy `"$Source`" `"$Destination`" /E /COPYALL /R:3 /W:5 $excludeParams"
Write-Host "Merging files with: $robocopyMergeCmd"
cmd.exe /c $robocopyMergeCmd | Out-Default

Write-Host "Merge completed. Please review changes and run npm install in affected folders if needed."