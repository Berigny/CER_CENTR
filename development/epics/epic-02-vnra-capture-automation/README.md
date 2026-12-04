# Epic 02 · VNRA capture contract and automation

**Status** Draft. Starts after acceptance of [E01-T99](../epic-01-daintree-agent-lifecycle/tickets/E01-T99-finalise.md).

Turn the manual pilot into a versioned, report-only capture path for VNRA. Define event identity and replay behaviour before attaching capture to the workflow.

**Exit check** Replay produces no duplicate events, a partial run remains visibly incomplete, and a sealed digest mismatch verifies cryptographically while failing lineage.

**Handoff** Provide the approved event contract, replay and retention results, and the release/deployment identifiers used for catalogue joins. Continue with [Epic 03](../epic-03-artifact-catalogue-evidence/README.md) after review.

## Planning artifacts

- [Contract](epic-02.contract.yaml)
- [Hence SPL plan](epic-02-vnra-capture-automation.spl)
- [Claim register](claim-register.yaml)
- [Findings synthesis](findings/SYNTHESIS.md)

## Tickets

| Ticket | Role | Depends on |
|---|---|---|
| [E02-T01 · Define versioned event and retention contract](tickets/E02-T01-define-capture-contract.md) | engineer | [E01-T99](../epic-01-daintree-agent-lifecycle/tickets/E01-T99-finalise.md) |
| [E02-T02 · Attach report-only VNRA capture](tickets/E02-T02-automate-vnra.md) | engineer | [E02-T01](tickets/E02-T01-define-capture-contract.md) |
| [E02-T03 · Exercise replay, retention and lineage](tickets/E02-T03-test-replay-and-lineage.md) | engineer | [E02-T02](tickets/E02-T02-automate-vnra.md) |
| [E02-T99 · Finalise and hand off](tickets/E02-T99-finalise.md) | reviewer | [E02-T03](tickets/E02-T03-test-replay-and-lineage.md) |
