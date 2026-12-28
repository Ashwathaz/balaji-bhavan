Add-Type -AssemblyName System.Drawing
$files = Get-ChildItem -LiteralPath 'W:\portfolio-balaji bhavan\public\menu-photos' -File
$width = 1000
$height = [int]([Math]::Ceiling($files.Count / 5.0) * 140)
$canvas = New-Object System.Drawing.Bitmap($width, $height)
$graphics = [System.Drawing.Graphics]::FromImage($canvas)
$graphics.Clear([System.Drawing.Color]::White)
$font = New-Object System.Drawing.Font('Arial', 10)
for ($i = 0; $i -lt $files.Count; $i++) {
  $photo = [System.Drawing.Image]::FromFile($files[$i].FullName)
  $x = ($i % 5) * 200
  $y = [int][Math]::Floor($i / 5.0) * 140
  $graphics.DrawImage($photo, $x, $y, 190, 110)
  $graphics.DrawString($files[$i].BaseName, $font, [System.Drawing.Brushes]::Black, $x, ($y + 112))
  $photo.Dispose()
}
$canvas.Save('W:\portfolio-balaji bhavan\photo-review.jpg', [System.Drawing.Imaging.ImageFormat]::Jpeg)
$graphics.Dispose()
$canvas.Dispose()
