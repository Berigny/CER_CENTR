# Finding 05 · The Test workflow is active and needs confirmed runtime inputs

- **Kind** Fact from authenticated GitHub metadata and source inspection.
- **Bears on** E01-T07, RULE-01-01, RULE-01-02 and CLAIM-01-03.

## What was checked

On 4 December 2026 Sydney time, the GitHub workflow endpoint returned `active` for **Promote VNRA Hosted Agent to Test**. The repository default branch is `main` at `bf5b80036044bff61fad4f14cd7b26b281c56b8c`, matching the inspected checkout. The run list still had 26 entries and the latest remained run `32007738656`. The local Azure CLI reported that an account sign-in was required. A live Foundry candidate and runtime input classification remain to be established.

## What was found

- The [Test wrapper](https://github.com/CleanEnergyRegulator/daintree/blob/bf5b80036044bff61fad4f14cd7b26b281c56b8c/.github/workflows/foundry-promote-vnra-hosted-agent-to-test.yml) takes the source build commit and immutable Dev ACR digest, evaluates the Dev candidate and the Test baseline, then promotes to `prot-test` / `nrm-test`. The workflow can update Test deployment and infrastructure resources and apply role assignments.
- The [VNRA deployment runbook](https://github.com/CleanEnergyRegulator/daintree/blob/bf5b80036044bff61fad4f14cd7b26b281c56b8c/agents/hosted/VNRA-Applications-Assessment/hosted-deployment-runbook.md#L188) describes separate environment folder variables and runtime-provided private golden contracts. It states that the evaluator builds ground truth at run time and gives no committed-fixture fallback when exercising private SharePoint folders. The workload and data owners must identify the exact synthetic inputs for both evaluation contexts before dispatch.
- The [source evaluator](https://github.com/CleanEnergyRegulator/daintree/blob/bf5b80036044bff61fad4f14cd7b26b281c56b8c/agents/hosted/VNRA-Applications-Assessment/scripts/run_managed_foundry_evaluation.py#L124) checks the digest suffix of the active Dev version's `definition.image`. Confirm that it agrees with the Dev ACR manifest for the candidate commit before scheduling the run.
- The [deployer passes an ACR tag reference into the version definition](https://github.com/CleanEnergyRegulator/daintree/blob/bf5b80036044bff61fad4f14cd7b26b281c56b8c/scripts/deploy_hosted_agent.py#L1300) and records the resolved digest separately in metadata and the deployment report. Confirm what Foundry returns from the exact-version read. If the returned definition contains a tag alone, retain the observation and report the independent definition digest as unknown. The ACR result and deployer-written metadata remain separate sources.

## Consequence

The operator can use the active Test workflow after the two runtime contexts, the candidate commit and digest, and the release window are confirmed. Collect the required artifact groups under the existing access controls and record the exact deployed Test version immediately after the run. See the [operator checklist](../tickets/E01-T07-qualify-vnra-run.md#operator-checklist-for-a-new-test-run).
