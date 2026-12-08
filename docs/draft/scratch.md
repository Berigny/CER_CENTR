PowerShell 7.6.10
PS C:\Users\david.wall> Stop-Process -Name rdpclip -Force -ErrorAction SilentlyContinue Start-Process "$env:windir\System32\rdpclip.exe"
Stop-Process: A positional parameter cannot be found that accepts argument 'Start-Process'.
PS C:\Users\david.wall>
