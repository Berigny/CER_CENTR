Stop-Process -Name rdpclip -Force -ErrorAction SilentlyContinue; Start-Process "$env:windir\System32\rdpclip.exe"
