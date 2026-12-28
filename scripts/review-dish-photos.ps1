Add-Type -AssemblyName System.Drawing
$records = (Get-Content -LiteralPath 'src/dish-photos.json' -Raw -Encoding UTF8 | ConvertFrom-Json).PSObject.Properties
$font = New-Object System.Drawing.Font('Arial', 10)
for ($batch = 0; $batch -lt [Math]::Ceiling($records.Count / 48.0); $batch++) {
  $canvas = New-Object System.Drawing.Bitmap(1000, 1360)
  $graphics = [System.Drawing.Graphics]::FromImage($canvas)
  $graphics.Clear([System.Drawing.Color]::White)
  for ($slot = 0; $slot -lt 48; $slot++) {
    $index = $batch * 48 + $slot
    if ($index -ge $records.Count) { break }
    $record = $records[$index]
    $path = Join-Path 'W:\portfolio-balaji bhavan\public' $record.Value.photo.TrimStart('/')
    $photo = [System.Drawing.Image]::FromFile($path)
    $x = ($slot % 6) * 166
    $y = [int][Math]::Floor($slot / 6.0) * 170
    $graphics.DrawImage($photo, $x, $y, 160, 125)
    $box = New-Object System.Drawing.RectangleF($x, ($y + 127), 163, 40)
    $graphics.DrawString($record.Name, $font, [System.Drawing.Brushes]::Black, $box)
    $photo.Dispose()
  }
  $canvas.Save("W:\portfolio-balaji bhavan\artifacts\dish-review-$batch.jpg", [System.Drawing.Imaging.ImageFormat]::Jpeg)
  $graphics.Dispose()
  $canvas.Dispose()
}
