
Add-Type -AssemblyName System.Drawing

$path = "c:\Users\Adizz\.gemini\antigravity\scratch\pulse-cfo\public\pulse-logo-final.png"
if (-not (Test-Path $path)) {
    Write-Host "File not found: $path"
    exit
}

$img = [System.Drawing.Bitmap]::FromFile($path)
Write-Host "Image Size: Width=$($img.Width) Height=$($img.Height)"

# Scan rows to find "content" vs "empty"
$projection = @()

for ($y = 0; $y -lt $img.Height; $y++) {
    $nonTransparent = 0
    for ($x = 0; $x -lt $img.Width; $x += 5) {
        # Skip every 5 pixels for speed
        $p = $img.GetPixel($x, $y)
        if ($p.A -gt 10) {
            # If not transparent
            $nonTransparent++
        }
    }
    $projection += $nonTransparent
}

# Output generic "map" of where content is
for ($y = 0; $y -lt $img.Height; $y += 5) {
    if ($projection[$y] -gt 0) {
        Write-Host "Row $y : Content"
    }
    else {
        Write-Host "Row $y : -----"
    }
}

$img.Dispose()
