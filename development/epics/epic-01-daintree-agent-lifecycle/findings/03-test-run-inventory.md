# Finding 03 · Test promotion history has no retained Actions artifact set

- **Kind** Fact from authenticated GitHub API metadata and local Git inspection.
- **Confidence** High for the visible workflow history and the latest run's revision.
- **Bears on** E01-T07, RULE-01-01, CLAIM-01-03.

## What was checked

On 4 December 2026 Sydney time, queried the workflow's runs endpoint for `foundry-promote-vnra-hosted-agent-to-test.yml` with `per_page=100`, queried each run's artifacts endpoint, and checked jobs for the latest attempt. Used read-only access to `CleanEnergyRegulator/daintree`. Inspected the latest run's workflow file at its full head SHA using local Git. Baselines inspected for this planning pass:

- Daintree checkout `bf5b80036044bff61fad4f14cd7b26b281c56b8c`.
- EvidenceLab checkout `1a2c45220145214941b40f024a9ae64ea83220e8`, with local draft planning changes. Re-pin both repositories at qualification.

## What was found

| Item | Observation |
|---|---|
| Visible workflow history | 26 runs, 22 successful and 4 failed. All visible runs had attempt 1. |
| Actions artifact inventory | Every run returned zero visible artifact entries. No report files were available to read from this history. |
| Latest run | [32007738656](https://github.com/CleanEnergyRegulator/daintree/actions/runs/32007738656), attempt 1, 17 August 2026 at 17:52:41 AEST, successful. Head `4f720f2f7892537114e374a3510f8534f6699d91`. |
| Latest run's job | One successful job named `promote`. The approval-history query returned no entries. |
| Workflow at that head | Took `image_tag` and deployed to Test. The workflow had no managed-candidate evaluation or deployment report upload. |
| Workflow in the inspected December checkout | The wrapper invokes `_vnra-promote-hosted-agent.yml`, which defines four artifact groups with 30-day retention. The [source field findings](04-source-field-bindings.md) describe the declared shape. |

The latest historical success is ineligible for the pilot on the visible evidence. A zero-entry list gives no reason for the absence. The approval-history result supplies no approval attribution. No run is selected, and no source artifact hash, runtime input classification or live environment approval was established.

## Resolution

E01-T07 can qualify an owner-provided, retained artifact set if it meets the current contract. Otherwise the Daintree owner must arrange a later Test run with verified synthetic inputs and preserve its artifacts. Inventory the reports as soon as they are available, using the specific run and attempt. Scope and custody decisions are listed in [E01-T07](../tickets/E01-T07-qualify-vnra-run.md).
