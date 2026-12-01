// WhiteCanvas の窓（タイトルで探す）を前面に出し、見えている範囲を物理ピクセルで返す（screen-record.mjs・cdp-record.mjs で共用）
import { spawnSync } from 'node:child_process'

const PS = `
Add-Type -TypeDefinition @'
using System; using System.Text; using System.Runtime.InteropServices;
public class WR {
  public delegate bool EnumProc(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] public static extern bool EnumWindows(EnumProc f, IntPtr l);
  [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] public static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r);
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
  [DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
  [DllImport("dwmapi.dll")] public static extern int DwmGetWindowAttribute(IntPtr h, int a, out RECT r, int n);
  public struct RECT { public int L,T,R,B; }
}
'@
[void][WR]::SetProcessDPIAware()
# 同じ名前の窓が普段使いのアプリ（配布物の exe）にもあるので、WC_WIN_PID が無ければ開発ビルド（target の下の exe）だけを探す。
# 開発ビルドが無いときだけ、すべての white-canvas から探す
if ($env:WC_WIN_PID) { $pids = @([int]$env:WC_WIN_PID) } else {
  $all = Get-Process white-canvas -ErrorAction SilentlyContinue
  $dev = @($all | Where-Object { $_.Path -like '*\target\*' })
  $pids = if ($dev.Count -gt 0) { $dev.Id } else { $all.Id }
}
$found = $null
$foundArea = 0
# 同じ名前の小さな窓（212x24 など。最小化した窓や裏の窓）を拾わないよう、名前が合う中でいちばん大きい窓を選ぶ
$cb = [WR+EnumProc]{ param($h,$l) $p=0; [void][WR]::GetWindowThreadProcessId($h,[ref]$p); if ($pids -contains $p -and [WR]::IsWindowVisible($h)) { $sb=New-Object System.Text.StringBuilder 256; [void][WR]::GetWindowText($h,$sb,256); if ($sb.ToString() -eq $env:WC_WIN_TITLE) { $rr = New-Object WR+RECT; [void][WR]::GetWindowRect($h,[ref]$rr); $area = ($rr.R-$rr.L)*($rr.B-$rr.T); if ($area -gt $script:foundArea) { $script:found = $h; $script:foundArea = $area } } }; return $true }
[void][WR]::EnumWindows($cb, [IntPtr]::Zero)
if (-not $found) { exit 1 }
[void][WR]::SetForegroundWindow($found)
# GetWindowRect は、窓の周りの見えない枠（左右と下に約 11px）まで含むので、見えている範囲（DWMWA_EXTENDED_FRAME_BOUNDS = 9）を取る
$r = New-Object WR+RECT; if ([WR]::DwmGetWindowAttribute($found, 9, [ref]$r, 16) -ne 0) { [void][WR]::GetWindowRect($found,[ref]$r) }
"$($r.L) $($r.T) $($r.R-$r.L) $($r.B-$r.T)"`

/** 窓が見つからなければ null。幅と高さは動画にできるよう偶数にそろえる */
export function findWindowRect(title) {
  const r = spawnSync('powershell', ['-NoProfile', '-Command', PS], { env: { ...process.env, WC_WIN_TITLE: title }, encoding: 'utf8' })
  if (r.status !== 0 || !r.stdout.trim()) return null
  let [x, y, w, h] = r.stdout.trim().split(/\s+/).map(Number)
  // 窓の縁の線（1〜2px）とその外側が映らないよう、上下左右を 3px 内側に寄せる
  const INSET = 3
  x += INSET; y += INSET; w -= INSET * 2; h -= INSET * 2
  x = Math.max(0, x); y = Math.max(0, y)
  w -= w % 2; h -= h % 2
  return { x, y, w, h }
}
