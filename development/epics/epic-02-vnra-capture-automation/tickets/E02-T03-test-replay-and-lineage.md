# E02-T03 · Exercise replay, retention and lineage

## Summary

**Role** engineer. **Depends on** [E02-T02](E02-T02-automate-vnra.md).

## Tasks

Replay an attempt after interrupted writing and after interrupted publication. Submit a new attempt and a conflicting event. Seal fixtures for matching and mismatched candidate/deployment digests and fetch one retained source artifact.

## Acceptance criteria

Exact replay creates zero additional lifecycle events. Partial data stays incomplete. The mismatch seal passes store verification and fails lineage, and the retained artifact can be fetched and checked by digest.

## Verification

Record counts before and after replay, the partial status, both verifier outcomes, both lineage outcomes and proof of artifact retrieval.

## Notes

Use the [contract](../epic-02.contract.yaml) and the [findings synthesis](../findings/SYNTHESIS.md).

## Result

Pending. Ticket verification not run.
