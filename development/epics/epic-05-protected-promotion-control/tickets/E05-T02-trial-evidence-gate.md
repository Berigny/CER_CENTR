# E05-T02 · Implement and exercise the promotion verdict

## Summary

**Role** engineer. **Depends on** [E05-T01](E05-T01-agree-policy-and-trust.md).

## Tasks

Implement a deterministic verdict with source candidate release, policy and evaluation references. Run it report-only over test promotions and record mismatches, stale checkpoints, outages, invalid signatures and expired exceptions.

## Acceptance criteria

A reviewer can recompute each synthetic verdict from the recorded inputs. Tampering, evidence outage, normal mismatch and valid exception each have their own reason.

## Verification

Run the case matrix with expected decisions and pin policy revisions and verified evidence IDs.

## Notes

Use the [contract](../epic-05.contract.yaml) and the [findings synthesis](../findings/SYNTHESIS.md).

## Result

Pending. Ticket verification not run.
