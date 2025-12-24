# Setup Script for GitSkill Insights

Write-Host "`n🎯 GitSkill Insights - Setup Wizard" -ForegroundColor Cyan
Write-Host ("=" * 60) -ForegroundColor Gray

# Check if .env already exists
if (Test-Path ".env") {
    Write-Host "`n⚠️  .env file already exists!" -ForegroundColor Yellow
    $overwrite = Read-Host "Do you want to overwrite it? (y/N)"
    if ($overwrite -ne "y") {
        Write-Host "Setup cancelled. Keeping existing .env file." -ForegroundColor Gray
        exit 0
    }
}

Write-Host "`n📝 Let's set up your GitHub credentials..." -ForegroundColor Green

# Get GitHub token
Write-Host "`n1️⃣  GitHub Personal Access Token" -ForegroundColor Cyan
Write-Host "   Generate one at: https://github.com/settings/tokens" -ForegroundColor Gray
Write-Host "   Required scopes: repo, read:user, read:org" -ForegroundColor Gray
$token = Read-Host "`n   Enter your GitHub token"

# Optional settings
Write-Host "`n2️⃣  Advanced Settings (Optional)" -ForegroundColor Cyan
Write-Host "   Press Enter to use defaults" -ForegroundColor Gray

$rateLimit = Read-Host "   Rate limit threshold (default: 100)"
if ([string]::IsNullOrWhiteSpace($rateLimit)) { $rateLimit = "100" }

$months = Read-Host "   Analysis time frame in months (default: 12)"
if ([string]::IsNullOrWhiteSpace($months)) { $months = "12" }

# Create .env file
$envContent = @"
# GitHub Personal Access Token
# Generate at: https://github.com/settings/tokens
# Required scopes: repo, read:user, read:org
GITHUB_TOKEN=$token

# Optional: Default GitHub Username (tool will prompt if not set)
# Leave blank to be prompted each time
GITHUB_USERNAME=

# Rate Limit Threshold (pause if remaining < this value)
RATE_LIMIT_THRESHOLD=$rateLimit

# Analysis Time Frame (in months)
ANALYSIS_MONTHS=$months
"@

$envContent | Out-File -FilePath ".env" -Encoding utf8

Write-Host "`n✅ Configuration saved to .env file!" -ForegroundColor Green
Write-Host "`n📊 You're all set! The tool will prompt for username when you run:" -ForegroundColor Cyan
Write-Host "   npm run dev analyze" -ForegroundColor Yellow
Write-Host ""
