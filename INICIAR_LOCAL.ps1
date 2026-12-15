[CmdletBinding()]
param(
    [string]$NodePath = $env:DRAWSTEEL_NODE_PATH,
    [ValidateRange(1, 65535)]
    [int]$StartPort = 4173,
    [switch]$NoBrowser
)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path

function Resolve-Executable {
    param([string]$ConfiguredPath, [string]$CommandName, [string]$DisplayName)
    if ($ConfiguredPath) {
        $expandedPath = [Environment]::ExpandEnvironmentVariables($ConfiguredPath)
        if (Test-Path -LiteralPath $expandedPath -PathType Leaf) { return (Resolve-Path -LiteralPath $expandedPath).Path }
        $configuredCommand = Get-Command -Name $ConfiguredPath -ErrorAction SilentlyContinue
        if ($configuredCommand -and $configuredCommand.Source) { return $configuredCommand.Source }
        throw "$DisplayName was not found. Set the path parameter or environment variable."
    }
    $command = Get-Command -Name $CommandName -ErrorAction SilentlyContinue
    if ($command -and $command.Source) { return $command.Source }
    throw "$DisplayName was not found. Install it or set DRAWSTEEL_NODE_PATH."
}
$nodeExe = Resolve-Executable -ConfiguredPath $NodePath -CommandName 'node.exe' -DisplayName 'Node.js'
$nodeVersionText = (& $nodeExe --version | Select-Object -First 1)
if ($LASTEXITCODE -ne 0 -or $nodeVersionText -notmatch '^v(?<version>\d+\.\d+\.\d+)') {
    throw 'Install Node.js 20.19+ or 22.12+ and retry.'
}
$nodeVersion = [version]$Matches['version']
$isSupportedNode = ($nodeVersion.Major -eq 20 -and $nodeVersion -ge [version]'20.19.0') -or
    ($nodeVersion.Major -eq 22 -and $nodeVersion -ge [version]'22.12.0') -or
    ($nodeVersion.Major -gt 22)
if (-not $isSupportedNode) { throw "Unsupported Node.js $nodeVersionText. Install 20.19+ or 22.12+." }
$serverScript = Join-Path $root 'server.js'
if (-not (Test-Path -LiteralPath $serverScript -PathType Leaf)) { throw 'server.js is missing. Run this from the complete project folder.' }
$port = $null
for ($candidate = $StartPort; $candidate -le 65535; $candidate++) {
    $listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, $candidate)
    try { $listener.Start(); $port = $candidate; break }
    catch [System.Net.Sockets.SocketException] { }
    finally { $listener.Stop() }
}
if (-not $port) { throw "No free loopback port found from $StartPort onward." }
$arguments = '"{0}" {1}' -f $serverScript, $port
$serverProcess = Start-Process -FilePath $nodeExe -ArgumentList $arguments -WorkingDirectory $root -WindowStyle Hidden -PassThru
Start-Sleep -Milliseconds 800
if ($serverProcess.HasExited) { throw "The local server exited unexpectedly on port $port." }
$url = "http://127.0.0.1:$port/"
Write-Host "Draw Steel 2.0 is running locally at $url (Node $nodeVersionText)."
if (-not $NoBrowser) { Start-Process $url }
