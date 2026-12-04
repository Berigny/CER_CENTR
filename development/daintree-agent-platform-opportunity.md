# EvidenceLab for the Daintree agent platform

4 December 2026

## The opportunity

An operator should be able to start with a Foundry agent version and answer **which release was evaluated, what was authorised for this environment, and what actually deployed**. These facts currently come from different places. The image digest is established in ACR, evaluation and promotion results sit in GitHub Actions, Foundry reports the environment-specific agent version, and the skills catalogue records reusable package releases. EvidenceLab can link the facts so a reviewer can reconstruct the release from a verifiable export after the run. [Daintree agent architecture](https://github.com/CleanEnergyRegulator/daintree/blob/bf5b80036044bff61fad4f14cd7b26b281c56b8c/docs/agents-architecture.md) · [Daintree skills registry](https://github.com/CleanEnergyRegulator/daintree/blob/bf5b80036044bff61fad4f14cd7b26b281c56b8c/skills/README.md)

**Why it matters.** When an evaluation regresses, a deployment drifts, or a rollback restores an earlier version, operators need the release and evidence that apply to the observed environment. An image digest identifies a container. The release also needs the configuration, prompts, model or tool bindings and skill locks that affect its behaviour, where those can be observed or recorded. Explicit evidence links make it possible to see which claims hold and which are still unknown. [Lifecycle programme](epics/README.md)

**Why now.** Daintree’s VNRA promotion workflow already checks an immutable candidate image, evaluates the Dev candidate, compares it with the Test baseline, and produces a deployment record. The four evidence artifact groups have 30-day retention. On 4 December, the 26 visible historical Test promotions had zero visible Actions artifact entries. The latest used the earlier tag-based workflow, which lacked today’s evaluation and deployment uploads. That makes an upcoming run a good point to start capturing the stronger source records while they are available. [Workflow source](https://github.com/CleanEnergyRegulator/daintree/blob/bf5b80036044bff61fad4f14cd7b26b281c56b8c/.github/workflows/_vnra-promote-hosted-agent.yml) · [Run inventory](epics/epic-01-daintree-agent-lifecycle/findings/03-test-run-inventory.md)

## What EvidenceLab adds

| Capability | Value to the platform |
|---|---|
| **Release lineage** | Link a stable agent identity, immutable release and environment deployment to the source commit, image, candidate evaluation, promotion record and observed Foundry version. Operators can trace a deployment or rollback to its basis. |
| **Artifact catalogue linkage** | Bind the deployment to the exact skill versions and digests it consumed. Reviewers can traverse from a deployment to a published package and from a package to the captured deployments that used it. |
| **Portable verification** | Hash the source artifacts, record permitted projections as content-addressed objects, sign a checkpoint and export the log. A reviewer can verify the export from Forgejo with separately trusted checkpoint material and inspect the source references where authorised. |
| **Lifecycle controls** | Start with report-only lineage checks and explicit incomplete evidence. A later protected promotion rule can require a passing evaluation bound to the release, with recorded policy, exceptions and outcomes. |

Daintree owns build, evaluation, deployment and environment protections. Its skills registry supplies release and lock records. EvidenceLab adds evidence capture, lineage and offline integrity verification. A private Forgejo repository holds sealed exports, and approved source systems retain the raw reports. A deployment can qualify Forgejo as an independent replica when custody and administration meet the EvidenceLab trust design. [Evidence objects](../spec/evidence-0.md) · [Store and exports](../spec/store-0.md) · [Trust and replication roadmap](../docs/roadmap.md#m5-real-data-gate-trust-time-replication-privacy-operations)

## Evidence so far

- A hand-authored synthetic VNRA export was published to private local Forgejo, cloned afresh, and verified in the browser against its independently recorded checkpoint. [Forgejo round trip](epics/epic-01-daintree-agent-lifecycle/findings/02-pilot-verification.md)
- E01-T01 used synthetic reports shaped like Daintree’s outputs. The offline adapter produced five linked stage objects. The CLI and browser WebAssembly verifier accepted the signed 14-entry export and detected a changed segment. Tests distinguished missing reports, failed evaluations and conflicting digests. [Adapter test result](epics/epic-01-daintree-agent-lifecycle/tickets/E01-T01-capture-vnra.md#result)
- The 1 December Dev run supplied a checksum-verified source commit and ACR image digest. The actual workflow-derived export is the remaining pilot proof. The Dev artifact establishes build provenance for that run. E01-T07 checks the active Dev version, actual evaluation inputs and the Test run evidence. [Dev candidate provenance](epics/epic-01-daintree-agent-lifecycle/findings/06-dev-candidate-provenance.md) · [Qualification ticket](epics/epic-01-daintree-agent-lifecycle/tickets/E01-T07-qualify-vnra-run.md)

## Demonstrate the value in one Test promotion

Use Daintree’s existing Dev-to-Test workflow with runtime inputs the workload and data owners confirm are synthetic. The operator checks that the active Dev candidate carries the proposed digest, then retains both candidate evaluations, both baseline evaluations, both comparisons and the deployment report from the same run and attempt. Read the **exact deployed Test Foundry version** separately. The deployment report’s image digest is resolved in ACR, so the version’s configured image is a distinct observation. [Dispatch and retention checklist](epics/epic-01-daintree-agent-lifecycle/tickets/E01-T07-qualify-vnra-run.md#operator-checklist-for-a-new-test-run) · [Source field bindings](epics/epic-01-daintree-agent-lifecycle/findings/04-source-field-bindings.md)

Run the adapter on the accepted evidence, seal a checkpoint, and publish the qualified export in private Forgejo. Hand the commit and separately held checkpoint to a reviewer who was outside capture and publication. The reviewer clones the export, verifies it offline, and traces the matching digest from each passing candidate suite to ACR and the exact Foundry version. Record the time and steps needed to answer the question from the original tools and from the export. The review should identify the run and version, reproduce the lineage result, and report any missing configuration or approval evidence. [Publication ticket](epics/epic-01-daintree-agent-lifecycle/tickets/E01-T08-publish-pilot-export.md) · [Independent review ticket](epics/epic-01-daintree-agent-lifecycle/tickets/E01-T99-finalise.md)

Show a disposable modified export failing integrity verification. Also show the adapter flagging a conflicting digest. With report-only automation, add a signed mismatch fixture whose bytes verify and whose release lineage fails. These checks distinguish evidence integrity from agreement between the source records. [Pilot contract](epics/epic-01-daintree-agent-lifecycle/epic-01.contract.yaml) · [Replay and lineage ticket](epics/epic-02-vnra-capture-automation/tickets/E02-T03-test-replay-and-lineage.md)

## Delivery plan

| Step | Dependency | Evidence of value |
|---|---|---|
| [01 · Qualify, capture and verify VNRA](epics/epic-01-daintree-agent-lifecycle/README.md) | Confirmed synthetic inputs, eligible Test run, report custody and an independent reviewer | Fresh Forgejo clone verifies. Evaluated and deployed digests trace to one run and attempt. |
| [02 · Automate capture in report-only mode](epics/epic-02-vnra-capture-automation/README.md) | Pilot field map, permitted retained artifacts and approved capture path | Retries introduce no duplicates, incomplete runs stay visible, and a validly sealed digest mismatch fails lineage. |
| [03 · Link the artifact catalogue](epics/epic-03-artifact-catalogue-evidence/README.md) | Exact consumed locks and release manifests from VNRA and a second workload | A reviewer can trace deployments to specific published skills and back. |
| [04 · Add operational evidence](epics/epic-04-operational-lifecycle/README.md) | Available Foundry read fields and an agreed Test rollback | A reviewer reconstructs the restored release, observed state and applicable evaluation. |
| [05 · Enforce one protected promotion rule](epics/epic-05-protected-promotion-control/README.md) | Recorded policy, exception authority, outage response and applicable real-use trust prerequisites | Pass, mismatch, evidence unavailable and authorised exception each produce a reproducible decision. |
| [06 · Make it reusable across Daintree](epics/epic-06-platform-lifecycle-rollout/README.md) | Shared workflow ownership and a second onboarding team | An operator traces a deployment through the lifecycle view. A reviewer verifies the export independently. Read-only chat can follow verified reads and citation checks. |

## Risks and uncertainties

| Risk or open question | How to resolve it |
|---|---|
| **Runtime input classification** | The committed fixture does not identify the actual inputs from Dev and Test. Have the workload and data owners confirm the folder contents and golden contracts used by the selected run. Retain approved metadata and original-byte hashes. |
| **Observed image and configuration** | A tag-only Foundry definition leaves the configured digest unconfirmed, even with matching ACR evidence. Record the limitation and resolve version binding before claiming a match. Determine which configuration fields and locks can be observed for each release. |
| **Artifact expiry and capture gaps** | Agree where audit-critical reports live beyond GitHub retention, who can retrieve them and how a failed or partial capture is visible. Exercise replay and retrieval before depending on automation. |
| **Trust and custody** | Bind signing keys to accountable identities and agree trusted time, checkpoint distribution and independent custody before using evidence for real decisions. Test recovery from the replica. |
| **Platform variation and outages** | A second workload may expose different release identifiers and configuration. Test it before sharing components. Agree how protected promotion responds to unavailable evidence and how a time-limited exception is recorded. |

The immediate decision is to nominate the VNRA Test operator, confirm the synthetic inputs and designate who retains and independently reviews the evidence. The Test run gives Daintree a release-level proof point before investing in shared capture or a promotion rule. [E01-T07](epics/epic-01-daintree-agent-lifecycle/tickets/E01-T07-qualify-vnra-run.md)

## Local Forgejo pilot

From an EvidenceLab checkout, run `docker compose -f tools/forgejo/compose.yaml up -d` or `make forgejo` to start a localhost instance with persistent storage. The quick start covers creating an admin account and publishing, cloning and verifying a checked-in synthetic export. [Forgejo quick start](../tools/forgejo/README.md)
