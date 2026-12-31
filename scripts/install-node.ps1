<#
.SYNOPSIS
    Downloads a portable Node.js into .tools\node. Nothing is installed in Windows.
.DESCRIPTION
    This is one of the two setup steps that use the internet (the other is "npm run setup").
    The file comes from nodejs.org and is rejected unless its SHA-256 matches the value below,
    which was taken from the official SHASUMS256.txt of that release.
#>
[CmdletBinding()]
param()
$ErrorActionPreference = 'Stop'
$version = '22.24.0'
$sha256 = '4263b6f719b291ceec663d4416100e745429f3981e76eb97d362409e635e3366'

$name = "node-v$version-win-x64"
$tools = Join-Path (Split-Path -Parent $PSScriptRoot) '.tools'
$target = Join-Path $tools 'node'
if (Test-Path -LiteralPath $target) { throw "'$target' already exists. Delete that folder first to install it again." }

New-Item -ItemType Directory -Force -Path $tools | Out-Null
$archive = Join-Path $tools "$name.zip"
try {
    Write-Host "Downloading Node.js $version from nodejs.org..."
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
    (New-Object System.Net.WebClient).DownloadFile("https://nodejs.org/dist/v$version/$name.zip", $archive)
    $actual = (Get-FileHash -LiteralPath $archive -Algorithm SHA256).Hash
    if ($actual -ne $sha256) { throw "The download was rejected: its SHA-256 is $actual instead of $sha256." }
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    [System.IO.Compression.ZipFile]::ExtractToDirectory($archive, $tools)
    Rename-Item -LiteralPath (Join-Path $tools $name) -NewName 'node'
} finally {
    if (Test-Path -LiteralPath $archive) { Remove-Item -LiteralPath $archive }
}
Write-Host "Node.js $version is ready in $target"
