# E01-T02 · Automate VNRA capture in report-only mode

## Summary

Depends on [E01-T01](E01-T01-capture-vnra.md).

## Tasks

Define versioned source mappings, stable event keys and retry semantics. Capture incomplete runs and retain referenced audit artifacts according to the agreed retention policy.

## Acceptance criteria

Replay safely after partial failure. A sealed digest mismatch passes integrity verification and fails the lineage check.

## Verification

Record inputs and source revisions, check RULE-01-01, RULE-01-02, RULE-01-03 against the [contract](../epic-01.contract.yaml), and link the observed results or check output.

## Notes

See the [findings synthesis](../findings/SYNTHESIS.md) for source evidence and open decisions.

## Result

Pending. Hence validation not run.
