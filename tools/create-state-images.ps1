<#
.SYNOPSIS
Genera immagini di stato con etichetta testuale sovrapposta all'artwork base.

.DESCRIPTION
Per ogni stato indicato crea "<stato>.jpeg" nella cartella img/ del plugin,
partendo da motoko.jpeg e sovrapponendo il nome dello stato in maiuscolo,
bianco con bordo nero, centrato e scalato per rientrare nell'immagine.

.PARAMETER BaseImage
Percorso dell'immagine di partenza (default: motoko.jpeg nella cartella plugin).

.PARAMETER OutDir
Cartella di output (default: img/ nella cartella plugin).

.PARAMETER States
Nomi degli stati da generare (default: add, edit, continue, stop, search).

.EXAMPLE
powershell -ExecutionPolicy Bypass -File .\create-state-images.ps1

.EXAMPLE
powershell -ExecutionPolicy Bypass -File .\create-state-images.ps1 -States add,edit
#>
param(
  [string]$BaseImage = (Join-Path $PSScriptRoot "..\motoko.jpeg"),
  [string]$OutDir = (Join-Path $PSScriptRoot "..\img"),
  [string[]]$States = @("add", "edit", "continue", "stop", "search")
)

$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing

if (-not (Test-Path $BaseImage)) { throw "Immagine base non trovata: $BaseImage" }
if (-not (Test-Path $OutDir)) { New-Item -ItemType Directory -Path $OutDir | Out-Null }

$fmt = [System.Drawing.StringFormat]::GenericTypographic.Clone()
$ff = New-Object System.Drawing.FontFamily('Segoe UI')
$enc = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }

foreach ($name in $States) {
  $text = $name.ToUpperInvariant()
  $img = [System.Drawing.Image]::FromFile((Resolve-Path $BaseImage))
  $bmp = New-Object System.Drawing.Bitmap($img.Width, $img.Height, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAlias
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.DrawImage($img, 0, 0, $img.Width, $img.Height)

  $size = 170
  $path = $null
  while ($size -ge 24) {
    $p = New-Object System.Drawing.Drawing2D.GraphicsPath
    $p.AddString($text, $ff, [int][System.Drawing.FontStyle]::Bold, [single]$size, (New-Object System.Drawing.PointF(0, 0)), $fmt)
    $b = $p.GetBounds()
    if ($b.Width -le $img.Width * 0.86 -and $b.Height -le $img.Height * 0.5) { $path = $p; break }
    $p.Dispose()
    $size -= 8
  }
  if (-not $path) { throw "Nessuna dimensione valida per $name" }

  $b = $path.GetBounds()
  $dx = ($img.Width - $b.Width) / 2 - $b.X
  $dy = ($img.Height - $b.Height) / 2 - $b.Y
  $state = $g.Save()
  $g.TranslateTransform([single]$dx, [single]$dy)
  $penOutline = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(235, 0, 0, 0), [single]14)
  $penOutline.LineJoin = [System.Drawing.Drawing2D.LineJoin]::Round
  $g.DrawPath($penOutline, $path)
  $penEdge = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(255, 255, 255, 255), [single]2)
  $g.DrawPath($penEdge, $path)
  $brush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 255, 255, 255))
  $g.FillPath($brush, $path)
  $g.Restore($state)

  $out = Join-Path $OutDir "$name.jpeg"
  $ep = New-Object System.Drawing.Imaging.EncoderParameters(1)
  $ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]88)
  $bmp.Save($out, $enc, $ep)

  $g.Dispose(); $bmp.Dispose(); $img.Dispose(); $path.Dispose()
  $penOutline.Dispose(); $penEdge.Dispose(); $brush.Dispose(); $ep.Dispose()
  Write-Output "$name -> $out"
}
