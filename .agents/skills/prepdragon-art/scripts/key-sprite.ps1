param(
    [Parameter(Mandatory=$true)][string]$In,
    [Parameter(Mandatory=$true)][string]$Out,
    [Parameter(Mandatory=$true)][int]$Width,
    [Parameter(Mandatory=$true)][int]$Height,
    [switch]$KeepOpaque
)
Add-Type -AssemblyName System.Drawing
$ErrorActionPreference = 'Stop'
if (-not (Test-Path $In)) { throw "Input not found: $In" }

$src = New-Object System.Drawing.Bitmap ([System.Drawing.Bitmap]::FromFile((Resolve-Path $In).Path))
try {
    $crop = New-Object System.Drawing.Rectangle 0, 0, $src.Width, $src.Height
    if (-not $KeepOpaque) {
        $w = $src.Width; $h = $src.Height
        $rect = New-Object System.Drawing.Rectangle 0, 0, $w, $h
        $bd = $src.LockBits($rect, [System.Drawing.Imaging.ImageLockMode]::ReadWrite, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
        $bytes = New-Object byte[] ($bd.Stride * $h)
        [System.Runtime.InteropServices.Marshal]::Copy($bd.Scan0, $bytes, 0, $bytes.Length)
        $visited = New-Object bool[] ($w * $h)
        $q = New-Object System.Collections.Generic.Queue[int]
        $isMag = { param($x, $y)
            $i = $y * $bd.Stride + $x * 4
            $b = $bytes[$i]; $g = $bytes[$i+1]; $r = $bytes[$i+2]
            ($r - $g -gt 45) -and ($b - $g -gt 45) -and ($r -gt 135) -and ($b -gt 135)
        }
        for ($x = 0; $x -lt $w; $x++) {
            foreach ($y in @(0, ($h - 1))) {
                if ((& $isMag $x $y) -and -not $visited[$y * $w + $x]) { $visited[$y * $w + $x] = $true; $q.Enqueue($y * $w + $x) }
            }
        }
        for ($y = 0; $y -lt $h; $y++) {
            foreach ($x in @(0, ($w - 1))) {
                if ((& $isMag $x $y) -and -not $visited[$y * $w + $x]) { $visited[$y * $w + $x] = $true; $q.Enqueue($y * $w + $x) }
            }
        }
        while ($q.Count -gt 0) {
            $p = $q.Dequeue(); $px = $p % $w; $py = [int][Math]::Floor($p / $w)
            $bytes[$py * $bd.Stride + $px * 4 + 3] = 0
            foreach ($d in @(@(1,0),@(-1,0),@(0,1),@(0,-1))) {
                $nx = $px + $d[0]; $ny = $py + $d[1]
                if ($nx -ge 0 -and $nx -lt $w -and $ny -ge 0 -and $ny -lt $h) {
                    $np = $ny * $w + $nx
                    if (-not $visited[$np] -and (& $isMag $nx $ny)) { $visited[$np] = $true; $q.Enqueue($np) }
                }
            }
        }
        # Clean residual magenta ONLY on edge pixels bordering transparency & find tight bounds
        $minX = $w; $minY = $h; $maxX = -1; $maxY = -1
        for ($y = 0; $y -lt $h; $y++) {
            for ($x = 0; $x -lt $w; $x++) {
                $i = $y * $bd.Stride + $x * 4
                if ($bytes[$i+3] -eq 0) { continue }
                $nearBg = $false
                foreach ($d in @(@(1,0),@(-1,0),@(0,1),@(0,-1))) {
                    $nx = $x + $d[0]; $ny = $y + $d[1]
                    if ($nx -ge 0 -and $nx -lt $w -and $ny -ge 0 -and $ny -lt $h -and $visited[$ny * $w + $nx]) { $nearBg = $true; break }
                }
                if ($nearBg -and ($bytes[$i+2] - $bytes[$i+1] -gt 40) -and ($bytes[$i] - $bytes[$i+1] -gt 40)) {
                    $bytes[$i+3] = [byte][Math]::Min([int]$bytes[$i+3], 90)
                    $bytes[$i] = $bytes[$i+1]; $bytes[$i+2] = $bytes[$i+1]
                }
                if ($x -lt $minX) { $minX = $x }; if ($x -gt $maxX) { $maxX = $x }
                if ($y -lt $minY) { $minY = $y }; if ($y -gt $maxY) { $maxY = $y }
            }
        }
        [System.Runtime.InteropServices.Marshal]::Copy($bytes, 0, $bd.Scan0, $bytes.Length)
        $src.UnlockBits($bd)
        if ($maxX -lt $minX) { throw "Empty sprite after chroma-keying: $In" }
        $pad = 4
        $cx = [Math]::Max(0, $minX - $pad); $cy = [Math]::Max(0, $minY - $pad)
        $cw = [Math]::Min($w - $cx, ($maxX - $minX + 1) + $pad * 2)
        $ch = [Math]::Min($h - $cy, ($maxY - $minY + 1) + $pad * 2)
        $crop = New-Object System.Drawing.Rectangle $cx, $cy, $cw, $ch
    }
    $dst = New-Object System.Drawing.Bitmap $Width, $Height, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($dst)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.Clear([System.Drawing.Color]::Transparent)
    if ($KeepOpaque) {
        $g.DrawImage($src, (New-Object System.Drawing.Rectangle 0, 0, $Width, $Height), $crop, [System.Drawing.GraphicsUnit]::Pixel)
    } else {
        $scale = [Math]::Min(($Width - 8) / $crop.Width, ($Height - 8) / $crop.Height)
        $dw = [int][Math]::Round($crop.Width * $scale); $dh = [int][Math]::Round($crop.Height * $scale)
        $dx = [int][Math]::Floor(($Width - $dw) / 2); $dy = [int][Math]::Floor(($Height - $dh) / 2)
        $g.DrawImage($src, (New-Object System.Drawing.Rectangle $dx, $dy, $dw, $dh), $crop, [System.Drawing.GraphicsUnit]::Pixel)
    }
    $g.Dispose()
    $outDir = Split-Path -Parent $Out
    if ($outDir -and -not (Test-Path $outDir)) { New-Item -ItemType Directory -Path $outDir -Force | Out-Null }
    $dst.Save($Out, [System.Drawing.Imaging.ImageFormat]::Png)
    $dst.Dispose()
    Write-Output "Saved $Out (${Width}x${Height})"
} finally {
    $src.Dispose()
}
