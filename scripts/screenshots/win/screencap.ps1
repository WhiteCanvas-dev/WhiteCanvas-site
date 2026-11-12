# Capture the given window rect from the OS screen (physical pixels, DPI aware)
param([int64]$h, [string]$out)
Add-Type -TypeDefinition 'using System; using System.Runtime.InteropServices; public class W3 { [DllImport("user32.dll")] public static extern bool SetProcessDPIAware(); [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r); [DllImport("dwmapi.dll")] public static extern int DwmGetWindowAttribute(IntPtr h, int a, out RECT r, int s); public struct RECT { public int L,T,R,B; } }'
[void][W3]::SetProcessDPIAware()
Add-Type -AssemblyName System.Drawing
$r = New-Object W3+RECT
if ([W3]::DwmGetWindowAttribute([IntPtr]$h, 9, [ref]$r, 16) -ne 0) { [void][W3]::GetWindowRect([IntPtr]$h, [ref]$r) }
$w = $r.R - $r.L; $hh = $r.B - $r.T
$bmp = New-Object System.Drawing.Bitmap $w, $hh
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.CopyFromScreen($r.L, $r.T, 0, 0, $bmp.Size)
if ($out -like '*.jpg') {
  $codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
  $ep = New-Object System.Drawing.Imaging.EncoderParameters 1
  $ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality, [int64]88)
  $bmp.Save($out, $codec, $ep)
} else { $bmp.Save($out, [System.Drawing.Imaging.ImageFormat]::Png) }
"$w x $hh -> $out"
