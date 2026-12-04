# Finding 06 · The latest successful Dev run supplies a candidate commit and digest

- **Kind** Authenticated GitHub Actions API observation, checked artifact bytes and local Git ancestry.
- **Bears on** E01-T07 and RULE-01-01.

## What was checked

On 4 December 2026 Sydney time, listed successful runs of Daintree’s Dev hosted-agent deployment workflow on `main`. Checked for the `deployed-image-provenance` artifact and read the archive for the latest successful run. Compared its SHA-256 with the GitHub artifact digest. The archive contained one file, `deployed-image-provenance.json`. Checked its commit against the run head and confirmed locally that the commit is an ancestor of the reviewed Daintree `main` revision `bf5b80036044bff61fad4f14cd7b26b281c56b8c`.

## What was found

| Field | Value |
|---|---|
| Dev run | [46560121742, attempt 1](https://github.com/CleanEnergyRegulator/daintree/actions/runs/46560121742), successful, 1 December 2026 at 13:18:57 AEDT |
| Dev provenance | [GitHub artifact 15446410096](https://github.com/CleanEnergyRegulator/daintree/actions/runs/46560121742/artifacts/15446410096), expires 31 December 2026 at 13:18:58 AEDT |
| Archive SHA-256 | `sha256:8bf6a41a5c3a83969ca7e6e91eb4dd4f9a1d57e6b1eb08506a4ece9dc33966e6` |
| JSON member SHA-256 | `sha256:e194c7ec590a88646c771732e6122d50fd3ff0652d5faea2c4946d628c8909b4` |
| Proposed `source_commit_sha` | `a6f313385f47660bf7d1a4240c0c1ac9a95739fa` |
| Proposed `source_image_digest` | `sha256:45b6e3aabc8c6d753eec6173b893c1203cb91d7da7a9e60fe476aa657b95a6de` |
| Image | `vnra-applications-assessment`, tag equal to the full source commit |

The [Dev workflow](https://github.com/CleanEnergyRegulator/daintree/blob/a6f313385f47660bf7d1a4240c0c1ac9a95739fa/.github/workflows/foundry-deploy-hosted-agent.yml#L88) obtains the digest from ACR after deployment. This evidence supports the commit and image digest reported for that Dev run. The active Dev Foundry image still needs a read immediately before dispatch. GitHub still listed 26 Test promotions, with latest run `32007738656`.

## Resolution

Use this pair as the proposed candidate in E01-T07. Ask the VNRA operator to confirm the live Dev version’s `definition.image` carries the same digest and the workload and data owners to confirm the actual Dev and Test evaluation bindings are synthetic. The operator can then record the Test release window and use the existing workflow. Retain the provenance under the agreed controls before expiry.
