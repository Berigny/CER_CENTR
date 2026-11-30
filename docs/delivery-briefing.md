# Delivery phases: briefing

Notes for the project maintainer on taking the proposed [delivery phases](roadmap.md#delivery-phases-proposed) into a separate internal copy of this repository. 30 November 2026.

## Before you leave today

1. The roadmap changes (the phases section, lines 7 and 14) and the README line are **on main** (commit c91f229), so a clone or archive of main taken now includes them. The section is marked "proposed"; reverting it is one commit.
2. This briefing is kept in the repository as docs/delivery-briefing.md. The docs checker used for this work (links, anchors, example objects and names) is not in the repository; keep your own copy.

## Summary

docs/roadmap.md has a proposed "Delivery phases" section: P1 to P9 (P5 in three parts) over the existing milestones and tracks, smallest useful deliverable first, each ending at a gate. P1 needs no new code.

P1 to P7 use synthetic data and touch no system of record. Before M5 the platform needs are a machine and toolchain (P1); hosting and sign-in only if P5b's service or the AN1 and EN1 projections run beyond one machine; and a model endpoint for CH1's real-model runs (P6). Every system-of-record point falls at M5 or later and is its owner's decision. In one line: the layer produces evidence about AI tools and takes over no system.

## The AI/ML rationale, phase by phase

- **P1:** each AI-assisted check traced to its inputs and to the key that accepted or overrode it; nothing changed or dropped since a checkpoint.
- **P2:** evaluation runs tied by hash to the tool's configuration, comparable across a change of model, prompt or checks.
- **P3, P4:** foundations: a fixed store to evaluate tools against.
- **P5a to P5c:** citations checked against reads; reads within the person's grant; tool output never shown as observed; actions gated in code.
- **P6:** invented ids and numbers caught in code; injection contained, not solved.
- **P7:** AI output relied on only once a person accepts it. **P8:** approvals attributable to a bound person. **P9:** whether the checks hold on real records.

Nothing in the repo trains a model, so say "AI/ML assurance" of model-based tools, not of the layer.

## How to present it

- **Lead with the rationale above.** Every check is code, not a model's judgement.
- **Demo P1** (offline, synthetic, no integration; recipe in checklist item 3). Present P2 as the proposed next deliverable, pending Proposal 1.
- **Relies on, never owns:** systems of record, capture routes, identity, hosting, keys, time, data platforms, records, model hosting, reviews, AI governance.
- **Quote:** README "It does not replace any database, schema or register".
- **Don't lead with** the "memory" and write-path wording (if asked: D3, D11, M7). Ask architecture for confirmations, not adoption.

**Be ready for:**

- **Vector 003's `score` member** (README quick start, M1's test): it predates the rule that a tool's own figure is never a check; no check reads it (chat.md section 4), and removing it would change its id. Demo with turn-reader.md's worked example, which has none.
- **Before M5,** approvals are development-key signatures, not accountability evidence. The core counts an agent's own `approve` and always will; P5c's status view applies the rules that stop it counting.
- **"Why build capture, reconciliation and signer backends?"** P3 and P4 are a synthetic test bed for AI answers, and a real system's capture route is its owner's choice (26 November decision 7). M5 makes keys, time, the replica and the directory deployment parameters, served by whatever the platform owners run.

## One-way rule

Nothing learnt inside (architecture, systems, integrations, names, internal decisions) goes to the public repository, its issues or any public page. Keep the internal copy with no push access to the public remote. A public change comes out only as fresh text that passes the public-information rules and the checker.

## Checklist: tomorrow

1. **Import** a clone or a commit archive, never the working folder (`target/` holds about 3.3 GB of old build outputs). Tell security first that test-vectors/keys/ holds public test seeds.
2. **Toolchain:** operating system; Rust 1.89+; a C compiler (SQLite is bundled); rights to install and run locally built programs; crates registry and pip reachable (no `vendor/`)?; maturin, jsonschema, Python 3.10+, Node 20+, the wasm32 target, git; Playwright for the page check; a local web server on 127.0.0.1.
3. **Build fresh and run P1:** the README's "Checks"; tools/verify-page/README.md. Then the demo (checked here with the built CLI):
   - From turn-reader.md's worked example, save the object as check.json, both attestation lines as check.jsonl, the author line alone as author.jsonl.
   - `evidence verify check.json --attestations check.jsonl --require approve` gives ok; with author.jsonl it gives `E_ATTESTATION_MISSING` (exit 1).
   - In a scratch store: `store init <dir> --name demo --seed test-vectors/keys/store-demo.seed`, `store append <dir> check.json`, `store attest <dir> author.jsonl`; `store get <dir> <id> --require approve` gives `E_ATTESTATION_MISSING`. After `store attest <dir> check.jsonl` it gives ok; `store verify <dir>` is clean.
4. **Model endpoints, as information only:** which exist; a published data boundary (retention, training use, permitted data); model version reported per call? Without one, CH1 stops short of its gate and CH2 waits; the rest continues.
5. **AI governance and evaluation:** an existing evaluation harness (P2 records its results by hash; for now, only its runs on a synthetic evaluation set, as results on internal data wait for M5), the use case register, the assessment process. Does architecture's own guidance cite the AI technical standard? If so, P1 and P2 produce records that relate to Statements 4 and 7.

## Checklist: later, when the phase is near

- **Hosting and identity** (before P5b leaves one machine): how sign-in maps to actor ids.
- **Classification and records management:** who classifies columns; retention; disposal authority.
- **Security accreditation:** process and lead time; start well before M5.
- **M5 platforms:** key service or HSM, timestamp authority, replica storage, directory keeper.
- **Data sources** (before P9 only): which systems could offer a replica, extract or change files.
- In both lists: **who owns which decision.**

## Decisions for the maintainer

- **Proposal 1 (P2 before M2):** accept once EG1 is sized; decide whether M2's shared profile report comes forward or P2's must-fail vectors wait.
- **Proposal 2 (P6, P7 before P8):** accept for what needs neither M5 nor M6 (CH1 and EN1; CH2's recorded answers, AN2 and EN2 without bodies only if the intake lands in M4). Commission the legal and security reviews early regardless.
- **P5a to P5c:** P5a and P5b split M4's base into reads and service; P5c holds sizing step 2's follow-on with the rest of M4. Whether M4 splits is decided at that step.
- **Roadmap line 7** now says M1 is built (a factual update); revert if preferred.

## References

None of these pages could be opened here; details come from search results. Those results corrected the National AI Centre link (now /publications/guidance-for-ai-adoption) and did not confirm the AGT.6 Evaluate page, so the roadmap links the addendum itself. Open each page when you can; if the Statement 7 link (roadmap, chat.md) does not resolve, use the summary page in both.

- DTA, *Technical standard for government's use of artificial intelligence* (v1, July 2025): Statement 4 "Enable AI auditing", Statement 7 "Apply version control practices". https://www.digital.gov.au/policy/ai/AI-technical-standard/summary-requirements-standard
- DTA, *Agentic AI addendum to the AI technical standard for Australian Government*: AGT.6 "Implement continuous evaluation mechanisms for AI agents". https://www.digital.gov.au/policy/ai/agentic-ai-addendum (the Evaluate statements page was not confirmed, so the roadmap links the addendum itself)
- DTA, AI impact assessment tool (guidance v1.0, 1 December 2025): "9. Contestability". https://www.digital.gov.au/ai/impact-assessment-tool/guidance/contestability
- DTA, *Policy for the responsible use of AI in government* (v2.0, effective 15 December 2025): an accountable use case owner for each in-scope use case by 15 December 2026. Don't assume it applies. https://www.digital.gov.au/ai/ai-in-government-policy
- National AI Centre, *Guidance for AI Adoption* (21 October 2025): "Maintain human control". https://www.industry.gov.au/publications/guidance-for-ai-adoption
- ASD and partners, *Careful adoption of agentic AI services* (1 May 2026). Paraphrased: begin with clearly defined, lower-risk use cases; P9's one real use should be one. https://www.cyber.gov.au/business-government/secure-design/artificial-intelligence/careful-adoption-of-agentic-ai-services
- Also: NIST, *AI RMF 1.0*, https://www.nist.gov/itl/ai-risk-management-framework; OWASP GenAI Security Project, *OWASP Top 10 for LLM Applications 2026*, https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/
