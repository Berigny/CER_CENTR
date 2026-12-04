# E01-T01 · Build the offline VNRA adapter with synthetic fixtures

**Role** engineer. **Target** Daintree under `agents/hosted/VNRA-Applications-Assessment/`. **Inputs** Source field shapes and invented reports with no GitHub, Azure or Foundry access required.

## Tasks

1. Add the manual command `scripts/capture_vnra_promotion_evidence.py`, its pilot schema and `tests/test_capture_vnra_promotion_evidence.py`. Follow the new command's input and output in the [contract](../epic-01.contract.yaml). The existing workflow produces the reports, and local files and the pinned EvidenceLab CLI are the adapter's inputs.
2. Validate the manifest, exact file hashes, required report roles, evaluation version and observed release match. Use the EvidenceLab CLI to hash and seal linked evidence/0 objects. Preserve `evidence_source` in the object payloads and lineage report. Use a disposable local store and development keys to verify a sealed fixture export.
3. Build synthetic fixtures from the source field shapes in finding 04. Use an invented run and attempt, commit, candidate and deployed version, image digest and source references. Include the following cases:

   | Case | Expected result |
   |---|---|
   | Available, passing chat and full-assessment reports, deployment and exact Foundry version bound to the same digest | Match and a complete linked candidate set |
   | Explicitly unavailable target baseline with `passed: true` and permitted comparison | Still a baseline with its unavailable status, no candidate result obtained from it |
   | Unavailable or missing candidate, required artifact or version read, or Foundry metadata without a definition digest | Incomplete, including a candidate stub with `passed: true` |
   | Available candidate fails, with otherwise complete matching inputs | Evaluation-failed |
   | Different candidate, target ACR or Foundry digest, disagreement with Foundry metadata, inconsistent version or conflicting artifact hash | Mismatch with source-specific reason |
   | Unavailable optional configuration or approval, with complete passing lineage | Match with unknown optional evidence |
   | Extra report fields with runtime URLs, identity or case content | Fields excluded from projected output |
   | Invented inputs with valid digests and report shapes | Output labelled `fixture` in each object and the lineage report |

## Acceptance criteria

- [ ] RULE-01-02. The fixture binds both candidate suites and the simulated Foundry observation to one run and attempt. Expected, candidate, ACR and Foundry digests can be inspected independently.
- [ ] RULE-01-03. Only the allowed metadata and precise source references appear in the object set and pilot report.
- [ ] RULE-01-04 and RULE-01-06. The tests demonstrate the matrix above, and the EvidenceLab verifier accepts the labelled local fixture export. Missing or contradictory evidence produces an explicit finding.

## Verification

From the VNRA workload root at the reviewed revision:

```sh
EVIDENCE_CLI=/path/to/evidence python -m pytest tests/test_capture_vnra_promotion_evidence.py -q
python scripts/capture_vnra_promotion_evidence.py --run-manifest <fixture/capture-input.json> --artifacts-dir <fixture/artifacts> --out <local/out> --evidence <pinned/evidence>
evidence store verify <local/fixture-export>
```

The test file also runs with Python's standard-library `unittest` runner. The `EVIDENCE_CLI` variable enables the signed-store integration test in either runner. The adapter requires a fresh output directory and returns 0 for a complete match, 1 for a lineage finding and 2 for an operational error.

Record the full Daintree and EvidenceLab heads, command results, output object IDs, fixture report and local checkpoint. Review projected fields against the contract. E01-T08 reruns the adapter using the distinct inputs accepted by E01-T07.

## Notes

[Field bindings](../findings/04-source-field-bindings.md). Use separate fixture sources for the workflow inputs, ACR image and Foundry version.

## Result

**Verified locally on 4 December 2026 (Sydney), Windows, Python 3.14.**

- Daintree base `bf5b80036044bff61fad4f14cd7b26b281c56b8c`, with the adapter, stage schema and tests added locally. EvidenceLab base `1a2c45220145214941b40f024a9ae64ea83220e8`, with a local store fix to open the database file with write access before syncing it on Windows.
- RULE-01-02, RULE-01-03, RULE-01-04 and RULE-01-06 checked against 11 passing tests in the VNRA workload, including isolated digest conflicts, unavailable baseline and candidate cases, projection of allowed fields, a signed-store round trip and tamper rejection.
- The native Windows store CLI regression suite passed all 16 tests after the file-handle fix.
- Local fixture output `target/vnra-e01-t01-fixture-mx8bybgt`. Its `lineage.json` records the matching synthetic digests and five stage object IDs. Both the CLI and browser WebAssembly verifier checked the 14-entry export with zero findings. WebAssembly rejected a changed segment with `S_SEGMENT_HASH`.
- Checkpoint `sha256:73d65358e3f7a6e71a4d0541381e6812ba09b8c1992f57833107e08b4509e8cd`. Public store key `ed25519:sOPypbkjgoV_tLN9hlVl4xkq4qO17Fts4FXObZJRa_U`. The workstation copy contains the export, lineage, schema and verification report.
- Hence 0.7.0 recorded the engineering task complete on this checkout. The next reviewer action is `qualify-vnra-run`.

The fixture verifies the offline interface. E01-T07 still owns workflow run qualification.
