# Finding 04 · Candidate, baseline and deployed version have different sources

- **Kind** Fact from code inspection. Actual report bytes remain to be checked.
- **Confidence** High for the inspected code at `bf5b80036044bff61fad4f14cd7b26b281c56b8c`.
- **Bears on** E01-T07, E01-T01, RULE-01-02 and CLAIM-01-01.

## What was checked

- [Test wrapper at the inspected revision](https://github.com/CleanEnergyRegulator/daintree/blob/bf5b80036044bff61fad4f14cd7b26b281c56b8c/.github/workflows/foundry-promote-vnra-hosted-agent-to-test.yml) and [reusable promotion workflow](https://github.com/CleanEnergyRegulator/daintree/blob/bf5b80036044bff61fad4f14cd7b26b281c56b8c/.github/workflows/_vnra-promote-hosted-agent.yml#L113).
- [Managed evaluation report producer](https://github.com/CleanEnergyRegulator/daintree/blob/bf5b80036044bff61fad4f14cd7b26b281c56b8c/agents/hosted/VNRA-Applications-Assessment/scripts/run_managed_foundry_evaluation.py#L636) and [comparison predicate](https://github.com/CleanEnergyRegulator/daintree/blob/bf5b80036044bff61fad4f14cd7b26b281c56b8c/agents/hosted/VNRA-Applications-Assessment/scripts/compare_managed_evaluations.py#L35).
- [Target ACR digest resolution](https://github.com/CleanEnergyRegulator/daintree/blob/bf5b80036044bff61fad4f14cd7b26b281c56b8c/scripts/deploy_hosted_agent.py#L1321) and [Foundry polling and mixed-source deployment result](https://github.com/CleanEnergyRegulator/daintree/blob/bf5b80036044bff61fad4f14cd7b26b281c56b8c/scripts/deploy_hosted_agent.py#L1387).

## What was found

| Source | Field and meaning |
|---|---|
| Test dispatch | `source_commit_sha` identifies the source build revision. `source_image_digest` is the expected candidate digest. The GitHub run's head SHA identifies the workflow revision. Capture them separately. |
| `vnra-foundry-source-evaluation-prot-dev` | `foundry-source-chat-evaluation.json` and `foundry-source-full-assessment-evaluation.json`. The runner checks `agent_image` against the expected digest and targets the exact source agent version. Each successful report provides `schema_version`, `evaluation_kind`, `agent_version`, `agent_image`, `source_commit_sha`, `dataset_sha256`, the Foundry evaluation and run IDs, `available` and `passed`. |
| `vnra-foundry-target-evaluation-prot-test` | `foundry-target-chat-evaluation.json` and `foundry-target-full-assessment-evaluation.json`. Both describe the active Test baseline. A missing baseline can report `available: false` and `passed: true`. The comparison runner separately requires `available: true` and `passed: true` on the candidate. |
| `vnra-foundry-evaluation-comparison-prot-test` | `foundry-chat-promotion-comparison.json` and `foundry-full-assessment-promotion-comparison.json`. These report the workflow's two comparison outcomes. They link to the decision context and do not substitute for candidate reports. |
| `vnra-promotion-deployment-prot-test` | `target-hosted-agent-deployment.json` reports `agent_name`, `agent_version` and `agent_status` after polling Foundry. Its `image_digest` comes from resolving the target ACR image. The report also includes configuration and identity fields outside the pilot projection. |
| Exact Foundry version read | The deployer polls with `client.agents.get_version(agent_name, version)` and [sets `definition.image` and `metadata.imageDigest` at creation](https://github.com/CleanEnergyRegulator/daintree/blob/bf5b80036044bff61fad4f14cd7b26b281c56b8c/scripts/deploy_hosted_agent.py#L923). Read the digest in the exact version's `definition.image` to check the image configured in Foundry. Store the metadata digest as corroboration if observable. Metadata alone leaves the definition digest unknown. If the digests disagree, record a conflict. |

Both evaluation jobs use environment-specific SharePoint folder bindings and secret-provided golden data. Checked-in JSONL and its hash identify dataset definitions. The runtime inputs and reports need their own classification review before capture. The workflow does not expose an approved effective configuration fingerprint or an identity-bound approval in the inspected report schema.

## Consequences

The contract treats the candidate reports, Test baseline, ACR deployment result and Foundry version read as distinct inputs. Project only their allowed metadata and source references. Hash the original report bytes and the separately retained allowlisted version observation file. A digest match against deployment JSON supports the ACR-side claim. The exact Foundry version's configured digest is required for the end-to-end pilot claim.
