# Claude evidence pilot

The GitHub Actions workflow runs on pushes touching the pilot on
`codex/claude-evidence-pilot` in CER_CENTR. It sends three invented
applications to Claude, scores the missing-field answers in code and starts
a test container from the same image if the evaluation passes. Docker's
candidate, evaluation and test image IDs are recorded separately.

The job maps the repository's `NUMERAL` secret to `ANTHROPIC_API_KEY` for the
evaluation and local deployment step. The artifact includes the projected
report, runtime observation, lineage result and verified store export.
The short-lived development checkpoint key and raw provider response stay
out of the artifact. The final check runs after upload so a failed or
incomplete evaluation still leaves its report.

Use `node tools/claude-pilot/agent.mjs` for a local fixture evaluation.
Build the image with
`docker build -t claude-evidence-pilot tools/claude-pilot`.
Running it with `serve` exposes `GET /health` and `POST /evaluate`.
The evaluation always uses the bundled synthetic inputs.

Verify the downloaded export with `evidence store verify <export-directory>`
or the EvidenceLab browser verifier. Check `lineage.json` for the evaluation
and Docker image match. This pilot records a GitHub runner's Docker test
deployment. The VNRA Foundry qualification is tracked in E01-T07.
