<#
.SYNOPSIS
    Starts (or stops) the application on this computer.
.DESCRIPTION
    The port never changes by itself: browsers store the campaign per address and port,
    so opening the application on another port would show an empty campaign.
.EXAMPLE
    .\INICIAR_LOCAL.ps1
.EXAMPLE
    .\INICIAR_LOCAL.ps1 -Stop
#>
[CmdletBinding()]
param(
    [string]$NodePath = $env:DRAWSTEEL_NODE_PATH,
    [ValidateRange(1, 65535)]
    [int]$Port = 4173,
    [switch]$NoBrowser,
    [switch]$Stop
)
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$url = "http://127.0.0.1:$Port/"

function Get-RunningApp {
    try { $health = Invoke-RestMethod -Uri "${url}health" -TimeoutSec 2 } catch { return $null }
    if ($health.app -eq 'drawsteel-director-table') { return $health }
    return $null
}

function Test-PortInUse {
    $listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, $Port)
    try { $listener.Start(); return $false }
    catch [System.Net.Sockets.SocketException] { return $true }
    finally { $listener.Stop() }
}

function Find-Node {
    if ($NodePath) {
        $configured = [Environment]::ExpandEnvironmentVariables($NodePath)
        if (Test-Path -LiteralPath $configured -PathType Leaf) { return $configured }
        throw "Node.js was not found at '$configured'."
    }
    $bundled = Join-Path $root '.tools\node\node.exe'
    if (Test-Path -LiteralPath $bundled -PathType Leaf) { return $bundled }
    $command = Get-Command -Name 'node.exe' -ErrorAction SilentlyContinue
    if ($command) { return $command.Source }
    throw 'Node.js was not found. Run .\scripts\install-node.ps1 once, or install Node.js 22.'
}

$running = Get-RunningApp

if ($Stop) {
    if (-not $running) { Write-Host "The application is not running on port $Port."; return }
    $process = Get-Process -Id $running.pid
    if ($process.ProcessName -ne 'node') { throw "Process $($running.pid) is not Node.js; it was not stopped." }
    Stop-Process -InputObject $process
    Write-Host 'The application was stopped.'
    return
}

if (-not $running) {
    if (Test-PortInUse) {
        throw "Port $Port is used by another program. Close it, or choose another port with -Port (campaigns are stored per port)."
    }
    $node = Find-Node
    $versionText = & $node --version
    if ($versionText -notmatch '^v(\d+\.\d+\.\d+)') { throw "'$node' is not Node.js." }
    $version = [version]$Matches[1]
    if ($version -lt [version]'20.19.0' -or $version.Major -eq 21 -or ($version.Major -eq 22 -and $version -lt [version]'22.12.0')) {
        throw "Node.js $version is not supported. Use 20.19 or newer, or 22.12 or newer."
    }
    if (-not (Test-Path -LiteralPath (Join-Path $root 'dist\index.html'))) {
        throw 'dist\ is missing. Run "npm run setup" and "npm run build" (see README.md).'
    }
    $entry = Join-Path $root 'apps\server\index.js'
    $process = Start-Process -FilePath $node -ArgumentList ('"{0}" {1}' -f $entry, $Port) -WorkingDirectory $root -WindowStyle Hidden -PassThru
    $deadline = (Get-Date).AddSeconds(15)
    while (-not ($running = Get-RunningApp)) {
        if ($process.HasExited) { throw "The server stopped unexpectedly (exit code $($process.ExitCode))." }
        if ((Get-Date) -gt $deadline) { Stop-Process -InputObject $process; throw 'The server did not answer in time.' }
        Start-Sleep -Milliseconds 100
    }
}

Write-Host "Draw Steel Director Table $($running.version) is running at $url"
Write-Host "To stop it: .\INICIAR_LOCAL.ps1 -Stop$(if ($Port -ne 4173) { " -Port $Port" })"
if (-not $NoBrowser) { Start-Process $url }
