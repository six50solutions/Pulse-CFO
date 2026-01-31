
Add-Type -AssemblyName System.Drawing

$sourcePath = "c:\Users\Adizz\.gemini\antigravity\scratch\pulse-cfo\public\pulse-logo-final.png"
$targetPath = "c:\Users\Adizz\.gemini\antigravity\scratch\pulse-cfo\public\pulse-icon-only.png"

$img = [System.Drawing.Bitmap]::FromFile($sourcePath)

# We want to keep just the top part (Icon).
# Based on analysis, Icon ends around row 375.
# Let's crop to Height = 400 to be safe (includes some padding).
$cropRect = New-Object System.Drawing.Rectangle(0, 0, $img.Width, 400)

$newImg = $img.Clone($cropRect, $img.PixelFormat)

$newImg.Save($targetPath, [System.Drawing.Imaging.ImageFormat]::Png)

$img.Dispose()
$newImg.Dispose()

Write-Host "Created pulse-icon-only.png"
