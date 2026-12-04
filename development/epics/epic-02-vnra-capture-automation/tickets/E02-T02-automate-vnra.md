# E02-T02 · Attach report-only VNRA capture

## Summary

**Role** engineer. **Depends on** [E02-T01](E02-T01-define-capture-contract.md).

## Tasks

Use the Test workflow attempt metadata and existing artifacts to invoke capture after successful and partial runs. Preserve a durable record of missing artifacts, capture failures and publication state. Use existing deployment credentials and a separate approved evidence publication path.

## Acceptance criteria

VNRA promotion outcome stays controlled by Daintree’s existing gate. Success, failed capture and partial run each produce the expected status and secure references.

## Verification

Exercise a synthetic successful and interrupted workflow and record GitHub run URLs, evidence IDs and retention behaviour.

## Notes

Use the [contract](../epic-02.contract.yaml) and the [findings synthesis](../findings/SYNTHESIS.md).

## Result

Pending. Ticket verification not run.
