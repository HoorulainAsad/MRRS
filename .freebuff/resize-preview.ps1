Add-Type -AssemblyName System.Drawing

function Resize-Image {
  param([string]$Source, [string]$Target, [int]$Width, [long]$Quality = 72)
  $img = [System.Drawing.Image]::FromFile($Source)
  $height = [int]($img.Height * ($Width / $img.Width))
  $bmp = New-Object System.Drawing.Bitmap($Width, $height)
  $gfx = [System.Drawing.Graphics]::FromImage($bmp)
  $gfx.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $gfx.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $gfx.DrawImage($img, 0, 0, $Width, $height)
  $gfx.Dispose()
  $img.Dispose()
  $codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
  $params = New-Object System.Drawing.Imaging.EncoderParameters(1)
  $params.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, $Quality)
  $bmp.Save($Target, $codec, $params)
  $bmp.Dispose()
}

Resize-Image -Source 'C:\Users\Hoorulain\AppData\Local\Temp\sf-img\door-closed.jpg' -Target 'C:\Users\Hoorulain\AppData\Local\Temp\sf-img\door-closed-preview.jpg' -Width 900 -Quality 70
Resize-Image -Source 'C:\Users\Hoorulain\AppData\Local\Temp\sf-img\door-open.jpg' -Target 'C:\Users\Hoorulain\AppData\Local\Temp\sf-img\door-open-preview.jpg' -Width 900 -Quality 70

Write-Output 'resized'
