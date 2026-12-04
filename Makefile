.PHONY: verify-page forgejo

PORT ?= 8000

verify-page:
ifeq ($(OS),Windows_NT)
	powershell.exe -NoProfile -File tools/serve-verifier.ps1 -Port $(PORT)
else ifneq ($(WSL_DISTRO_NAME),)
	powershell.exe -NoProfile -File tools/serve-verifier.ps1 -Port $(PORT)
else
	sh tools/build-wasm.sh
	@echo "Open http://127.0.0.1:$(PORT)/tools/verify-page/"
	python3 -m http.server $(PORT) --bind 127.0.0.1
endif

forgejo:
	docker compose -f tools/forgejo/compose.yaml up -d
