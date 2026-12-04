# E03-T02 · Expose forward and reverse catalogue links

## Summary

**Role** engineer. **Depends on** [E03-T01](E03-T01-bind-skill-locks.md).

## Tasks

Publish evidence references alongside the catalogue entry, then implement lookup from deployment to artifact and from an exact artifact release to captured deployments. Apply access restrictions in both directions.

## Acceptance criteria

Both traversals return the same exact version and digest and cite a covering checkpoint. Access-denied and unknown cases are explicit.

## Verification

Test a deployed package, a newer release of the same package, and a caller without access to one deployment.

## Notes

Use the [contract](../epic-03.contract.yaml) and the [findings synthesis](../findings/SYNTHESIS.md).

## Result

Pending. Ticket verification not run.
