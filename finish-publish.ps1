# Runs after publish-resources.js: creates the nyrai-framework repo and pushes README changes to every resource repo.
param([int]$WaitPid = 0)
$ErrorActionPreference = 'Continue'
$gh = $env:GH_EXE; if (-not $gh) { $gh = 'gh' }
$root = Split-Path $PSScriptRoot -Parent

if ($WaitPid) { Write-Output "waiting for upload (pid $WaitPid) to finish..."; Wait-Process -Id $WaitPid -ErrorAction SilentlyContinue }

# 1. framework repo
Write-Output "`n=== txadmin -> CHAMMA23/nyrai-framework"
& $gh repo view CHAMMA23/nyrai-framework --json name *> $null
if ($LASTEXITCODE -ne 0) {
  for ($i = 1; $i -le 30; $i++) {
    $out = & $gh repo create CHAMMA23/nyrai-framework --public --description "NYRA-I competitive PvP framework for FiveM by TEAM NOVYRA - txAdmin recipe, setup guide and links to every resource" --homepage "https://github.com/CHAMMA23/nyrai-framework" 2>&1
    if ($LASTEXITCODE -eq 0) { Write-Output "created https://github.com/CHAMMA23/nyrai-framework"; break }
    Write-Output "create failed ($out); waiting 3 minutes (attempt $i/30)..."; Start-Sleep 180
  }
}
Push-Location (Join-Path $root 'txadmin')
git add -A; git diff --cached --quiet; if ($LASTEXITCODE -ne 0) { git commit -q -m "Update framework docs" }
if (-not ((git remote) -contains 'origin')) { git remote add origin https://github.com/CHAMMA23/nyrai-framework.git }
git push -u origin main 2>&1 | ForEach-Object { "$_" }
& $gh repo edit CHAMMA23/nyrai-framework --add-topic fivem --add-topic fivem-server --add-topic pvp --add-topic txadmin --add-topic txadmin-recipe --add-topic fivem-framework 2>&1 | Out-Null
Pop-Location

# 2. README for every resource repo
Get-ChildItem -LiteralPath (Join-Path $root 'resources') -Recurse -Directory -Filter .git -Force | ForEach-Object {
  $dir = $_.Parent.FullName; $name = Split-Path $dir -Leaf
  Push-Location -LiteralPath $dir
  git add -A; git diff --cached --quiet
  if ($LASTEXITCODE -ne 0) { git commit -q -m "Add README" }
  $ahead = git rev-list --count origin/main..main 2>$null
  if ($ahead -ne '0') { Write-Output "push README: $name"; git push -q origin main 2>&1 | ForEach-Object { "$_" } } else { Write-Output "up to date: $name" }
  Pop-Location
}
Write-Output "`nALL DONE"
