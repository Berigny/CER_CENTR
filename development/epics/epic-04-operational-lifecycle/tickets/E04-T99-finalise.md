# E04-T99 · Finalise and hand off

## Summary

**Role** reviewer. **Depends on** [E04-T03](E04-T03-review-test-rollback.md).

## Tasks

Review all ticket results against the contract and claim register. Independently exercise the epic exit check, confirm applicable dependencies and record outstanding items with owners and follow-up tickets. Provide the rollback and drift evidence, operator lookup and observation limitations needed to reason about release state at the promotion boundary.

## Acceptance criteria

A test rollback identifies the release restored, what Foundry observed and which passing evaluation still applies. The reviewer records the evidence supporting the contract and the disposition of each claim. The handoff is reproducible from pinned revisions and retained evidence.

## Verification

Record reviewer, date, machines, tool versions, checked revisions, check outcomes, and links to evidence and open follow-ups. Record unrun checks explicitly.

## Notes

Use the [contract](../epic-04.contract.yaml) and the [findings synthesis](../findings/SYNTHESIS.md). The reviewer records the disposition of [CLAIM-04-01](../claim-register.yaml) before asserting the closure facts described in the SPL plan. After the next epic’s reviewer accepts this handoff, record `epic-04-handoff-accepted` in that epic’s SPL with a reference to this Result.

## Result

Pending. Ticket verification not run.
