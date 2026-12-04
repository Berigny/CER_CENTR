# Epic 01 · Daintree agent lifecycle

**Status** Draft. Pilot fixture verified. Actual workflow capture and Hence validation pending.

An operator can start with a Foundry agent version and trace registration, build inputs, evaluation, promotion, deployment, drift, rollback and retirement. Daintree supplies source records and owns its lifecycle controls. EvidenceLab links and seals the records. Forgejo holds the pilot exports for independent verification.

The first milestone is one VNRA test promotion with synthetic inputs and a manual adapter. Subsequent tickets cover automated capture, catalogue linkage, operational lifecycle coverage, promotion control and shared rollout.

## Planning artifacts

- [Contract](epic-01.contract.yaml)
- [Hence SPL plan](epic-01-daintree-agent-lifecycle.spl)
- [Claim register](claim-register.yaml)
- [Findings synthesis](findings/SYNTHESIS.md)

## Tickets

- [E01-T01 · Capture one VNRA test promotion](tickets/E01-T01-capture-vnra.md)
- [E01-T02 · Automate VNRA capture in report-only mode](tickets/E01-T02-automate-capture.md)
- [E01-T03 · Link catalogue releases and validate a second workload](tickets/E01-T03-link-catalogue.md)
- [E01-T04 · Capture drift, rollback and retirement](tickets/E01-T04-observe-lifecycle.md)
- [E01-T05 · Introduce one protected promotion control](tickets/E01-T05-gate-promotion.md)
- [E01-T06 · Package shared capture and lifecycle views](tickets/E01-T06-platform-rollout.md)
- [E01-T99 · Finalise and verify the deployed footprint](tickets/E01-T99-finalise.md)
