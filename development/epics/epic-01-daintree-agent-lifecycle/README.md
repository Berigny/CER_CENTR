# Epic 01 · VNRA promotion evidence pilot

**Status** Offline adapter implemented and verified against synthetic reports. The Daintree workflow run remains pending qualification.

Build the offline Daintree adapter against synthetic reports and verify a local export. Capture one Daintree Dev-to-Test promotion after run qualification, using EvidenceLab’s existing CLI and verifier and the private Forgejo pilot repository.

**Working question** Does the digest on the exact deployed Foundry version match the image that passed both source evaluations?

**Exit check** A second reviewer verifies a fresh Forgejo clone against independently held checkpoint material and independently traces both candidate evaluations through the ACR deployment report to the exact Foundry version read.

**Scope** One run and attempt, one local adapter, one sealed export and an independent review. Automation, reusable event identity, retention operations and deployment controls belong to later epics.

**Handoff** Provide the approved field map, synthetic fixture cases, artifact references, EvidenceLab and Daintree revisions, review results and export commit to [Epic 02](../epic-02-vnra-capture-automation/README.md).

## Planning artifacts

- [Contract](epic-01.contract.yaml)
- [Hence SPL plan](epic-01-daintree-agent-lifecycle.spl)
- [Claim register](claim-register.yaml)
- [Findings synthesis](findings/SYNTHESIS.md)
- [Run inventory](findings/03-test-run-inventory.md)
- [Source field bindings](findings/04-source-field-bindings.md)

## Tickets

| Ticket | Role | Entry |
|---|---|---|
| [E01-T01 · Build the offline adapter with synthetic fixtures](tickets/E01-T01-capture-vnra.md) | engineer | Adapter and labelled fixture export verified locally |
| [E01-T07 · Qualify one VNRA Test run](tickets/E01-T07-qualify-vnra-run.md) | reviewer | Historical inventory complete. Requires a retained eligible set or outputs from an owner-operated Test run. |
| [E01-T08 · Capture and publish the qualified workflow run](tickets/E01-T08-publish-pilot-export.md) | engineer | Verified adapter, accepted qualification and recorded capture and publication approval |
| [E01-T99 · Independently verify and hand off](tickets/E01-T99-finalise.md) | reviewer | Published export and separately retained trust material |

E01-T07 and E01-T08 use new numbers to preserve the published ticket IDs. The original E01-T02 through E01-T06 paths point to their successor epics in the [programme index](../README.md).
