# E01-T08 · Capture and publish the qualified workflow run

**Role** engineer with the agreed Forgejo publication access. **Target** local EvidenceLab test store and the private Forgejo pilot repository. **Depends on** [E01-T01](E01-T01-capture-vnra.md), accepted [E01-T07](E01-T07-qualify-vnra-run.md) and `pilot-run-approved`.

## Tasks

1. Run the pinned adapter against the accepted E01-T07 manifest and report bytes. Confirm the lineage report says match and each object and the report are labelled `qualified_workflow`. Review the publishable fields with the named pilot owner. Generate or obtain local development capture and store seeds outside the checkout.
2. Use the pinned EvidenceLab CLI to initialise the pilot store, append the linked objects in source order, sign each with the capture actor, attest, checkpoint and export. Stop on a refused object, attestation or failed verification. Keep only the export, permitted schema and review metadata for publication.
3. Verify locally, record the checkpoint and public key separately, and publish under `runs/<run-id>/attempt-<attempt>/export/`. Apply Git attributes to preserve the nested segment and manifest bytes, then compare Git blob hashes with the verified local export before push. Preserve the established repository-root fixture.
4. Hand off the pinned Forgejo commit and access path separately from the checkpoint and store key.

## Acceptance criteria

- [ ] RULE-01-03. Published content matches the allowed fields and contains the sealed export and schema. No private seed, case content or raw report appears.
- [ ] RULE-01-06. The captured source and run/attempt agree with accepted E01-T07 and every stage object identifies the source as a qualified workflow.
- [ ] RULE-01-05. The store verification report is OK and shows the checkpoint. The export in Git preserves exact bytes. A second reviewer can obtain the separately recorded checkpoint and key.

## Verification

Use the [CLI reference](../../../../crates/evidence-cli/README.md) for signatures, exit statuses and receipts. Record the output of these commands using the chosen paths and development keys:

```sh
evidence store init <store> --name vnra-test-pilot --seed <store-seed>
evidence store append <store> <stage-object.json>...
evidence sign <stage-object.json> --seed <capture-seed> --signer <capture-actor> --purpose author
evidence store attest <store> <author-attestations.jsonl>
evidence store checkpoint <store> --seed <store-seed>
evidence store export <store> --out <export-dir>
evidence store verify <export-dir>
```

Compare the staged segment and manifest blob bytes or hashes with those in `<export-dir>`. Record verifier output, export commit and custody handoff in this Result.

## Result

Pending. Ticket verification not run.
