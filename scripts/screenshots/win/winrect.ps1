# Print / set a window rect (DPI aware, physical pixels). Usage: winrect.ps1 <h> [x y w h]
param([int64]$h, [int]$x = -1, [int]$y = -1, [int]$w = -1, [int]$hh = -1)
Add-Type -TypeDefinition 'using System; using System.Runtime.InteropServices; public class W4 { [DllImport("user32.dll")] public static extern bool SetProcessDPIAware(); [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r); [DllImport("user32.dll")] public static extern bool MoveWindow(IntPtr h, int x, int y, int w, int hh, bool repaint); [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h); public struct RECT { public int L,T,R,B; } }'
[void][W4]::SetProcessDPIAware()
$r = New-Object W4+RECT
[void][W4]::GetWindowRect([IntPtr]$h, [ref]$r)
"before: $($r.L) $($r.T) $($r.R - $r.L) $($r.B - $r.T)"
if ($w -gt 0) { [void][W4]::MoveWindow([IntPtr]$h, $x, $y, $w, $hh, $true); [void][W4]::SetForegroundWindow([IntPtr]$h); [void][W4]::GetWindowRect([IntPtr]$h, [ref]$r); "after: $($r.L) $($r.T) $($r.R - $r.L) $($r.B - $r.T)" }
