$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$root = Split-Path $PSScriptRoot
$source = Join-Path $root 'dist/index.html'
$release = Join-Path $root 'release'
New-Item -ItemType Directory -Force -Path $release | Out-Null
$target = Join-Path $release 'Ion-Dash-v1.2.0-combat.zip'
Compress-Archive -LiteralPath $source -DestinationPath $target -CompressionLevel Optimal -Force
$zip = [IO.Compression.ZipFile]::OpenRead($target)
try {
 if ($zip.Entries.Count -ne 1 -or $zip.Entries[0].FullName -cne 'index.html') { throw 'Unexpected ZIP layout' }
 $stream = $zip.Entries[0].Open()
 try {
  if ((Get-FileHash -InputStream $stream).Hash -ne (Get-FileHash -LiteralPath $source).Hash) { throw 'Build contents mismatch' }
 } finally { $stream.Dispose() }
} finally { $zip.Dispose() }
Get-Item -LiteralPath $source,$target | Select-Object Name,Length
Get-FileHash -LiteralPath $target | Format-List