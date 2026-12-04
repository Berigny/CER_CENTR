# E01-T07 · Qualify one VNRA Test run

**Role** reviewer. **Target** EvidenceLab planning records and read-only GitHub Actions and Foundry sources. **Depends on** the existing pilot fixture.

## Summary

Qualify one artifact set for capture and publication in E01-T08. The historical Actions inventory is complete. It returned zero visible artifacts across 26 runs. Fixture-only adapter development can proceed in E01-T01.

## Tasks

1. Ask the VNRA workload and environment owner for a retained eligible run and attempt with the required reports. If none exists, record the need for a later owner-operated Test promotion with designated synthetic inputs. The qualification task reads existing outputs.
2. Record the GitHub run URL, run/attempt, workflow head, input build commit, expected immutable digest and exact deployed agent version. Pin both repository revisions and the evaluation report schema. Inventory every required report with artifact ID, member path, expiry or retention location and SHA-256 of the unmodified bytes.
3. Confirm synthetic classification of runtime folder contents and golden inputs with their owner. Record allowed fields, where raw reports stay, who can fetch them, and whether any optional field remains unknown. Keep secret values and raw payloads in their source systems.
4. Obtain a read-only Foundry version observation for the exact deployment version using the existing authorised route. Record the read time, version, status, digest from `definition.image` and any digest in `metadata.imageDigest` in a separate controlled observation file. Hash that file for the capture manifest. Confirm both required candidate reports are recognised and the test evidence fits the contract.
5. Record the Daintree and EvidenceLab owners' approval to capture and publish the qualified set, including the authorised publisher, second reviewer and checkpoint custody.

## Operator checklist for a new Test run

### Before dispatch

The proposed candidate is the commit-tagged image from Dev run [46560121742](https://github.com/CleanEnergyRegulator/daintree/actions/runs/46560121742). Its [checked provenance](../findings/06-dev-candidate-provenance.md) gives these dispatch inputs once preflight is complete:

| Input | Proposed value |
|---|---|
| `source_commit_sha` | `a6f313385f47660bf7d1a4240c0c1ac9a95739fa` |
| `source_image_digest` | `sha256:45b6e3aabc8c6d753eec6173b893c1203cb91d7da7a9e60fe476aa657b95a6de` |

- [ ] VNRA workload and data owners confirm that the active Dev candidate and the Test baseline will use synthetic SharePoint folder contents and corresponding synthetic golden contracts for all four schedules. Record a confirmation reference or the required configuration change. Keep the contract values in their existing secret store.
- [ ] Record the full source build commit and the Dev ACR manifest digest for the image tagged with that exact commit. Confirm the image reference on the active Dev Foundry version has the same `@sha256:…` suffix expected by the evaluation.
- [ ] Name the authorised Test operator, retain the current Test agent version for comparison, and agree the Test release window and controlled report destination. Check what the exact-version API returns for `definition.image` using an existing version where available.

### Dispatch and retain

1. The authorised operator opens [Promote VNRA Hosted Agent to Test](https://github.com/CleanEnergyRegulator/daintree/actions/workflows/foundry-promote-vnra-hosted-agent-to-test.yml) and selects the reviewed ref. Supply `source_commit_sha` and `source_image_digest` from preflight. Keep the missing-baseline override at its default unless the Test owner confirms that this is the first deployment without a baseline and approves the override.
2. Record the run URL, attempt and dispatch inputs. Preserve the job outcomes and any visible approval event as source observations. If the run fails or has a partial artifact set, retain the permitted outputs for diagnosis and leave qualification open.
3. Retrieve these groups into the approved report location before their 30-day Actions retention expires. Keep the original bytes, names and artifact IDs. Hash the report files listed in the contract.

   - `vnra-foundry-source-evaluation-prot-dev`
   - `vnra-foundry-target-evaluation-prot-test`
   - `vnra-foundry-evaluation-comparison-prot-test`
   - `vnra-promotion-deployment-prot-test`

4. Read `agent_name` and `agent_version` from `target-hosted-agent-deployment.json`. In `nrm-test`, have the operator read that specific version with the authorised Foundry client using `client.agents.get_version(agent_name, agent_version)`. Retain a controlled observation with read time, environment, agent name, version, status, digest from `definition.image`, and any digest in `metadata.imageDigest`. Record a tag-only definition as missing an independent digest and a contradictory value as a conflict. Hash the observation file and record it with the run inventory.

## Acceptance criteria

- [ ] RULE-01-01 and RULE-01-03. A qualified run has a complete artifact inventory and documented synthetic runtime inputs, retention, export field scope and data ownership.
- [ ] RULE-01-02. The candidate and deployment fields can be bound to original report hashes and the exact Foundry version observation. Report mismatches and missing fields as findings.
- [ ] Capture and publication approval is recorded against the pinned revisions and scope. If the run or scope is still pending, record it here as pending and leave the ticket open.

## Verification

Use the existing authenticated GitHub Actions view or equivalent metadata reads:

```sh
gh api repos/CleanEnergyRegulator/daintree/actions/runs/<run-id>/attempts/<attempt>/jobs
gh api repos/CleanEnergyRegulator/daintree/actions/runs/<run-id>/artifacts
```

Use `evidence file-hash <report>` or a SHA-256 file hash to check the exact local report bytes under the approved access path. Check the exact-version observation against `agent_name` and `agent_version` in the deployment report. Produce the manifest with `evidence_source: qualified_workflow`. Record who checked the fields and how. After qualification and approval, complete `qualify-vnra-run` as reviewer and assert `claim-01-03-reviewed` and `pilot-run-approved` with the owner decision and qualification evidence cited in this Result.

## Notes

[Run inventory](../findings/03-test-run-inventory.md), [source field bindings](../findings/04-source-field-bindings.md), [dispatch preflight](../findings/05-test-dispatch-preflight.md), [Dev candidate provenance](../findings/06-dev-candidate-provenance.md) and [contract](../epic-01.contract.yaml).

## Result

Open. The historical inventory found no eligible Test artifact set. The latest successful Dev run supplies a checksum-verified candidate commit and digest. The live Dev version check, synthetic input confirmation, Test release window and report custody are pending.
