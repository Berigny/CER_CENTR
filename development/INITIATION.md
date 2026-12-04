# EvidenceLab development workspace

Start at the [epic index](epics/README.md). Repository-wide direction lives in the [roadmap](../docs/roadmap.md). Protocol rules live in [evidence/0](../spec/evidence-0.md) and [store/0](../spec/store-0.md).

For a ticket, read the ticket, the epic README, contract and claim register, then the synthesis and cited findings. The contract owns the epic's acceptance rules. The SPL plan expresses dependencies and closure. Each ticket records its own verification and result.

Before building, review the findings, resolve decisions needed for the ticket and agree its scope with the relevant repository owner. Record changes to scope in the epic before implementing them. Repository owners approve deployment and production changes through their existing controls.

Run Hence from the epic folder on a machine where it is available:

```sh
hence plan validate epic-01-daintree-agent-lifecycle.spl
hence task next epic-01-daintree-agent-lifecycle.spl
hence query why-not epic-01-closure-ready epic-01-daintree-agent-lifecycle.spl
```

Record the Hence version, machine, checked revisions and outcome in the ticket. Use `hence task complete <task> <plan.spl>` after its acceptance checks have evidence. Record unrun checks as **not run**. Finalisation reviews the contract, claims, test outcomes and deployed footprint.

The layout follows the AYVA wiki initiation guide and Epic 04 template, adapted to EvidenceLab and Daintree.
