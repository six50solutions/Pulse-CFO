
Add-Type -AssemblyName System.Drawing

$sourcePath = "c:\Users\Adizz\.gemini\antigravity\scratch\pulse-cfo\public\pulse-logo.png"
$targetPath = "c:\Users\Adizz\.gemini\antigravity\scratch\pulse-cfo\public\pulse-logo-transparent.png"
$backupPath = "c:\Users\Adizz\.gemini\antigravity\scratch\pulse-cfo\public\pulse-logo-backup-v2.png"

# Copy source to backup to be safe
Copy-Item $sourcePath $backupPath -Force

$img = [System.Drawing.Bitmap]::FromFile($backupPath)

# Create a new bitmap
$newImg = New-Object System.Drawing.Bitmap($img.Width, $img.Height)
$newImg.SetResolution($img.HorizontalResolution, $img.VerticalResolution)

# Threshold for "White" (0-255). Files often have 254, 250, etc due to compression.
$threshold = 240

for ($x = 0; $x -lt $img.Width; $x++) {
    for ($y = 0; $y -lt $img.Height; $y++) {
        $pixel = $img.GetPixel($x, $y)
        
        # Check if pixel is "near white"
        if ($pixel.R -gt $threshold -and $pixel.G -gt $threshold -and $pixel.B -gt $threshold) {
            # Make transparent
            $newImg.SetPixel($x, $y, [System.Drawing.Color]::Transparent)
        }
        else {
            # Keep original
            $newImg.SetPixel($x, $y, $pixel)
        }
    }
}

$newImg.Save($targetPath, [System.Drawing.Imaging.ImageFormat]::Png)

$img.Dispose()
$newImg.Dispose()

Write-Host "Transparency applied with threshold $threshold."
