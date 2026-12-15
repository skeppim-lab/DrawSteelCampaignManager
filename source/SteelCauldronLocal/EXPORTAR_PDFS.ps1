[CmdletBinding()]
param(
    [string]$NodePath = $env:DRAWSTEEL_NODE_PATH,
    [string]$EdgePath = $env:DRAWSTEEL_EDGE_PATH,
    [string]$MonsterDataPath = $env:DRAWSTEEL_MONSTER_DIR,
    [string]$MaliceDataPath = $env:DRAWSTEEL_MALICE_DIR,
    [string]$OutputPath = $env:DRAWSTEEL_PDF_OUTPUT
)
$ErrorActionPreference = 'Stop'
$scriptRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$projectRoot = [System.IO.Path]::GetFullPath((Join-Path $scriptRoot '..\..'))
function Resolve-Executable {
    param([string]$ConfiguredPath, [string]$CommandName, [string]$DisplayName)
    if ($ConfiguredPath) {
        $expandedPath = [Environment]::ExpandEnvironmentVariables($ConfiguredPath)
        if (Test-Path -LiteralPath $expandedPath -PathType Leaf) { return (Resolve-Path -LiteralPath $expandedPath).Path }
        $configuredCommand = Get-Command -Name $ConfiguredPath -ErrorAction SilentlyContinue
        if ($configuredCommand -and $configuredCommand.Source) { return $configuredCommand.Source }
        throw "$DisplayName was not found. Check the provided path or environment variable."
    }
    $command = Get-Command -Name $CommandName -ErrorAction SilentlyContinue
    if ($command -and $command.Source) { return $command.Source }
    throw "$DisplayName was not found. Install it or set its DRAWSTEEL_*_PATH environment variable."
}
$nodeExe = Resolve-Executable -ConfiguredPath $NodePath -CommandName 'node.exe' -DisplayName 'Node.js'
$edgeExe = $null
if ($EdgePath) {
    $edgeExe = Resolve-Executable -ConfiguredPath $EdgePath -CommandName 'msedge.exe' -DisplayName 'Microsoft Edge'
} else {
    $edgeCommand = Get-Command -Name 'msedge.exe' -ErrorAction SilentlyContinue
    if ($edgeCommand -and $edgeCommand.Source) { $edgeExe = $edgeCommand.Source }
    else {
        $edgeCandidates = @()
        $programFilesRoots = @($env:ProgramFiles, [Environment]::GetEnvironmentVariable('ProgramFiles(x86)')) | Where-Object { $_ }
        foreach ($programFilesRoot in $programFilesRoots) { $edgeCandidates += Join-Path $programFilesRoot 'Microsoft\Edge\Application\msedge.exe' }
        $edgeExe = $edgeCandidates | Where-Object { Test-Path -LiteralPath $_ -PathType Leaf } | Select-Object -First 1
    }
    if (-not $edgeExe) { throw 'Microsoft Edge was not found. Install it or pass -EdgePath / set DRAWSTEEL_EDGE_PATH.' }
}
if (-not $MonsterDataPath) { $MonsterDataPath = Join-Path $projectRoot 'knowledge\monsters' }
if (-not $MaliceDataPath) { $MaliceDataPath = Join-Path $projectRoot 'knowledge\malice' }
if (-not $OutputPath) { $OutputPath = Join-Path $projectRoot 'pdfs' }
$MonsterDataPath = [System.IO.Path]::GetFullPath([Environment]::ExpandEnvironmentVariables($MonsterDataPath))
$MaliceDataPath = [System.IO.Path]::GetFullPath([Environment]::ExpandEnvironmentVariables($MaliceDataPath))
$OutputPath = [System.IO.Path]::GetFullPath([Environment]::ExpandEnvironmentVariables($OutputPath))
foreach ($dataPath in @($MonsterDataPath, $MaliceDataPath)) {
    if (-not (Test-Path -LiteralPath $dataPath -PathType Container)) { throw "Required input folder was not found: $dataPath" }
}
$previousMonsterDir = $env:DRAWSTEEL_MONSTER_DIR
$previousMaliceDir = $env:DRAWSTEEL_MALICE_DIR
$previousOutputDir = $env:DRAWSTEEL_PDF_OUTPUT
Push-Location $scriptRoot
try {
    $env:DRAWSTEEL_MONSTER_DIR = $MonsterDataPath
    $env:DRAWSTEEL_MALICE_DIR = $MaliceDataPath
    $env:DRAWSTEEL_PDF_OUTPUT = $OutputPath
    & $nodeExe (Join-Path $scriptRoot 'export-monsters.mjs')
    if ($LASTEXITCODE -ne 0) { throw 'Could not prepare the PDF source pages.' }
    $manifestPath = Join-Path $OutputPath 'pdf-manifest.json'
    $manifest = Get-Content -LiteralPath $manifestPath -Raw | ConvertFrom-Json
    foreach ($item in $manifest) {
        $source = (Resolve-Path -LiteralPath (Join-Path $OutputPath $item.html)).Path
        $target = Join-Path $OutputPath $item.pdf
        $sourceUri = ([System.Uri]::new($source)).AbsoluteUri
        & $edgeExe --headless --disable-gpu "--print-to-pdf=$target" $sourceUri | Out-Null
        if ($LASTEXITCODE -ne 0 -or -not (Test-Path -LiteralPath $target -PathType Leaf)) { throw "Could not export $($item.pdf)." }
    }
    $publicPdfDir = Join-Path $scriptRoot 'public\pdfs'
    New-Item -ItemType Directory -Force -Path $publicPdfDir | Out-Null
    Get-ChildItem -LiteralPath $OutputPath -Filter '*.pdf' -File | Copy-Item -Destination $publicPdfDir -Force
    Write-Host "Exported $($manifest.Count) PDFs to $OutputPath and $publicPdfDir."
} finally {
    $env:DRAWSTEEL_MONSTER_DIR = $previousMonsterDir
    $env:DRAWSTEEL_MALICE_DIR = $previousMaliceDir
    $env:DRAWSTEEL_PDF_OUTPUT = $previousOutputDir
    Pop-Location
}
