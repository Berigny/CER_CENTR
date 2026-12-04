# E03-T01 · Bind deployments to resolved skills

## Summary

**Role** engineer. **Depends on** [E02-T99](../../epic-02-vnra-capture-automation/tickets/E02-T99-finalise.md).

## Tasks

Inspect VNRA build/deployment records and locate exact versioned locks and skill manifests. Capture the lock and package identities where observed. Record publication evidence as a separate assertion tied to the release.

## Acceptance criteria

A deployment shows source-backed exact lock and package digest references, or explicit unknowns. A changed current collection does not alter the historical link.

## Verification

Compare recorded digests to the original release and lock bytes, and exercise a fixture with a missing lock.

## Notes

Use the [contract](../epic-03.contract.yaml) and the [findings synthesis](../findings/SYNTHESIS.md).

## Result

Pending. Ticket verification not run.
