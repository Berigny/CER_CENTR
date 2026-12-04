# Epic 03 · Artifact catalogue evidence

**Status** Draft. Starts after acceptance of [E02-T99](../epic-02-vnra-capture-automation/tickets/E02-T99-finalise.md).

Connect deployed releases to the exact skill releases they consumed. Demonstrate that the capture contract works for a second Daintree workload using its existing release path.

**Exit check** A reviewer can navigate from a Foundry deployment to an exact skill package release and its publication evidence, then back to the captured deployments that consumed it.

**Handoff** Provide evidence links and reproducible joins for VNRA and the second workload, with documented unknowns and scope. Continue with [Epic 04](../epic-04-operational-lifecycle/README.md) after review.

## Planning artifacts

- [Contract](epic-03.contract.yaml)
- [Hence SPL plan](epic-03-artifact-catalogue-evidence.spl)
- [Claim register](claim-register.yaml)
- [Findings synthesis](findings/SYNTHESIS.md)

## Tickets

| Ticket | Role | Depends on |
|---|---|---|
| [E03-T01 · Bind deployments to resolved skills](tickets/E03-T01-bind-skill-locks.md) | engineer | [E02-T99](../epic-02-vnra-capture-automation/tickets/E02-T99-finalise.md) |
| [E03-T02 · Expose forward and reverse catalogue links](tickets/E03-T02-catalogue-links.md) | engineer | [E03-T01](tickets/E03-T01-bind-skill-locks.md) |
| [E03-T03 · Validate the contract with a second workload](tickets/E03-T03-second-workload.md) | engineer | [E03-T02](tickets/E03-T02-catalogue-links.md) |
| [E03-T99 · Finalise and hand off](tickets/E03-T99-finalise.md) | reviewer | [E03-T03](tickets/E03-T03-second-workload.md) |
