# Epic 05 · Protected promotion control

**Status** Draft. Starts after acceptance of [E04-T99](../epic-04-operational-lifecycle/tickets/E04-T99-finalise.md).

Introduce one deterministic Daintree control for exact-release evaluation matches in an agreed protected environment. Exercise the control with synthetic inputs before relying on it for real decisions.

**Exit check** Pass, mismatch, unavailable evidence and authorised exception behave as agreed. A reviewer reconstructs each decision from the policy version and evidence.

**Handoff** Provide the effective policy, verified case matrix, configuration and operational response for onboarding other workloads. Continue with [Epic 06](../epic-06-platform-lifecycle-rollout/README.md) after review.

## Planning artifacts

- [Contract](epic-05.contract.yaml)
- [Hence SPL plan](epic-05-protected-promotion-control.spl)
- [Claim register](claim-register.yaml)
- [Findings synthesis](findings/SYNTHESIS.md)

## Tickets

| Ticket | Role | Depends on |
|---|---|---|
| [E05-T01 · Agree policy and verify trust prerequisites](tickets/E05-T01-agree-policy-and-trust.md) | engineer | [E04-T99](../epic-04-operational-lifecycle/tickets/E04-T99-finalise.md) |
| [E05-T02 · Implement and exercise the promotion verdict](tickets/E05-T02-trial-evidence-gate.md) | engineer | [E05-T01](tickets/E05-T01-agree-policy-and-trust.md) |
| [E05-T03 · Enable one protected environment control](tickets/E05-T03-enable-protected-control.md) | engineer | [E05-T02](tickets/E05-T02-trial-evidence-gate.md) |
| [E05-T99 · Finalise and hand off](tickets/E05-T99-finalise.md) | reviewer | [E05-T03](tickets/E05-T03-enable-protected-control.md) |
