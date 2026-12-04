# EvidenceLab development workspace

Start at the [Daintree platform opportunity](daintree-agent-platform-opportunity.md) and [epic index](epics/README.md). Repository-wide direction lives in the [roadmap](../docs/roadmap.md). Protocol rules live in [evidence/0](../spec/evidence-0.md) and [store/0](../spec/store-0.md).

Read the ticket, the epic README, contract and claim register, then the synthesis and cited findings. The contract owns the epic’s acceptance rules. The SPL plan expresses dependencies and closure. Each ticket records its verification and result.

Before building, review the findings, resolve decisions needed for the ticket and agree its scope with the relevant repository owner. Record scope changes in the epic before implementing them. Repository owners approve deployment and production changes through their existing controls.

## Work the plan with Hence

Run these commands from the epic directory. Replace the plan filename and closure literal for later epics.

```sh
hence plan validate epic-01-daintree-agent-lifecycle.spl
hence task next --agent reviewer epic-01-daintree-agent-lifecycle.spl
hence task next --agent engineer epic-01-daintree-agent-lifecycle.spl
hence query why-not epic-01-closure-ready epic-01-daintree-agent-lifecycle.spl
```

On Windows, invoke the installed CLI with `& "$env:LOCALAPPDATA\Programs\hence\hence.exe"` in place of `hence` if it is outside your PATH. Use `--agent reviewer` for review tickets and finalisation. A ready action identifies the next ticket for manual handoff. Epic 01 starts with fixture-only adapter development and reviewer qualification in parallel. Workflow capture and publication require both tickets and the recorded approval for the run.

Record the Hence version, machine, checked revisions and outcome in the ticket. Use `hence task complete <task> <plan.spl> --agent <role>` after the acceptance checks have evidence. Record unrun checks as **not run**. Finalisation reviews the contract, claim register, verification and delivery footprint. Record the closure facts named in the SPL only after the checks support them. If a confirmed defeater fires, record the defect in the ticket. The reviewer may record a remediation fact after rechecking it, preserving the original finding.

Epics use separate SPL files. After the successor reviewer accepts the predecessor’s finalisation Result, link that Result from the successor’s first ticket and assert the specific handoff fact in the successor plan. For example, in Epic 02:

```sh
hence task assert '(given epic-01-handoff-accepted)' epic-02-vnra-capture-automation.spl --agent reviewer
```

Hence will warn about handoff, review and claim literals until facts are recorded. The layout follows the AYVA wiki initiation guide and Epic 04 template, adapted to EvidenceLab and Daintree.
