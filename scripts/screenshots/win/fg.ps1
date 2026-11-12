param([int64]$h)
Add-Type -TypeDefinition 'using System; using System.Runtime.InteropServices; public class W2 { [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h); [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int n); }'
[void][W2]::ShowWindow([IntPtr]$h, 5); [W2]::SetForegroundWindow([IntPtr]$h)
