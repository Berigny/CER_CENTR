# Findings synthesis

| Finding | Status | Consequence |
|---|---|---|
| [01 · VNRA source artifacts](01-vnra-source.md) | Source inspection | The modern workflow has a candidate evaluation, an existing Test baseline and a deployment report. |
| [02 · Forgejo and verifier pilot](02-pilot-verification.md) | Verified with the hand-authored fixture | Reuse the seal, publish, fresh clone and browser verification path. |
| [03 · Test run inventory](03-test-run-inventory.md) | Read-only inventory complete | All 26 visible runs have zero Actions artifact entries. The latest used the older tag-based path. No run is qualified. |
| [04 · Source field bindings](04-source-field-bindings.md) | Source inspection | Require a passing available candidate report for each suite and a separate exact Foundry version read. |
| [05 · Test dispatch preflight](05-test-dispatch-preflight.md) | Active workflow confirmed | The owner confirms synthetic runtime inputs for Dev and Test and verifies the candidate definition digest before dispatch. |
| [06 · Dev candidate provenance](06-dev-candidate-provenance.md) | Dev artifact verified | A commit and ACR digest are available for preflight. The live Foundry binding and synthetic runtime inputs still need confirmation. |

## Resolution order

1. Implement the local adapter against invented reports using the inspected field shapes in [E01-T01](../tickets/E01-T01-capture-vnra.md). Seal and verify the labelled fixture locally.
2. In parallel, the reviewer qualifies a retained set or an owner-operated Test run, pins the payloads, and records classification, custody and capture approval in [E01-T07](../tickets/E01-T07-qualify-vnra-run.md).
3. With both results, rerun the adapter against the accepted workflow manifest and publish the qualified export with a separate checkpoint handoff in [E01-T08](../tickets/E01-T08-publish-pilot-export.md). A second reviewer verifies it in [E01-T99](../tickets/E01-T99-finalise.md).

## Decisions outstanding

| Decision | Who confirms | Evidence to record |
|---|---|---|
| Retained run or later owner-operated Test run | Daintree VNRA workload and environment owner | Workflow revision, run/attempt, build source and digest, access to reports |
| Synthetic runtime inputs and permitted export fields | Workload and data owner | Classification decision and which input sources and report fields were checked |
| Foundry version observation and artifact retention | Daintree operator and artifact custodian | Exact version read, source, read time, artifact IDs, path, hash and retention |
| Capture and publication of the qualified workflow export | EvidenceLab pilot owner with Daintree owner | Authorised publisher, reviewer, checkpoint custody and owner decision |
