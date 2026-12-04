# Epic 04 · Operational lifecycle evidence

**Status** Draft. Starts after acceptance of [E03-T99](../epic-03-artifact-catalogue-evidence/tickets/E03-T99-finalise.md).

Capture operational observations beyond deployment. Track configuration drift, rollback, retirement and revocation, and give operators a read-only lookup.

**Exit check** A test rollback identifies the release restored, what Foundry observed and which passing evaluation still applies.

**Handoff** Provide the rollback and drift evidence, operator lookup and observation limitations needed to reason about release state at the promotion boundary. Continue with [Epic 05](../epic-05-protected-promotion-control/README.md) after review.

## Planning artifacts

- [Contract](epic-04.contract.yaml)
- [Hence SPL plan](epic-04-operational-lifecycle.spl)
- [Claim register](claim-register.yaml)
- [Findings synthesis](findings/SYNTHESIS.md)

## Tickets

| Ticket | Role | Depends on |
|---|---|---|
| [E04-T01 · Capture configuration and runtime observations](tickets/E04-T01-observe-runtime.md) | engineer | [E03-T99](../epic-03-artifact-catalogue-evidence/tickets/E03-T99-finalise.md) |
| [E04-T02 · Capture rollback and retirement transitions](tickets/E04-T02-record-operational-transitions.md) | engineer | [E04-T01](tickets/E04-T01-observe-runtime.md) |
| [E04-T03 · Demonstrate and report a test rollback](tickets/E04-T03-review-test-rollback.md) | engineer | [E04-T02](tickets/E04-T02-record-operational-transitions.md) |
| [E04-T99 · Finalise and hand off](tickets/E04-T99-finalise.md) | reviewer | [E04-T03](tickets/E04-T03-review-test-rollback.md) |
