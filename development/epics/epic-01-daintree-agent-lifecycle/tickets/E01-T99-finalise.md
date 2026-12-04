# E01-T99 · Independently verify the export and hand off

**Role** reviewer independent of capture and publication. **Target** a fresh Forgejo clone and the pinned EvidenceLab verifier. **Depends on** [E01-T08](E01-T08-publish-pilot-export.md).

## Tasks

1. Clone the private repository afresh and check out the pinned export commit. Obtain the separately recorded checkpoint and store public key from their custodian.
2. Verify the selected run directory in the browser and compare the covering checkpoint and key with the independent record. The browser reports the checkpoint. Check the key from the verified genesis record.
3. Recompute lineage from the sealed objects. Check the two available, passing candidate reports, expected digest, ACR deployment digest and exact-version Foundry digest. Confirm the baseline was identified separately and candidate and deployment source bindings agree with the reviewed artifact inventory.
4. Check each RULE-01 condition and review the claims. Resolve discrepancies before acceptance, linking any follow-up tickets with owners. Package the artifact inventory, field and fixture map, revisions, Forgejo commit, checkpoint, verified result, lineage result and retention notes for Epic 02.

## Acceptance criteria

- [ ] A fresh clone verifies with no findings and matches the independently recorded checkpoint and public key. An altered disposable segment fails integrity verification.
- [ ] A reviewer reproduces the matching digest chain from the verified export. The exact Foundry version observation and each required artifact reference can be traced to the inventory.
- [ ] RULE-01-01 through RULE-01-06 have check results. Confirm the exported source is the accepted workflow and record claim dispositions, dates, full checked heads, machine, tool versions and any follow-ups.

## Verification

```sh
git clone <approved-forgejo-repo> <fresh-checkout>
git -C <fresh-checkout> checkout --detach <pinned-export-commit>
evidence store verify <fresh-checkout>/runs/<run-id>/attempt-<attempt>/export
hence plan validate epic-01-daintree-agent-lifecycle.spl
hence query why-not epic-01-closure-ready epic-01-daintree-agent-lifecycle.spl
```

Use the [browser verifier](../../../../tools/verify-page/README.md) with that same export folder. Record the independent integrity, lineage and policy checks in this Result. Complete the reviewer task and assert closure facts only after the results support them, then recheck the closure query. Link the accepted result from Epic 02 before asserting `epic-01-handoff-accepted` there.

## Result

Pending. Ticket verification not run.
