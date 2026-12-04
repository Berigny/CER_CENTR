# VNRA source artifacts

Daintree’s `.github/workflows/foundry-promote-vnra-hosted-agent-to-test.yml` dispatches Dev to `prot-test` by immutable source commit and image digest. The reusable `_vnra-promote-hosted-agent.yml` checks that digest in the source evaluation, evaluates the active target baseline separately, and uploads `target-hosted-agent-deployment.json` with the deployed agent name, version, status and digest. Inspect the selected run for artifact payloads and missing fields before mapping them.

EvidenceLab references: [roadmap](../../../../docs/roadmap.md) and [store/0](../../../../spec/store-0.md).
