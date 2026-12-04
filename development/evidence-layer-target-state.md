# EvidenceLab target state

## Why it matters

A record or decision can outlive the system, team or conversation that produced it. Someone picking up the work later should be able to find the exact version, see what it depended on and verify what they received. EvidenceLab gives those facts a durable form alongside the systems that own the records.

## What the layer provides

| Capability | What it enables |
|---|---|
| **Immutable evidence units** | A record change, evaluation or decision can be carried as a small, machine-readable object. Its content determines its ID. A correction creates a new object with its own ID and a link to the earlier version. |
| **Explicit relationships** | A reader can follow a decision to the records it relied on, a deployment to its evaluation, or a record to its schema and previous versions. Attestations can attach authorship, review or approval to specific objects. |
| **Portable history** | An append-only log and signed checkpoints support offline verification. Git or Forgejo can version and distribute sealed exports. A separately held checkpoint gives recipients a trusted position to check against. |
| **Controlled access** | Sensitive source material stays in controlled storage. A shareable object can carry a permitted projection or a reference and digest. Identity bindings and access rules establish whose signatures count and who may read the underlying evidence. |

Each domain supplies its own schema, relationship rules and source access. The evidence object and store formats are shared across domains. [Evidence object](../spec/evidence-0.md) · [Store](../spec/store-0.md)

## Long-lived context for people and agents

A task can start with a subject, a query or an evidence ID. The reader retrieves authorised records at a known log position and follows the links relevant to the task. This gives AI context engineering a way to select individual evidence objects. For example, a question about a deployment might need only the candidate evaluation, the observed agent version and the policy that applied. The answer can cite each object and the checkpoint it used.

This supports **threadless work**. A new session or agent can pick up a task from the recorded evidence and any permitted continuity notes. The same context can be rebuilt across tools and models. A record of the inputs makes a later answer, check or decision easier to review.

Exact register and catalogue queries work on the same principle. Readers holding the same evidence, profile rules, dictionary, query and log position can reproduce the selected rows. Reconciliation with the source system gives a separate check on what was captured. [Verified reads](../docs/turn-reader.md) · [Continuity design](../docs/chat.md#8-memory-and-continuity-proposed) · [Facet coordinates](../spec/coordinate-0.md)

## How to demonstrate it

1. **Capture one source-backed chain.** Use a Daintree Test promotion with confirmed synthetic inputs to link the build, evaluation and deployed version.
2. **Verify it elsewhere.** Retrieve a fresh Forgejo copy, check it against the separately held checkpoint and follow the source links. Show a changed segment failing verification and a mismatched release failing the lineage check.
3. **Rebuild the context.** Once verified reads are available, start a fresh session with only the release identity. Retrieve and cite the same evidence from the recorded log position.

The store, signed exports and offline verifier are built. Synthetic VNRA fixtures have exercised the export and verification path. The source-backed promotion is the next pilot step, while verified reads and cross-session context are roadmap work. [Daintree pilot](daintree-agent-platform-opportunity.md) · [Delivery roadmap](../docs/roadmap.md)

## Dependencies and open questions

- **Source coverage.** Source owners agree what can be captured, retained and shared. Reconciliation tests coverage, and domain profiles define the meaning of relationships and query filters.
- **Trust over time.** Real use depends on accountable signing identities, trusted time, separately held checkpoints and privacy operations that respect source retention and access requirements. [Real-data prerequisites](../docs/roadmap.md#m5-real-data-gate-trust-time-replication-privacy-operations)
- **Context quality.** Useful retrieval depends on which relationships and fields are available, how current the evidence is, and whether a reader can say clearly when a source or approval is missing.
