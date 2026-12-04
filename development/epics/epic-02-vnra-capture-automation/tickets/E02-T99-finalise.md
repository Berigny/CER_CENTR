# E02-T99 · Finalise and hand off

## Summary

**Role** reviewer. **Depends on** [E02-T03](E02-T03-test-replay-and-lineage.md).

## Tasks

Review all ticket results against the contract and claim register. Independently exercise the epic exit check, confirm applicable dependencies and record outstanding items with owners and follow-up tickets. Provide the approved event contract, replay and retention results, and the release/deployment identifiers used for catalogue joins.

## Acceptance criteria

Replay produces no duplicate events, a partial run remains visibly incomplete, and a sealed digest mismatch verifies cryptographically while failing lineage. The reviewer records the evidence supporting the contract and the disposition of each claim. The handoff is reproducible from pinned revisions and retained evidence.

## Verification

Record reviewer, date, machines, tool versions, checked revisions, check outcomes, and links to evidence and open follow-ups. Record unrun checks explicitly.

## Notes

Use the [contract](../epic-02.contract.yaml) and the [findings synthesis](../findings/SYNTHESIS.md). The reviewer records the disposition of [CLAIM-02-01](../claim-register.yaml) before asserting the closure facts described in the SPL plan. After the next epic’s reviewer accepts this handoff, record `epic-02-handoff-accepted` in that epic’s SPL with a reference to this Result.

## Result

Pending. Ticket verification not run.
