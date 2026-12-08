PS C:\Users\david.wall> Stop-Process -Name rdpclip -Force -ErrorAction SilentlyContinue
PS C:\Users\david.wall> Start-Process "$env:windir\System32\rdpclip.exe"
