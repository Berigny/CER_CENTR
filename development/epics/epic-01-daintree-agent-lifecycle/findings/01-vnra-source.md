# VNRA source artifacts

The Daintree reusable workflow at `.github/workflows/_vnra-promote-hosted-agent.yml` verifies the source commit and immutable image digest, uploads managed and target evaluation evidence, and uploads `target-hosted-agent-deployment.json` with Foundry agent name, version, status and image digest. Those are sources for the first adapter.

The live run, evaluation artifact schema, approval event visibility and effective configuration fields remain to be checked in [E01-T01](../tickets/E01-T01-capture-vnra.md).
