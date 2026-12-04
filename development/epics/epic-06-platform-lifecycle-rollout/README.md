# Epic 06 · Shared platform lifecycle capability

**Status** Draft. Starts after acceptance of [E05-T99](../epic-05-protected-promotion-control/tickets/E05-T99-finalise.md).

Package reusable capture components, provide a lifecycle view and onboard a second team. Qualify read-only chat when the verified-read prerequisites are available.

**Exit check** A second team onboards through the shared workflow. A reviewer traces a deployment from the lifecycle view and sealed export with no access to the original runner or chat.

**Handoff** Provide the versioned platform components, onboarding and review evidence, ongoing ownership and any linked follow-ups, including chat if deferred.

## Planning artifacts

- [Contract](epic-06.contract.yaml)
- [Hence SPL plan](epic-06-platform-lifecycle-rollout.spl)
- [Claim register](claim-register.yaml)
- [Findings synthesis](findings/SYNTHESIS.md)

## Tickets

| Ticket | Role | Depends on |
|---|---|---|
| [E06-T01 · Package the reusable capture workflow](tickets/E06-T01-package-reusable-capture.md) | engineer | [E05-T99](../epic-05-protected-promotion-control/tickets/E05-T99-finalise.md) |
| [E06-T02 · Build the read-only lifecycle view](tickets/E06-T02-build-lifecycle-view.md) | engineer | [E06-T01](tickets/E06-T01-package-reusable-capture.md) |
| [E06-T03 · Onboard a second team and run a review drill](tickets/E06-T03-onboard-second-team.md) | engineer | [E06-T02](tickets/E06-T02-build-lifecycle-view.md) |
| [E06-T04 · Qualify read-only lifecycle chat](tickets/E06-T04-qualify-verified-chat.md) | reviewer | [E06-T03](tickets/E06-T03-onboard-second-team.md) |
| [E06-T99 · Finalise and hand off](tickets/E06-T99-finalise.md) | reviewer | [E06-T04](tickets/E06-T04-qualify-verified-chat.md) |
