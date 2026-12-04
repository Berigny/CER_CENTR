param(
    [ValidateRange(1, 65535)]
    [int]$Port = 8000
)

$ErrorActionPreference = 'Stop'
$repoRoot = Split-Path -Parent $PSScriptRoot
Push-Location -LiteralPath $repoRoot
try {
    cargo build -p evidence-wasm --target wasm32-unknown-unknown --release --locked
    if ($LASTEXITCODE -ne 0) { throw 'WebAssembly build failed.' }

    $package = 'crates/evidence-wasm/pkg'
    New-Item -ItemType Directory -Force -Path $package | Out-Null
    Copy-Item -Path 'target/wasm32-unknown-unknown/release/evidence_wasm.wasm',
        'crates/evidence-wasm/js/evidence.mjs',
        'crates/evidence-wasm/js/evidence.d.ts',
        'crates/evidence-wasm/js/package.json',
        'LICENSE' -Destination $package

    Write-Host "Open http://127.0.0.1:$Port/tools/verify-page/"
    wsl.exe --cd $repoRoot -- python3 -m http.server $Port --bind 127.0.0.1
    if ($LASTEXITCODE -ne 0) { throw 'The local verifier server stopped with an error.' }
} finally {
    Pop-Location
}
