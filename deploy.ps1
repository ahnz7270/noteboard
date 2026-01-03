param(
  [string]$RemoteHost = "82.115.20.124",
  [string]$RemoteUser = "root",
  [string]$RemoteDir = "/opt/blackbird-noteboard",
  [string]$ImageName = "blackbird-board",
  [string]$ImageTag = "latest",
  [string]$BasePath = "/noteboard",
  [int]$Port = 3005,
  [string]$NextAuthUrl = "https://blckbrd.ir/noteboard",
  [switch]$SkipUpload,
  [switch]$SkipRemoteUp
)

$ErrorActionPreference = "Stop"

function Normalize-BasePath([string]$p) {
  $t = ($p ?? "").Trim()
  if ($t -eq "" -or $t -eq "/") { return "" }
  if (-not $t.StartsWith("/")) { $t = "/$t" }
  return $t.TrimEnd("/")
}

$BasePath = Normalize-BasePath $BasePath
$fullTag = "$ImageName`:$ImageTag"
$tarName = "$ImageName-$ImageTag-image.tar"

Write-Host "Building Docker image: $fullTag"
docker build --pull -t $fullTag --build-arg "NEXT_PUBLIC_BASE_PATH=$BasePath" .

Write-Host "Saving image to: $tarName"
docker save -o $tarName $fullTag

if (-not $SkipUpload) {
  $remote = "$RemoteUser@$RemoteHost"
  Write-Host "Creating remote directory: $remote:$RemoteDir"
  ssh $remote "mkdir -p $RemoteDir"

  $hasEnv = Test-Path -Path ".\.env" -PathType Leaf
  if ($hasEnv) {
    Write-Host "Uploading docker-compose.yml, .env, and image tar..."
    scp $tarName ".\docker-compose.yml" ".\.env" "$remote:`"$RemoteDir/`""
  } else {
    Write-Host "Uploading docker-compose.yml and image tar..."
    scp $tarName ".\docker-compose.yml" "$remote:`"$RemoteDir/`""
    Write-Host "Remote needs a .env in $RemoteDir containing DATABASE_URL and AUTH_SECRET."
  }
}

if (-not $SkipRemoteUp) {
  $remote = "$RemoteUser@$RemoteHost"
  Write-Host "Deploying on remote host..."
  ssh $remote "cd $RemoteDir && docker load -i $tarName && NEXTAUTH_URL=$NextAuthUrl NEXT_PUBLIC_BASE_PATH=$BasePath PORT=$Port docker compose up -d"
}

Write-Host "Done."
