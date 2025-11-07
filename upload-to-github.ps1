# Script to upload project to GitHub
# Usage: .\upload-to-github.ps1 -RepoUrl "https://github.com/yourusername/repo-name.git"

param(
    [Parameter(Mandatory=$true)]
    [string]$RepoUrl
)

Write-Host "🚀 Uploading project to GitHub..." -ForegroundColor Green

# Check if remote already exists
$remoteExists = git remote | Select-String -Pattern "origin"
if ($remoteExists) {
    Write-Host "⚠️  Remote 'origin' already exists. Removing it..." -ForegroundColor Yellow
    git remote remove origin
}

# Add the GitHub repository as remote
Write-Host "📡 Adding remote repository..." -ForegroundColor Cyan
git remote add origin $RepoUrl

# Push to GitHub
Write-Host "⬆️  Pushing code to GitHub..." -ForegroundColor Cyan
git branch -M main
git push -u origin main

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Successfully uploaded to GitHub!" -ForegroundColor Green
    Write-Host "🔗 Repository URL: $RepoUrl" -ForegroundColor Cyan
} else {
    Write-Host "❌ Failed to push to GitHub. Please check your repository URL and GitHub credentials." -ForegroundColor Red
}

