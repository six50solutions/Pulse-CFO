
Add-Type -AssemblyName System.Drawing
$path = "c:\Users\Adizz\.gemini\antigravity\scratch\pulse-cfo\public\pulse-logo.png"
$img = [System.Drawing.Bitmap]::FromFile($path)
$pixel = $img.GetPixel(0, 0)
Write-Host "Pixel (0,0): R=$($pixel.R) G=$($pixel.G) B=$($pixel.B) A=$($pixel.A)"
$img.Dispose()
