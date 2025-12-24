# GitHub Deployment Script
$ErrorActionPreference = "Stop"

# 1. Load Token
$envContent = Get-Content .env -Raw
if ($envContent -match "GITHUB_TOKEN=([^\s]+)") {
    $TOKEN = $matches[1]
}
else {
    Write-Error "Could not find valid GITHUB_TOKEN in .env"
    exit 1
}

# 2. Create Repository via API
Write-Host "Creating 'gitskill-insights' repository on GitHub..." -ForegroundColor Cyan
$headers = @{ Authorization = "token $TOKEN"; "Content-Type" = "application/json" }
$body = @{ name = "gitskill-insights"; private = $false } | ConvertTo-Json

try {
    $repo = Invoke-RestMethod -Uri "https://api.github.com/user/repos" -Method Post -Headers $headers -Body $body
    $repoUrl = $repo.clone_url
    Write-Host "✅ Repository created: $repoUrl" -ForegroundColor Green
}
catch {
    Write-Host "⚠️  Repository might already exist. Proceeding..." -ForegroundColor Yellow
    # Fetch user info to guess URL
    $user = Invoke-RestMethod -Uri "https://api.github.com/user" -Method Get -Headers $headers
    $repoUrl = "https://github.com/$($user.login)/gitskill-insights.git"
}

# 3. Git Push
Write-Host "Pushing code to GitHub..." -ForegroundColor Cyan

# Use token in URL for auth
$authUrl = $repoUrl.Replace("https://", "https://$($TOKEN)@")

git remote remove origin 2>$null
git remote add origin $authUrl
git branch -M main
git push -u origin main

# Cleanup
git remote set-url origin $repoUrl

Write-Host "`n🎉 Successfully pushed to GitHub!" -ForegroundColor Green
Write-Host "🔗 $repoUrl" -ForegroundColor Cyan
