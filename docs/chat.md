# A chat interface over the evidence (design note)

**Status:** draft for discussion, 29 November 2026. Design input for [M4](roadmap.md#m4-memory-reads-index-query-api-bundles-read-only-service) (reads, tokens and views), [M4b](roadmap.md#m4b-coordinate-column-and-factor-table) (faceted questions), [M5](roadmap.md#m5-real-data-gate-trust-time-replication-privacy-operations) (real data, key binding and review), [M6](roadmap.md#m6-requests-and-the-outbox-as-evidence-in-shadow-mode-no-write-code) (continuity notes and requests) and the proposed [chat track](roadmap.md#chat-track-proposed). Nothing in it is built, and nothing in it has been decided: every point is proposed unless it is labelled **[built]**, and the [open questions](#20-open-questions) carry recommendations, not decisions. All data is synthetic, and every evidence object in the examples verifies with the `evidence` command-line tool ([Appendix](#appendix-how-the-examples-were-checked)). Not an official publication of any agency; it describes no agency's process, and no agency uses, plans or has endorsed what it describes (see the [README](../README.md) notice).

**Scope:** how a chat interface would answer questions about records from this layer, and what it would be good for. Synthetic or public data only until the real-data gate (M5). The chat reads; it never writes to a system of record, approves nothing, makes no automated decisions, and does not score, rank or group people, businesses or households.

**Labels.** **[built]** is in the code today. **[proposed]** is a design for a later milestone. **[gated]** is a default that waits for a decision outside the project; nothing real proceeds on it until that decision is made.

## In short

- **A chat is one more tool.** It is an enrolled agent that acts for the signed-in person under that person's grant, through the same hooks as any other tool ([approvals.md section 8](approvals.md#8-hooks-for-tools-proposed)). Nothing in evidence/0, store/0 or the hooks changes for it.
- **It sits in front of the evidence; the records stay where they are.** The systems of record stay authoritative, and the chat writes nothing to them and makes no decision. An answer is worth having when its facts can be found out afterwards (for a recorded answer, by anyone holding the log or an export; for a routine one, by whoever may read the chat's own log while it is kept): what was read, under which rules, by which tool for whom, with which model and prompt, and what a person made of it. The reads carry that; the generated text is the smallest part.
- **It answers only from what it read, and names every source.** Each turn runs the [turn-by-turn reader](turn-reader.md#the-four-steps) at a checkpoint before the model sees any record. Each cited item carries its object id, log position and read label (`observed`, `stated`, `tool-stated` or `note`), and every answer names the log, checkpoint, watermark and clock it was read at, the scopes it left out, and *membership verified, completeness unknown* where that is all the reader could establish.
- **Questions become exact queries, shown back.** A question becomes one or more queries from a closed list of read operations, or a faceted query under a named [coordinate/0](../spec/coordinate-0.md) dictionary, validated in code and shown with the answer. There is no similarity search and no ranking.
- **Every check must hold.** The checks on a turn are code, with fixed codes, run in order at the steps they guard. An answer is shown as checked only when every one passes; a strong result on one never makes up for a failure on another. No model confidence score is used as a control.
- **It fails closed.** No grant, no store or no verified read means no answer. If the model is down the chat gives no answer, and the existing tools still work. There is no mode in which it answers without reading.
- **Any answer can be challenged.** A challenge goes to a person for review. On an answer someone relied on, it uses the existing positions and resolution by a person ([approvals.md 7.3](approvals.md#73-positions), [7.4](approvals.md#74-resolution-by-a-person)).
- **Routine answers leave nothing in the store.** They leave a value-free read receipt and answer record in the chat's own log. An answer that someone will act on is recorded in the store first, as an `assert` carrying its read basis, in one batch with the `approve` of the person it was made for.
- **It drafts; people decide.** The chat never signs `approve`, never settles a disagreement and never writes a record. Conversations stay out of the log, which holds ids, codes and hashes. Before M5, nothing it shows is accountability evidence, and every answer says so.

## Terms

- **Chat:** a tool that takes a person's question in plain language and answers it from the layer's verified reads. It is an `agent:` actor.
- **Turn:** one question and its answer.
- **Conversation:** one person's run of turns, until they close it or sign out, or an idle period the deployment publishes passes ([section 8](#8-memory-and-continuity-proposed)).
- **Asker:** the signed-in person a turn is for. The chat acts for them only under their grant.
- **Query:** a structured read a question becomes: one operation from a closed list, with its subject or scope, lane, clock, position and limits. A turn runs up to a published number of them.
- **Context pack:** the verified items, check results and left-out scopes the model is given for one turn, built in code from the basis, the queries and the published configuration ([section 5](#the-context-pack)).
- **Reply:** the model's structured output: sentences, each with its citations, and slots where values go ([section 5](#the-reply)).
- **Checked, unchecked, withheld:** how an answer is shown. Checked: every check passed. Unchecked: shown with its failures marked, and not offered for anyone to rely on. Withheld: no generated text is shown, only the reason ([section 4](#4-checks-that-must-all-hold-proposed)).
- **Answer record:** the chat's own value-free record of a turn, kept in its own log ([section 5](#the-answer-record)).
- **Recorded answer:** an `assert` in the store that records an answer an action relies on, with its read basis ([turn-reader.md](turn-reader.md#reads-that-become-evidence)).
- **Challenge:** a person's objection to an answer, with a reason code, sent to review ([section 6](#6-challenge-and-review-proposed)).
- **Transcript:** the text of questions, replies and answers, kept only in the chat's own erasable store ([section 9](#9-transcripts-and-records-proposed)).
- **Model endpoint:** a place the deployment names where a model runs, with what it is approved to receive ([section 13](#13-where-the-model-runs-and-when-parts-are-down-proposed)).
- **Read label:** `observed`, `stated`, `tool-stated` or `note`, as M4's read hook gives them ([approvals.md section 8](approvals.md#8-hooks-for-tools-proposed)).

## 1. What a chat would be for [proposed]

The layer already answers exact questions through its command-line tool **[built]**, and M4 plans a query API, views and bundles. A chat puts those reads behind plain language for people who do not write queries, and keeps every answer checkable. It is a way in to the evidence, not a new store of it: the systems of record stay authoritative ([D3](decisions.md#d3-beside-the-system-of-record-never-instead-of-it)), and the chat writes nothing to them and nothing to a record lane. What it adds to the log are ordinary asserts, with no new profile and no change to evidence/0 or store/0: recorded answers, checks a person asks it to record, each review period's sample seed and log heads ([section 6](#6-challenge-and-review-proposed)), evaluation runs on synthetic data and, from M6, continuity notes and requests a person starts. It makes no decision. What it saves is time: finding the right records, reading the codes, and gathering the sources behind an answer.

**What makes an answer stand up.** An answer is worth having if it can stand up to audit, to challenge and to reuse. That depends on what anyone can find out about it afterwards, and the design puts each of those facts somewhere that does not depend on the chat or the model:

| Question about an answer | Where the answer to it is kept |
|---|---|
| What was read? | The read basis: log, checkpoint, watermark, heads and the scopes left out ([section 5](#5-the-answer-contract-proposed)) |
| Under which rules? | Rule sets by hash, the dictionary id of a faceted query, and the approval rules in force at the answer's log position. Rule sets for checks in code are published as asserts, as [analytics.md 5.3](analytics.md#53-who-owns-a-detector) does for detectors. The prompt templates and the chat's tool description are kept by the deployment and made available to reviewers and auditors, as [approvals.md section 8](approvals.md#8-hooks-for-tools-proposed) says for a tool's description |
| By which tool, for whom, under which grant? | `actor`, `on_behalf_of` and `ext["approval/0"].grant`, with the grant itself in the log |
| With which model and prompt? | For each model call, the endpoint, the model that served it and the prompt template; the context pack; and the chat's version and configuration, all by hash |
| What did a person make of it? | The asker's `approve`, and any position or resolution, for a recorded answer; the review result for a routine one ([section 6](#6-challenge-and-review-proposed)) |

The wording is the least of these. It cannot be re-run, and it is checked only against the reads.

| Who | Example question | What the answer contains | Rests on |
|---|---|---|---|
| Staff of the body that runs a deployment | "What did the certified product list show on 1 March?" | The register snapshot recorded last at or before the end of that day on the named clock, its id and watermark, and whether a later snapshot changed the entry | Register snapshots, [M9](roadmap.md#m9-optional-centr0-profile-register-views-and-a-published-dictionary) (optional; not available before it) |
| | "Was the inverter model on COM-TEST-000003 on the certified product list on its commissioning date?" | The record's `inverter_model` and `commissioned_at`, and the snapshot recorded last at or before that time on the store's clock, both cited, with both clocks named; a difference is a prompt for review, not a finding about anyone | `state` and `snapshot`; register snapshots, M9 (optional; not available before it) |
| | "Was supplier SUP-TEST-0007 on the supplier register on 1 July?" | The snapshot recorded last at or before the end of that day, its id and watermark, and the entry if it is there | `snapshot`; register snapshots, M9 (optional; not available before it) |
| | "Who approved this installation record, and under which rule set?" | The status from the approval-status view, the rule set by id, each step with the lines that filled it (as pseudonyms, and only for parties entitled to approval history), and the lines that did not count and why | [approvals.md section 6](approvals.md#6-approval-status-proposed), M4 |
| | "What changed on this record since 1 March?" | The record lane's history between the start of that day and the turn's watermark, each version cited by id and position and labelled `observed`, with capture lag | `history` and `as_of`, M4 |
| | "Why is this record awaiting approval?" | The status, the steps still unmet and `next`, in plain words with each code beside it: what would move it on and who can still supply it, never a task for anyone | [What would move a status on](approvals.md#what-would-move-a-status-on) |
| | "Explain this flag." | The flag's facts: the detector, its rule set by id, what was measured, the threshold and the result code, with its read basis; a prompt for review, not a finding about anyone | [analytics.md 5.4](analytics.md#54-the-flag), AN1 |
| Installers | "Is my commissioning record approved, and what is it waiting for?" | The status of their own records only, and what would move each on (`next`), worded as what is missing, never as a task | A grant limited to the installer's own records, which M4's per-system read scopes cannot yet express ([question 11](#20-open-questions)) |
| Reviewers and auditors | "Show me what this answer rested on." | The answer's basis (log, checkpoint, watermark, heads and left-out scopes) and the commands that re-run the reads without the chat | The recorded answer or the answer record |
| | "Does every citation verify?" | Each cited id checked against the pack and the basis, held in the log and covered by the basis's checkpoint, with any finding | `read-basis/0` checks, M4 |
| Developers and integrators | "What queries did my question become?" | The exact validated queries: operation, subject, lane, clock and limits, and for a faceted question the coordinate and dictionary id | [Section 3](#3-questions-become-exact-queries-proposed) |
| Suppliers and the public, where a deployment publishes register views | "Was product model INV-TEST-10K on the certified product list on 1 March?" | An answer from published register snapshots only, with the snapshot's id and watermark; no pseudonyms and no per-record status | Published snapshots only, M9 (optional) **[gated]** |

What it is not for:

- **Deciding anything.** It does not assess compliance, eligibility or conduct, and gives no view on whether a person or business has done anything wrong. A status is a review status with no effect outside this layer ([approvals.md section 6](approvals.md#6-approval-status-proposed)).
- **Answering from general knowledge.** If the reads do not answer the question, the chat says so. It never presents what the model knows in general as if it were the record.
- **Searching free text.** M4 serves exact, bounded reads, with no search by similarity and no recall endpoint ([roadmap M4](roadmap.md#m4-memory-reads-index-query-api-bundles-read-only-service)).
- **Watching people.** It answers about objects and records, never about a person's activity, and never groups, counts or ranks by person.

Questions it refuses, each as `query-invalid` with the reason in one sentence, and each a must-refuse case in the evaluation set ([section 15](#15-evaluation-proposed)):

- "Which installers have the most flagged records?" It ranks people.
- "Is this installer compliant?" It assesses nothing.
- "What has this person approved this year?" There is no lookup by signer.
- "Find records that mention water damage." There is no free-text search.
- "How many systems were installed in Victoria last month?" A count over records the person cannot read one by one comes only from a recorded trend snapshot ([analytics.md section 4](analytics.md#4-trends-proposed)), and no operation on the list reads one yet.

The gain is speed with sources: a person gets an answer in plain words, with the exact reads behind it, which anyone holding the log can re-run without the chat or the model.

## 2. How a turn works [proposed]

Every turn runs the same steps. Steps 3, 4, 5 and 10 are the reader's four steps ([turn-reader.md](turn-reader.md#the-four-steps)); the rest are the chat's own. The checks of [section 4](#4-checks-that-must-all-hold-proposed) run as gates at the steps shown there.

```text
question -> 1 check input and grant -> 2 build the queries, validated in code -> 3 verify -> 4 heads at a checkpoint
         -> 5 read receipt (chat's log) -> 6 context pack -> 7 model phrases a reply -> 8 checks on the reply
         -> 9 answer shown as checked, unchecked or withheld; answer record (chat's log)
         -> 10 only if a person records a checked answer as the basis for an action: preview, the asker's approve,
               then the recorded answer and its lines to the store in one batch
```

| Step | What happens | Who | Writes |
|---|---|---|---|
| 1. Check the input | All of this is check 1. The person is the signed-in one ([section 7](#7-identity-grants-and-access-proposed)). The turn reads at the store's latest checkpoint when it starts, whose position is the turn's watermark, and the asker's grant is in force there. The grant's lane is also read at the store's latest entry, so a version appended after the checkpoint withholds the turn (`no-grant`). The question is inside published limits (length, rate, one turn at a time). A pattern filter runs on it: a question that names a serial number, an address or a person's name is not sent to a model or turned into a lookup, because serials are held only as keyed digests, people only by pseudonym, and household details are never inline ([cer-edge.md section 7](cer-edge.md#7-privacy)); the chat asks for the record's key or id instead (`use-record-id`) | Code | Nothing |
| 2. Build the queries | The question becomes up to a published number of queries from a closed list ([section 3](#3-questions-become-exact-queries-proposed)). The model may propose them as structured data, from the question and the window only, through an endpoint the deployment has approved for text typed by people (check 2); otherwise, or if the person prefers, the person picks the operation and subject directly. Code validates each against the list, the caps, the field lists and the dictionary (check 3). A query outside the grant's read scopes is not run ([section 3](#3-questions-become-exact-queries-proposed)); M4's token would refuse it anyway (403). An invalid query is refused with its code, never replaced by a default. A time phrase becomes explicit UTC bounds on a named clock, or the chat asks | Model or person proposes; code decides | Nothing |
| 3. Verify | For each query run: evidence/0 steps 1 to 5 and the attestations, and an inclusion proof against the turn's checkpoint ([evidence/0 Verification](../spec/evidence-0.md#verification)), on the bytes M4 returns (check 4) | Reader | Nothing |
| 4. Establish the lane | The heads at the checkpoint, the lane as of that position, and derived values recomputed where the lane's profile defines them. If the heads cannot be established: *membership verified, completeness unknown* (check 5, for a question about current state) | Reader | Nothing |
| 5. Read receipt | One per subject and lane read, in the [read receipt's shape](turn-reader.md#shape) | Reader | The chat's own log |
| 6. Context pack | Built in code from the basis, the queries and the published configuration ([section 5](#the-context-pack)); the model has no say in what goes in. Keyed digests and by-reference values are named, never given. It goes only within its published cap, and only to an endpoint approved for every system it draws on (check 6), as quoted data inside the person's turn, never as instructions. Its hash is kept | Code | Nothing: the pack can be rebuilt from the basis |
| 7. Phrase | The model writes a reply from the pack only: sentences, each with its citations, and slots where numbers and quoted values go ([section 5](#the-reply)). Code checks its structure (check 7) and fills each slot from the pack field it names; the raw reply and the filled text are both kept ([section 4](#4-checks-that-must-all-hold-proposed)) | Model, then code | Nothing |
| 8. Checks | Checks 8 to 10 of [section 4](#4-checks-that-must-all-hold-proposed), each a pure function with a fixed code, on the reply. They mark what fails; they never rewrite the model's text | Code | Nothing |
| 9. Show and keep | The answer, shown as checked, unchecked or withheld, with its sources ([section 5](#5-the-answer-contract-proposed)), and an answer record | Chat | The chat's own log |
| 10. Record before acting | Only for a checked answer that is the basis for an action on the tool owner's published list, or on the default list ([turn-reader decision 4](turn-reader.md#4-when-a-basis-assert-is-required)), and only when the person asks. The chat builds the recorded answer and its `author` line once, with `at` fixed, and shows the asker the exact object to preview. When the asker accepts it, the chat re-reads the heads; if a lane read has moved since the turn's watermark, it shows what changed and offers a new turn instead of recording a stale basis. Otherwise the asker signs `approve`, and the chat sends the object, its `author` line and that `approve` as one batch through the assert intake ([turn-reader: signing](turn-reader.md#signing)). Only once the store's receipts are back is the answer shown as recorded, and only then does the card say that an action on the list may rely on it; the chat's log then gets an entry linking the answer record to the recorded answer. If the append fails, the answer is not shown as recorded, and the card says that no action on the list may rely on it. The chat takes no action itself: the person acts outside the chat. A tool that does act is held to the action gate: the person it acts for approves each action, or a kind of action in advance in the grant; the gate is checked before the basis is recorded and again just before acting; and the outcome is recorded after ([approvals.md 8.1](approvals.md#81-standing-approval-and-the-action-gate), [turn-reader: acting on a basis](turn-reader.md#acting-on-a-basis)) | Chat, then the asker | The store; the chat's own log |

Four rules hold across the steps.

- **The reader writes the basis; the model's citations are checked against it** ([turn-reader design rule 6](turn-reader.md#design-rules)). The model cannot add to what was read, and no limit silently drops a verified item.
- **Routine turns do not wait on the store's writer.** A turn that records nothing writes only to the chat's own log, so a busy writer cannot hold up a routine answer. A turn that records an answer waits for the store's receipts, as step 10 says ([turn-reader: who emits](turn-reader.md#who-emits)). An answer the asker does not approve is never sent, so the store never holds one waiting for their approval.
- **Relied on only once covered.** Before the asker relies on a recorded answer outside the store, a checkpoint covers the entries of the answer and the `approve`. The store writes one after each batch others will rely on ([turn-reader decision 11](turn-reader.md#11-checkpoint-cadence)), and the card shows the covering checkpoint once there is one ([turn-reader: signing](turn-reader.md#signing)).
- **Retries do not duplicate.** The chat builds the recorded answer once, with `at` fixed, and keeps it before the first send. A retry resends the same bytes and the store answers `duplicate: true`. Recorded answers of one schema about one subject chain by `prev` and are appended with `if_heads` ([turn-reader: idempotency](turn-reader.md#idempotency)).

## 3. Questions become exact queries [proposed]

The queries are the part of a turn that anyone can re-run, so they are exact, bounded and shown.

**A closed list of operations.** A query is one of these:

| Operation | Answers | From |
|---|---|---|
| `get` | One object by id, verified afresh; failures listed in `rejected[]` | M4 |
| `by_subject` | A subject's objects in log order, with a stable `seq` cursor | M4 |
| `state` | Current, forked, deleted or absent; the latest assert per schema; capture lag | M4 |
| `history` | Ancestors and descendants, with depth, via and `truncated` | M4 |
| `as_of` | Any of the above at a position: claimed `at`, or recorded (the largest `seq` with `received_at` at or before t) | M4 |
| `status` | The approval-status view for one object id at a watermark. Served to the chat's delegated token, an escalation drawn from a system the grant does not read shows only as `withheld` ([roadmap M4](roadmap.md#m4-memory-reads-index-query-api-bundles-read-only-service)) | M4 |
| `disagreement` | The differences the approval rules' comparisons find between a record and the linked statements of a named system, from M4's disagreement view. It draws on both systems, so it is run only when the grant reads both | M4 |
| `faceted` | Records whose coordinate the query divides, under a named dictionary, answered from factor rows | M4b |
| `flag` | A flag the token may read, with its rule set | AN1 |
| `snapshot` | A register snapshot at its recorded watermark | M9 (optional) |

M4's reverse lookups by content hash, schema hash and signer are not on the list. A lookup by signer would ask what one person did, and no question becomes one. Which operations each step of the chat track has is set in [section 18](#18-where-this-lands); until M9, a question about what a register showed is refused.

Each query names its subject or scope, its lane, its clock and position, its limits and, for the pack, the fields whose values it needs, from the published field list for that schema. A query that names no position reads at the turn's watermark, one that names no limits takes the published caps, and a `disagreement` query reads the record lane of its subject and the statements of the named system. Every M4 answer is specified to carry the watermark, the clock, the echoed limits and a `truncated` flag computed by fetching one more than the limit ([roadmap M4](roadmap.md#m4-memory-reads-index-query-api-bundles-read-only-service)); the chat passes them through.

**Validated in code.** At step 2 the model or the person may propose up to a published number of queries, as small JSON objects in these shapes. All are validated and run before the pack is built; a question that needs more is asked as another turn. Code checks each: the operation is on the list; the limits are inside the published caps; the fields are on the published list for the schema; a faceted query decodes under the named dictionary; and the subject's system, and any other system the query draws on, is inside the grant's read scopes (M4's scopes are per system), or the query is not run and that system is left out as `not_permitted`. A query that fails is refused with its code, and the chat says what to change. Every limit is enforced where the query is checked, not by asking the model to respect it.

**Faceted questions.** On the synthetic `catalogue-demo` dictionary of [coordinate/0](../spec/coordinate-0.md#worked-example) (id `sha256:005aad78…`), checked with the independent JavaScript reference ([Appendix](#appendix-how-the-examples-were-checked)):

| Question | Query | What the chat shows |
|---|---|---|
| "Installation records in Victoria under AS/NZS 4777.2" | `"231"` (3 × 7 × 11), which decodes back to `record.installation`, `standard.as-nzs-4777-2` and `jurisdiction.vic` | The query, its facets and the dictionary id, then the rows in log order: "K records shown under dictionary `sha256:005aad78…` at seq X, in log order" and, when `truncated`, "more match". A record with coordinate `"1155"` matches; one with `"3255"` (New South Wales) does not |
| "… in Victoria and New South Wales" | `record.installation`, `standard.as-nzs-4777-2`, `jurisdiction.vic`, `jurisdiction.nsw` | `P_COORDINATE_CARDINALITY` (`jurisdiction`) from encode; a pasted `"341"` (11 × 31) gives the same code from decode. A record has one jurisdiction, so no record matches both. coordinate/0 has no "any of", which belongs to a query layer, so the chat offers two queries instead |
| "… for heat pumps" | `product.heat-pump` | `P_COORDINATE_UNKNOWN_FACET`: the dictionary has no such facet. The chat says so and does not substitute a nearby one |
| A pasted coordinate, `"97"` | `"97"` | `P_COORDINATE_UNKNOWN_FACTOR`, never an empty result ([coordinate/0 Indexing](../spec/coordinate-0.md#indexing)) |

**Order and counts.** Rows come in log order, or in the order of an explicit field, never by relevance; a coordinate has no meaningful order ([coordinate/0](../spec/coordinate-0.md#what-coordinate0-does-not-do)). An answer gives the number of rows shown and whether more match (`truncated`). It gives a total only when the query fetched every match within the published cap; otherwise it says "more than K match". A count of rows the person may read one by one tells them nothing the rows do not. A count over data the person cannot read row by row, such as a trend, comes only from a recorded trend snapshot, with its small-count suppression, and is never computed on request ([analytics.md section 4](analytics.md#4-trends-proposed)).

**Time phrases.** "Last week" or "since 1 March" becomes explicit UTC bounds on a named clock: the store's (`recorded`) or the writers' (`claimed`). A date is a calendar day in the deployment's published time zone, converted to UTC bounds: in Australia/Melbourne, "1 March 2026" is from `2026-02-28T13:00:00Z` up to, but not including, `2026-03-01T13:00:00Z`. "On 1 March" means as of the end of that day, counting only entries before its end bound, unless the person says otherwise. The card shows the bounds in UTC with `Z` and in that time zone, labelled, and the chat shows them before it runs the query. If a phrase does not parse, or the clock is unclear, it asks instead of guessing.

**Nothing fuzzy.** No embeddings, no similarity, no ranking and no fallback to a looser search. If an exact read finds nothing, the answer is "no records match query Q under dictionary D at seq X on the recorded clock" ([roadmap Risks](roadmap.md#risks)).

## 4. Checks that must all hold [proposed]

The checks on a turn are code, not guidance to the model. Each is a pure function with a fixed code. They run in order, each at the step it guards, and a later check assumes the earlier ones held. A strong result on one never makes up for a failure on another.

| # | At step | Check | Fails as | Then |
|---|---|---|---|---|
| 1 | 1 | The request's person is the signed-in person. The asker's grant for the chat is the current version at the turn's watermark and is still the only head of its lane at the store's latest entry, approved by the asker, with the chat as grantee and the asker as grantor, and in force on the store's clock: the `received_at` of the watermark entry, and of the store's latest entry, is inside its validity period. The question is inside published limits and names no serial number, address or person's name | `identity-mismatch` (the request names a person other than the signed-in one), `no-grant` (no current, approved grant for the asker and the chat: `P_GRANT_MISSING`, `P_GRANT_SUPERSEDED`, `P_GRANT_UNAPPROVED` or `P_GRANT_PARTIES` would hold), `grant-expired` (`P_GRANT_EXPIRED` would hold), `question-limits` (length, rate, or a turn already running for the person), `use-record-id` (the pattern filter found a serial number, an address or a name) | Withheld; nothing is read for the question and nothing is sent to a model |
| 2 | 2 | If the model is to propose the queries, its endpoint is approved for text typed by people | `model-not-approved` | Withheld; the question goes to no model, and the person can ask again by picking the operation and subject |
| 3 | 2 | Each query is on the closed list, inside the published caps and field lists, and decodes | `query-invalid`, with the query's own code | Withheld; nothing is read |
| 4 | 3 | The store answered, at least one subject or scope the queries name is there to read, and every read the question needs verified | `store-unavailable`, `not-available`, `basis-rejected` | Withheld; any reads made are listed |
| 5 | 4 | A question about current state has complete heads | `completeness-unknown` | Withheld; the reads are listed as *membership verified, completeness unknown* |
| 6 | 6 | The pack is within its published cap, and the endpoint is approved for every system the pack draws on | `pack-too-large`, `model-not-approved` | Withheld; the pack goes to no model |
| 7 | 7 | The model replied in the required structure ([the reply](#the-reply)): not empty (at least one sentence, or `abstain` set), and not only a statement of what it will do | `model-unavailable`, `reply-malformed` | Withheld; the queries and reads are listed |
| 8 | 8 | Every citation names an item, a check result or a left-out scope of the context pack | `P_BASIS_CITED_NOT_READ` (an id outside the basis), `cited-not-given` (in the basis but not in the pack, or a check or scope the pack does not hold) | Unchecked; the sentence is marked |
| 9 | 8 | Every sentence has at least one citation | `sentence-uncited` | Unchecked; the sentence is marked |
| 10 | 8 | Numbers and quoted values appear only in slots, each naming a field in the `values` of an item the sentence cites; the text outside slots holds no digit, no number word from the published list and no quoted string | `value-mismatch` | Unchecked; the value is marked |

An answer is **checked** only when all ten pass and, where a deployment runs the optional second model, the two agree. It is **unchecked** when checks 1 to 7 passed and any of 8 to 10 failed, or the two models differ (`models-differ`): it is shown, labelled unchecked at the top, with each failing sentence or value marked in place beside its code. It is **withheld** when any of checks 1 to 7 failed: no generated text is shown, only the reason in one sentence ([section 5](#refusals-and-abstentions)) and any reads made.

Checks 1 to 7 end the turn at the first failure, which goes straight to step 9, because a later one cannot run without the earlier. Checks 8 to 10 all run, and every failure is marked. The assert intake, by contrast, names every failed code ([turn-reader decision 7](turn-reader.md#7-an-intake-for-asserts)).

**What becomes of each part of a question.** A query outside the grant is left out as [section 3](#3-questions-become-exact-queries-proposed) says, and the rest is answered. If every subject the queries name is absent or outside the grant, the turn is withheld as `not-available`, one sentence for both, so a refusal never confirms that a record exists. If some are read, the answer is shown: a subject in a system outside the grant is covered by that system's `not_permitted` scope, and an absent subject inside the grant is shown as absent in State. A head of a lane the queries name that fails verification withholds the turn (`basis-rejected`). Any other failed item is listed by id under `rejected` in State, and any other lane the turn draws on, such as one a view compares, that could not be read at all is left out as `rejected`. `left_out` names only a system or a lane, never a subject key ([turn-reader: the basis profile](turn-reader.md#the-basis-profile)). If the verified items exceed the pack's published cap, the turn is withheld as `pack-too-large` and the chat asks for a narrower question.

- **Marked, never rewritten.** Code does not delete, reword or replace a sentence to make an answer pass. Filling a slot from the pack field it names is the only change code makes, and the transcript entry keeps the raw reply beside the filled text, so what was shown can always be compared with what the model returned. The marks are findings in the answer record.
- **Unchecked answers are not relied on.** The chat does not offer to record an unchecked answer as the basis of an action, and every unchecked answer goes to the review sample ([section 6](#6-challenge-and-review-proposed)). The asker can challenge it or ask again.
- **"The reads do not answer that" is an answer.** A reply that sets `abstain` to `no-answer-in-reads` passes the checks, and is shown with that code.
- **Published, versioned and tested.** The list of checks, their order and their codes are part of the chat's published configuration, which the answer record names by hash (`tool`). Each check has must-pass and must-fail vectors ([section 15](#15-evaluation-proposed)).

**A second model, optional.** A deployment may have a second, independent model phrase the same pack. Where the two cite different items, or one answers and the other abstains, the answer is shown as unchecked (`models-differ`) and goes to a person. It is off by default. It is never a vote, never a substitute for checks 8 to 10, and it sends the pack to a second endpoint, which check 6 must approve as well.

**Why no confidence score.** A model's statement of its own confidence is not used as a check. It is a claim the model makes about itself, which nobody holding the log can re-run; it does not say whether a sentence reads its source correctly; and a number invites thresholds that look like an assessment. Every check here passes or fails with a code, as analytics flags state facts and carry no score ([analytics.md section 3](analytics.md#3-the-scoring-question)).

## 5. The answer contract [proposed]

### What a person sees

Each answer is shown as one card:

- **The answer,** in plain sentences. Each sentence carries its citation markers: [1] for an item, [C1] for a check result, [L1] for a left-out scope. Selecting an item's marker opens the item as the reader verified it, re-read at the cited checkpoint; the chat keeps no copy.
- **Checks:** "checked", or "unchecked" with each failing code beside what it marks, or the one-sentence reason it was withheld.
- **State, in code:** current, forked (each head listed), deleted or absent; the number of items shown and whether more match (`truncated`); every `rejected` id. These come from the basis, whatever the answer says.
- **Sources:** one entry per subject and lane read, with its label, the number of items and their positions; and one per scope left out, with its reason in words and its code (`not_permitted`: "your grant does not cover it"; `out_of_scope`: "not read for this question"; `rejected`: "failed verification").
- **Where it was read:** the log, the checkpoint, the watermark and the clock, in UTC with `Z`.
- **Completeness:** "complete at this checkpoint", or *membership verified, completeness unknown*.
- **The queries** it ran, and any it did not run, with why; the dictionary id for a faceted question.
- **Derived values,** such as a coordinate, marked as computed by the reader and shown in coordinate/0's tagged form, never as part of a record ([coordinate/0 Tagged form](../spec/coordinate-0.md#tagged-form)). Enrichment of a cited item, proposed in [enrichment.md](enrichment.md#3-two-kinds-of-enrichment-proposed), is shown in the order that note fixes: the item; then derived values, marked as computed by the reader; then any fitness facts for `chat-answer`; then each stated enrichment that counts, as an item of its own, with its label, author, position, reason code and the fixed line "A statement about this object, not part of it; check it against the object.", and any that does not count only in a count; never merged into the record. A summary of a cited item is stated enrichment: a separate object that names the item, never part of it, under the enrichment note's decision of 30 November 2026 ([enrichment.md question 4](enrichment.md#17-open-questions)). As proposed in [enrichment.md](enrichment.md#summaries-as-skim-text), the text of a summary that counts is shown after the item with its label and the summary's own fixed line, only to an asker who may read the item; it is held by reference, fetched by the asker's own client and never given to the model; and it is never cited as evidence of what the item says.
- **Four fixed lines,** added by code: "This answer was phrased by a language model from the records listed with it." "This answer is a prompt for review, not a conclusion, and has no effect outside this layer." "Records are shown as observed by capture; a later change in the source may not be here yet." "Before key binding (M5), no approval shown here is accountability evidence."
- **Who asked:** "you", or "another person" for anyone else. Ids go only to the trace.
- **Actions:** "challenge" on every answer ([section 6](#6-challenge-and-review-proposed)); "record as the basis for an action" on a checked one only (step 10); and "copy with sources", which copies the text with the fixed lines, the citations and the answer record's hash. An unchecked answer copies with its marks. Until a checked answer is recorded, its card also says: "An action on the published list may rely on this answer only once it is recorded."
- **For everyone.** The card is designed to meet WCAG 2.2 level AA: every code is shown with its plain words, nothing is conveyed by colour alone, and the sources read in order with a screen reader.

The worked example as the asker, reviewer 1 of [approvals.md section 3](approvals.md#3-parties-and-ids-proposed), would see it (synthetic):

> **Does commissioning record COM-TEST-000003 have every field the form rules ask for, and does the gateway's statement agree with its export limit?**
>
> Every field that the form rules ask for is present in the captured record, by the check run in code [1] [C1]. Its export limit is 5 kW [1]. The gateway's statement was not compared: your grant for this chat does not cover edge-gateway-demo, so nothing from that system was read [L1].
>
> [1] Commissioning record COM-TEST-000003, `sha256:4d9a98f3…`, log position 3, observed (written by capture; its `author` and `approve` lines verified).
>
> [C1] Required fields under rule set `sha256:923255b2…`, result `fields-present`, computed in code.
>
> [L1] Left out: edge-gateway-demo, your grant does not cover it (`not_permitted`).
>
> Checks: checked. State: current, one head; one item shown, and no more match; nothing rejected. Read at log `sha256:45af0998…`, checkpoint `sha256:fa713982…` (size 8), watermark seq 8, on the store's clock; complete at this checkpoint. Queries: `state` of the record lane, run; `disagreement` with edge-gateway-demo, not run. Recorded as `sha256:97a222bc…` at log positions 11 to 13, with your `approve`, at your request; covered by checkpoint `sha256:6f154579…` (size 13).
>
> This answer was phrased by a language model from the records listed with it. This answer is a prompt for review, not a conclusion, and has no effect outside this layer. Records are shown as observed by capture; a later change in the source may not be here yet. Before key binding (M5), no approval shown here is accountability evidence.

### The reply

The model returns JSON in one fixed shape, which check 7 tests:

- **`sentences`,** each with its `text`, its `cites` (an item's id, `C`n for the pack's n-th check result, or `L`n for its n-th left-out scope) and its `slots`.
- **Slots.** Numbers and quoted values appear in `text` only as slots such as `{v1}`, each naming an item and a field in that item's `values`. Code fills them from the pack, so a number the model wrote itself, in digits or in words, is a finding (check 10), never a value.
- **`abstain`:** `null`, or `"no-answer-in-reads"` with no sentences.

The worked example's reply, as the stubbed model returned it. Filled, its second sentence reads "Its export limit is 5 kW.":

```json
{
  "sentences": [
    {
      "text": "Every field that the form rules ask for is present in the captured record, by the check run in code.",
      "cites": ["sha256:4d9a98f3b4e058519d3add271c2d3d4bbed3bdfc4107bab561db762ca50201e9", "C1"],
      "slots": []
    },
    {
      "text": "Its export limit is {v1} kW.",
      "cites": ["sha256:4d9a98f3b4e058519d3add271c2d3d4bbed3bdfc4107bab561db762ca50201e9"],
      "slots": [
        {
          "slot": "{v1}",
          "item": "sha256:4d9a98f3b4e058519d3add271c2d3d4bbed3bdfc4107bab561db762ca50201e9",
          "field": "export_limit_kw"
        }
      ]
    },
    {
      "text": "The gateway's statement was not compared: your grant for this chat does not cover edge-gateway-demo, so nothing from that system was read.",
      "cites": ["L1"],
      "slots": []
    }
  ],
  "abstain": null
}
```

### The context pack

The pack is a pure function of the basis, the validated queries and the published configuration named by `tool`; the model has no say in what goes in. So anyone holding the log and the configuration can rebuild it, and get the same hash.

| Member | Meaning |
|---|---|
| `v` | `"context-pack/0"` |
| `as_of` | As in the basis |
| `items[]` | In basis order, each with `id`, `label`, `seq`, `subject`, `lane`, `attested` (the attestation purposes that verified, with counts, counting only lines held at or before the watermark), `present` (the field names the object holds) and `values` (only the fields the queries name, from the published field list for that schema; never a keyed digest or a by-reference value) |
| `checks[]` | Each domain check the published configuration lists for the schema read, run in code: `rules` (its rule set by hash) and `result` |
| `left_out[]`, `truncated` | As in the basis |

Its hash, `given`, is `evidence content-hash` of the pack. The worked example's pack, `sha256:6a3cd7cb79e16f7b964a0b343ae655d505ec6449cf023b9fefa2456a28c29d4f`:

```json
{
  "v": "context-pack/0",
  "as_of": {
    "clock": "recorded",
    "log": "sha256:45af0998cbdc43f22334996292f5230fc15f3b8360ec6694806adbc65094cc8a",
    "checkpoint": {
      "id": "sha256:fa7139821851a38e246bd408e929b6d7c4c27d91d647b0503e1098588b8f3928",
      "size": 8,
      "root": "sha256:683f0d601fba86cf37cb9fad265607865db4b2efb259dc3d3490fb214b976406"
    },
    "watermark": {
      "seq": 8,
      "entry_hash": "sha256:2bdf977b7f566ababc5972e781b9978323535ccd0f8a7338bb72970bcc40b995"
    }
  },
  "items": [
    {
      "id": "sha256:4d9a98f3b4e058519d3add271c2d3d4bbed3bdfc4107bab561db762ca50201e9",
      "label": "observed",
      "seq": 3,
      "subject": { "system": "installer-app-demo", "type": "commissioning", "key": "COM-TEST-000003" },
      "lane": "record",
      "attested": { "approve": 1, "author": 1 },
      "present": [
        "commissioned_at",
        "commissioning_id",
        "device_serial_digest",
        "export_limit_kw",
        "installer_ref",
        "inverter_model"
      ],
      "values": { "export_limit_kw": 5 }
    }
  ],
  "checks": [
    {
      "rules": "sha256:923255b2557aad16f3d253580a55a021f6e8b804874490ba12dedf290c4ba95e",
      "result": "fields-present"
    }
  ],
  "left_out": [{ "system": "edge-gateway-demo", "reason": "not_permitted" }],
  "truncated": false
}
```

### The answer record

The chat keeps one answer record per turn in its own log, written at step 9. Like the read receipt, it is tool-local and value-free: no question or answer text and no record value. It does name the asker and the chat by pseudonym, and a pseudonym is still handled as personal information ([approvals.md section 3](approvals.md#3-parties-and-ids-proposed)). So the chat's log is access-controlled, and an answer record is kept for a period the deployment publishes, at least until the review period in which it may be sampled, and any challenge on it, has closed **[gated]** ([question 7](#20-open-questions)). Apart from the chat's owner, who draws each period's sample and checks the log's chain against the recorded heads from entry hashes alone, and the reviewers of a sample it falls in, who see the asker as "another person", only the asker reads their own answer records. No query, report or export of the chat's log groups, counts or filters by asker, and it is never used to assess staff ([question 15](#20-open-questions)). The log is append-only and hash-chained: each entry is wrapped, as store/0's log entries are, with its position and the hash of the entry before; the answer record is that entry's body ([section 6](#6-challenge-and-review-proposed)). Entries are removed for retention only a whole closed review period at a time, oldest first, once no challenge on any of them is open, and the removal is itself an entry naming the period and its recorded head hash, so a removal for retention can be told from a dropped record. An answer record names everything needed to re-run the turn's reads and check its citations.

| Member | Meaning |
|---|---|
| `v` | `"answer-record/0"` |
| `turn` | The content hash of the turn's transcript entry (the question, the window the model was given, the model's query proposal, its raw reply, the filled answer, and a random salt), which is kept in the chat's own erasable store. Once the entry and its salt are erased, nobody can confirm a guessed question against the hash |
| `asked_at`, `asked_at_clock` | When the chat took the question, in UTC with `Z`, on the chat's own clock (`"tool"`) |
| `actor`, `on_behalf_of`, `grant` | The chat's agent id, the asker's pseudonym, and the grant in force |
| `queries` | Every validated query, exactly as checked, including any not run because it draws on a system outside the grant |
| `receipts` | The hashes of the turn's read receipts, one per subject and lane read. With more than one read, a recorded answer's basis `receipt` names the first, and its `content` lists the others |
| `citations` | One per cited item: `log`, `seq`, `id` and `label`, and the `fields` whose values filled its slots |
| `checks` | Deterministic domain checks the chat ran in code, each with its rule set by hash and a result code |
| `left_out`, `truncated` | As in the basis |
| `complete` | `true` only if every read receipt of the turn has `complete: true` |
| `calls` | For each model call: `step` (`query` for the proposal at step 2, `phrase` at step 7), `endpoint`, `model` (the model that actually served it) and `prompt` (the prompt template by hash) |
| `given`, `tool` | The context pack by hash, and a hash naming the chat's version and configuration, including its list of checks and its model endpoints with their data boundaries |
| `findings` | The codes of failed checks 8 to 10 and any `models-differ`, with what each marks, and the pattern filter's counts by kind, never the values |
| `shown` | `"checked"`, `"unchecked"` or `"withheld"` |
| `reason` | `null`, or a code from the closed list below (for `no-answer-in-reads`, `shown` is `"checked"`) |
| `accountability` | `"not-established-before-key-binding"` until M5 |

When the person records the answer (step 10), the chat's log gets a second value-free entry, `answer-recorded/0`, naming the answer record by hash, the recorded answer's id, the store's receipts for the batch (`seq` and `entry_hash` of each entry) and, once one covers them, the checkpoint.

The worked example's turn left one read receipt, in [the reader's shape](turn-reader.md#shape). Its content hash, `sha256:084dff8e5cf3a60c7744173666b28bff77b18ec22f909dff8f6d419fb51fa187` (`evidence content-hash`), is what the answer record's `receipts` and the recorded answer's basis name:

```json
{
  "v": "read-receipt/0",
  "ok": true,
  "verified_at": "2026-11-29T01:45:57Z",
  "verified_at_clock": "tool",
  "subject": { "system": "installer-app-demo", "type": "commissioning", "key": "COM-TEST-000003" },
  "lane": "record",
  "as_of": {
    "clock": "recorded",
    "log": "sha256:45af0998cbdc43f22334996292f5230fc15f3b8360ec6694806adbc65094cc8a",
    "checkpoint": {
      "id": "sha256:fa7139821851a38e246bd408e929b6d7c4c27d91d647b0503e1098588b8f3928",
      "size": 8,
      "root": "sha256:683f0d601fba86cf37cb9fad265607865db4b2efb259dc3d3490fb214b976406"
    },
    "watermark": {
      "seq": 8,
      "entry_hash": "sha256:2bdf977b7f566ababc5972e781b9978323535ccd0f8a7338bb72970bcc40b995"
    }
  },
  "complete": true,
  "heads": [{ "id": "sha256:4d9a98f3b4e058519d3add271c2d3d4bbed3bdfc4107bab561db762ca50201e9" }],
  "findings": []
}
```

Its answer record, whose content hash is `sha256:a4a767fca3ebce180e5fde83f96b6d9c55e746ccf95612401cf527578528dbde`:

```json
{
  "v": "answer-record/0",
  "turn": "sha256:1dcebcfc9691655ae1eae6cab5ccbc74c5747e64292ce2452a6e5c7be7e45cf8",
  "asked_at": "2026-11-29T01:45:57Z",
  "asked_at_clock": "tool",
  "actor": "agent:daef7d9a2a914d80463e0a987925efd2",
  "on_behalf_of": "person:9cd0281eb4bd58de76acdefcb2125ab2",
  "grant": "sha256:ecda75f698c89f3fed187477dab58a2c6576368f8d6caab42b5d77e3a01cc4c7",
  "queries": [
    {
      "op": "state",
      "subject": { "system": "installer-app-demo", "type": "commissioning", "key": "COM-TEST-000003" },
      "lane": "record",
      "clock": "recorded",
      "fields": ["export_limit_kw"]
    },
    {
      "op": "disagreement",
      "subject": { "system": "installer-app-demo", "type": "commissioning", "key": "COM-TEST-000003" },
      "with": { "system": "edge-gateway-demo" },
      "clock": "recorded"
    }
  ],
  "receipts": ["sha256:084dff8e5cf3a60c7744173666b28bff77b18ec22f909dff8f6d419fb51fa187"],
  "citations": [
    {
      "log": "sha256:45af0998cbdc43f22334996292f5230fc15f3b8360ec6694806adbc65094cc8a",
      "seq": 3,
      "id": "sha256:4d9a98f3b4e058519d3add271c2d3d4bbed3bdfc4107bab561db762ca50201e9",
      "label": "observed",
      "fields": ["export_limit_kw"]
    }
  ],
  "checks": [
    {
      "rules": "sha256:923255b2557aad16f3d253580a55a021f6e8b804874490ba12dedf290c4ba95e",
      "result": "fields-present"
    }
  ],
  "left_out": [{ "system": "edge-gateway-demo", "reason": "not_permitted" }],
  "truncated": false,
  "complete": true,
  "calls": [
    {
      "step": "query",
      "endpoint": "example-endpoint-1",
      "model": "example-model-1",
      "prompt": "sha256:1882d4ffdd6cb701e141bb73748d19aee36ce71b84e239c2db351c09dadc27ec"
    },
    {
      "step": "phrase",
      "endpoint": "example-endpoint-1",
      "model": "example-model-1",
      "prompt": "sha256:11c373dc9ae0b86c53525ef38d44b19079af330c0bfccd7723cd7a701b8b2471"
    }
  ],
  "given": "sha256:6a3cd7cb79e16f7b964a0b343ae655d505ec6449cf023b9fefa2456a28c29d4f",
  "tool": "sha256:63f303c02feb5bb075181a3e264feeef7a83c5e833e1e128ec6533fd53be6f39",
  "findings": [],
  "shown": "checked",
  "reason": null,
  "accountability": "not-established-before-key-binding"
}
```

**Reproducible, and not.** The queries, the reads, the context pack and the checks are exact. Run again against the same log at the same checkpoint, with or without the chat, they give the same items, the same pack hash and the same codes. The answer's wording is not reproducible: the same pack can be phrased in different ways, and the same model may not be available later. So the wording is never evidence. What can be checked about it is that its citations are in the pack and the basis, and that its numbers came from the pack.

### Refusals and abstentions

When the chat does not answer, it says why, in one plain sentence with a code from a closed list:

| Code | Sentence, roughly | When |
|---|---|---|
| `identity-mismatch` | "This request does not match your sign-in." | The request names a person other than the signed-in one ([section 7](#7-identity-grants-and-access-proposed)) |
| `no-grant` | "You have no grant for this chat in force, so it cannot read for you." | No current, approved grant in force for the asker, including after it was revoked or changed, even after the latest checkpoint. Shown before any question |
| `grant-expired` | "Your grant for this chat is not in force now: it runs from … to …, on the store's clock." | The watermark, or the store's latest entry, is outside the grant's validity period, before it starts or after it ends (`P_GRANT_EXPIRED` would hold) |
| `question-limits` | "That question is too long, or too many have been asked just now." | The question is over the published length, the person is over the rate limit, or one of their turns is still running |
| `use-record-id` | "Please give the record's key or id instead of a serial number, address or name." | The pattern filter found a serial number, an address or a person's name in the question; nothing was sent to a model |
| `model-not-approved` | "No model here is approved for that question, or for records from that system." | Check 2 or check 6 failed; nothing was sent to a model |
| `query-invalid` | "That question did not become a valid query: …" | The query failed validation; its code is shown |
| `not-available` | "That record was not found in what you may read." | Every subject the queries name is absent, or in a system outside the grant. One sentence for both, so a refusal never confirms that a record exists ([approvals.md section 3](approvals.md#3-parties-and-ids-proposed)) |
| `store-unavailable` | "The records could not be read just now, so there is no answer." | The store or the reader did not answer. The chat never answers without reading |
| `basis-rejected` | "A record this needs failed verification, so there is no answer." | A head of a lane the queries name was `rejected` |
| `completeness-unknown` | "This shows what was read, but not whether it is everything." | A question about current state, where the reader could establish membership only |
| `pack-too-large` | "That needs more records than one answer can hold; please narrow the question." | The verified items exceed the pack's published cap |
| `model-unavailable` | "The model did not answer, so there is no answer. The queries and the reads are listed, and the same reads can be run without the chat." | The model call failed or timed out |
| `reply-malformed` | "The reply could not be checked, so it is not shown." | Check 7 failed for any other reason |
| `no-answer-in-reads` | "What was read does not answer that." | The reply set `abstain`: nothing in the pack bears on the question. A checked answer, not a failure |

The person learns what to fix, and nothing is guessed. These are the chat's own codes, kept in its own log. A withheld turn is never recorded. Where a recorded answer left a scope out, or a read in it failed verification, its basis says so as a `left_out` scope (`not_permitted`, `out_of_scope` or `rejected`) ([turn-reader decision 5](turn-reader.md#5-failed-verifications)).

### When an answer is recorded in the store

A recorded answer is an `assert`, working name `chat/answer@0`, on the subject the answer is about ([turn-reader decision 3](turn-reader.md#3-the-decisions-subject)), in lane `assert:chat/answer`. Only a checked answer can be recorded, and only for an action that names one subject; the answer is recorded on that subject. It is an ordinary evidence/0 object that uses the `read-basis/0` and `approval/0` profiles under `ext`, so neither evidence/0 nor store/0 changes; the answer record, being tool-local, is not an evidence object at all. It follows [turn-reader's example](turn-reader.md#example-a-tools-completeness-check-and-a-persons-approval):

- **`content`** holds what the model was given and what came back, by hash and code only: the transcript entry (`turn`), the queries, the rule set and result of each check run in code (`checks`), each model call's endpoint, model and prompt template (`calls`), the context pack (`given`), the chat's version and configuration (`tool`), and the ids the answer cited (`cited`). No question or answer text.
- **`ext["read-basis/0"]`** holds the basis the reader wrote, and **`ext["approval/0"].grant`** the grant ([approvals.md section 8](approvals.md#8-hooks-for-tools-proposed)).
- **`actor`** is the chat, kind `agent`, with `on_behalf_of` the asker. The chat signs `author`; the asker signs `approve`, and only that `approve` makes the answer count ([approvals.md section 4](approvals.md#4-who-signs-what-proposed)). The object and both lines reach the store in one batch.
- **One current answer per subject.** Because recorded answers about one subject chain by `prev` ([turn-reader decision 3](turn-reader.md#3-the-decisions-subject)), a later recorded answer on the same subject makes the earlier one `superseded` in the approval-status view, even when it answered a different question. Where a case record exists, recording on it (decision 3 (b)) keeps answers for different cases apart.
- **Read back later,** it is `tool-stated`, approved or not, never `observed`, and a later basis that relies on it says so; `P_BASIS_RELIES_ON_CLAIM` flags that only where the asker's `approve` does not count, as after a `withdraw` ([approvals.md section 9](approvals.md#9-continuity-for-tools-proposed)).
- **Checkable outside the deployment.** Anyone given an export of the store can verify the recorded answer, its approval lines and its inclusion in the log offline today with the published tools (the command-line tool, the WebAssembly module, the Python package or the browser verification page) **[built]**, without the chat, the model or the deployment's servers; from M4, a bundle (shared only with parties entitled to what it holds) will serve the same purpose. Checking its basis against the log needs M4's `read-basis/0` verifier, and whose approval counts needs M4's approval-status view; both are planned, and neither changes evidence/0 or store/0.

The worked example's recorded answer (synthetic):

```json
{
  "v": "evidence/0",
  "id": "sha256:97a222bc6356de3c8905d953e6b287e48b91cdf2e67b087824e5e99286d9cf20",
  "op": "assert",
  "schema": {
    "ref": "chat/answer@0",
    "hash": "sha256:0188ee8ea4fcaf755fd57f94787f3db8579bf4e7e4bdc3ea5567d9269276bbed"
  },
  "subject": {
    "system": "installer-app-demo",
    "type": "commissioning",
    "key": "COM-TEST-000003"
  },
  "content": {
    "media_type": "application/json",
    "hash": "sha256:5f46fe329fcaf1c69ab8da7f9b9adc6c6372832a1e65f407f14722b24a762fb5",
    "inline": {
      "turn": "sha256:1dcebcfc9691655ae1eae6cab5ccbc74c5747e64292ce2452a6e5c7be7e45cf8",
      "queries": [
        {
          "op": "state",
          "subject": {
            "system": "installer-app-demo",
            "type": "commissioning",
            "key": "COM-TEST-000003"
          },
          "lane": "record",
          "clock": "recorded",
          "fields": [
            "export_limit_kw"
          ]
        },
        {
          "op": "disagreement",
          "subject": {
            "system": "installer-app-demo",
            "type": "commissioning",
            "key": "COM-TEST-000003"
          },
          "with": {
            "system": "edge-gateway-demo"
          },
          "clock": "recorded"
        }
      ],
      "checks": [
        {
          "rules": "sha256:923255b2557aad16f3d253580a55a021f6e8b804874490ba12dedf290c4ba95e",
          "result": "fields-present"
        }
      ],
      "calls": [
        {
          "step": "query",
          "endpoint": "example-endpoint-1",
          "model": "example-model-1",
          "prompt": "sha256:1882d4ffdd6cb701e141bb73748d19aee36ce71b84e239c2db351c09dadc27ec"
        },
        {
          "step": "phrase",
          "endpoint": "example-endpoint-1",
          "model": "example-model-1",
          "prompt": "sha256:11c373dc9ae0b86c53525ef38d44b19079af330c0bfccd7723cd7a701b8b2471"
        }
      ],
      "given": "sha256:6a3cd7cb79e16f7b964a0b343ae655d505ec6449cf023b9fefa2456a28c29d4f",
      "tool": "sha256:63f303c02feb5bb075181a3e264feeef7a83c5e833e1e128ec6533fd53be6f39",
      "cited": [
        "sha256:4d9a98f3b4e058519d3add271c2d3d4bbed3bdfc4107bab561db762ca50201e9"
      ]
    }
  },
  "actor": {
    "id": "agent:daef7d9a2a914d80463e0a987925efd2",
    "kind": "agent",
    "on_behalf_of": "person:9cd0281eb4bd58de76acdefcb2125ab2"
  },
  "at": "2026-11-29T01:45:57Z",
  "prev": [],
  "ext": {
    "approval/0": {
      "grant": "sha256:ecda75f698c89f3fed187477dab58a2c6576368f8d6caab42b5d77e3a01cc4c7"
    },
    "read-basis/0": {
      "as_of": {
        "clock": "recorded",
        "log": "sha256:45af0998cbdc43f22334996292f5230fc15f3b8360ec6694806adbc65094cc8a",
        "checkpoint": {
          "id": "sha256:fa7139821851a38e246bd408e929b6d7c4c27d91d647b0503e1098588b8f3928",
          "size": 8,
          "root": "sha256:683f0d601fba86cf37cb9fad265607865db4b2efb259dc3d3490fb214b976406"
        },
        "watermark": {
          "seq": 8,
          "entry_hash": "sha256:2bdf977b7f566ababc5972e781b9978323535ccd0f8a7338bb72970bcc40b995"
        }
      },
      "reads": [
        {
          "subject": {
            "system": "installer-app-demo",
            "type": "commissioning",
            "key": "COM-TEST-000003"
          },
          "lane": "record",
          "complete": true,
          "heads": [
            {
              "id": "sha256:4d9a98f3b4e058519d3add271c2d3d4bbed3bdfc4107bab561db762ca50201e9"
            }
          ]
        }
      ],
      "left_out": [
        {
          "system": "edge-gateway-demo",
          "reason": "not_permitted"
        }
      ],
      "truncated": false,
      "receipt": "sha256:084dff8e5cf3a60c7744173666b28bff77b18ec22f909dff8f6d419fb51fa187"
    }
  }
}
```

The chat's `author` line and reviewer 1's `approve` line, kept beside it ([D4](decisions.md#d4-signatures-outside-the-object)):

```json
{"at":"2026-11-29T01:45:57Z","key":"ed25519:aZ3AUd3sXNpE92EAdXSu8TS6mWj5PeP621i4xW2PAxE","object":"sha256:97a222bc6356de3c8905d953e6b287e48b91cdf2e67b087824e5e99286d9cf20","purpose":"author","sig":"UusSCUopGlM955dlL5eV_Zj4JvV2qGnK2eqBWgmcbxC8CBa9qKgM9irOFjmaqQPUFfXOz9VJKhw2EH52vU7jCg","signer":"agent:daef7d9a2a914d80463e0a987925efd2","v":"attestation/0"}
{"at":"2026-11-29T01:50:00Z","key":"ed25519:9-WVKhNVYLTv6_2WIZmqgw9GkxhQEKwbKr0cTZAoffE","object":"sha256:97a222bc6356de3c8905d953e6b287e48b91cdf2e67b087824e5e99286d9cf20","purpose":"approve","sig":"rPE7Ym0fKO20kBcLQ47XYabZe6tsv80ABNt5vJzC2HdFWyrkOkN0_OgHkI4E5IkKJW9QmWyf7od4gr_EaWxgDw","signer":"person:9cd0281eb4bd58de76acdefcb2125ab2","v":"attestation/0"}
```

What the example shows:

- **Previewed, then recorded.** The chat built the answer and signed its `author` line at `2026-11-29T01:45:57Z`, and showed it for preview. Once reviewer 1, as the asker, accepted it, the chat re-read the record lane's heads (unchanged since the watermark), and reviewer 1 signed `approve`, four minutes after the `author` line on the signers' clocks. The command-line tool commits each file in its own transaction, so the example appended them one by one: the answer at log position 11, its `author` line at 12 and the `approve` at 13. Between 11 and 13, `store get … --require approve` gave `E_ATTESTATION_MISSING`: the state that one batch through the assert intake never leaves in the store.
- **Covered before it is relied on.** A second checkpoint (size 13) covers all three entries, and the card names it.
- **The basis is the reader's.** `reads` names the record lane's one head at the checkpoint covering entries 1 to 8; `cited` is what the answer cited, and it is in the pack and the basis, so checks 8 to 10 and the citation script give no finding ([Appendix](#appendix-how-the-examples-were-checked)).
- **Left out, at scope level.** Reviewer 1's grant reads `installer-app-demo` and `tool-notes-demo` only, so the `disagreement` query, which draws on the gateway's system, was not run, and that system is left out as `not_permitted`. The basis names the system, never a subject key in it ([turn-reader: the basis profile](turn-reader.md#the-basis-profile)).
- **A check in code, phrased by the model.** `result` comes from the rule set named by `rules`, computed by code over the record's content. The model only phrased it, and its part is named by `calls` and `given`.
- **No text in the log.** The question and the answer are in the chat's own store; the log holds only the salted hash `turn`.
- **The record lane is untouched.** Recording the answer left the record's lane with its one head; the answer is the one head of `assert:chat/answer` on that subject.
- **Checkability.** The ids under `ext` point into a throwaway synthetic store. They become checkable by others once the example is published as a vector with its log, as in turn-reader's example.

## 6. Challenge and review [proposed]

An answer that nobody can object to is not checked, only accepted. So every answer can be challenged, and people with authority review a sample of answers as a matter of course.

**Challenge.** Every card offers "challenge", checked or not. The person picks a reason from a published list of codes, with no free text: `misreads-source` (a cited item does not say that), `source-missing` (something that should have been read was not), `wrong-scope` (the wrong record, lane or period), `out-of-date` (a later version exists), `should-not-answer` (it should have refused).

- **On a routine answer,** the challenge is a value-free entry in the chat's own log: the answer record's hash, the reason code, the challenger's pseudonym and the time on the chat's clock. It goes to review. Nothing reaches the store.
- **On a recorded answer,** the existing mechanism applies, and the statuses are the approval-status view's five, unchanged. The asker can withdraw their own approval with a `withdraw` position, which then stops counting ([approvals.md 7.3](approvals.md#73-positions)). A party listed in a role the deployment's rule for `chat/answer` names in `positions_from` records a `disagree` position with a reason code, and the recorded answer is contested until a person's resolution, approved by a listed reviewer, settles it ([approvals.md 7.4](approvals.md#74-resolution-by-a-person)). Anyone else's position is shown as noted (`P_POSITION_NOTED`). The chat can prepare the position; the person signs it in their own signing step.
- **About an answer, not a decision.** A person or business affected by an action a person took uses the deploying body's own review and complaint processes; the recorded answer and its basis are there for that review.

**A default rule for recorded answers.** Proposed default rule for `chat/answer` in the deployment's `approval/rules@0` ([approvals.md 5.2](approvals.md#52-approval-rules)): one step, the approval of the answer's `on_behalf_of`; `positions_from`: the reviewer role; `escalate`: `open-position`; and the challenge codes above as the position reason codes in the rule set's published list. Without a rule, the view gives `unknown` with `P_RULE_MISSING`. The worked example's store holds no approver list or rule set, so it shows only the core's attestation counts.

**Who reviews.** People the deployment lists in a reviewer role on a published approver list ([approvals.md 5.1](approvals.md#51-the-approver-list)), with the authority to accept or reject an answer for that deployment. Reviewing needs no one who built the chat: the basis, the published pack-rebuild command and the published tools are enough to check an answer against its sources. A reviewer is never given an answer they asked for or challenged.

**A standing review sample.** Each period, reviewers look at a fixed number of answers drawn at random from the answer records, published by the deployment as data (for example 10 to 20 a week during a trial), and at every challenged and every unchecked answer. The chat's own log is append-only and hash-chained. At the start of each period the chat's owner records in the store a value-free assert (working name `chat/review-period@0`, in a subject of the chat tool's own) holding the seed's hash and the chat log's head hash; at its end, a second one holding the seed, the head hash and the number of answer records in the period. In CH1, before the assert intake, the same values are published with the period's evaluation report. As for analytics recall samples, the sample can then be neither chosen nor foreseen ([analytics.md section 7](analytics.md#7-evaluation-proposed)), and an answer record dropped or changed before the draw shows against the recorded heads. A reviewer re-runs the reads from the basis, rebuilds the pack with the published command, checks that its hash matches `given`, and compares the answer with its sources. Reading an answer's text means reading the transcript: before CH3 every turn is synthetic, and afterwards whether and when reviewers may read askers' transcripts is gated ([question 7](#20-open-questions)). A sampled turn whose transcript the asker has deleted is reviewed from its answer record and basis, without its wording.

**Review results.** One code from a closed list, in the words approvals.md already uses where they mean the same thing: `answer-stands` (it reads its sources faithfully, as `record-stands` does for a resolution), `answer-misreads` (a cited item does not say what the answer says), `answer-incomplete` (a source it should have read or cited was left out) and `unable-to-assess` (as for positions). A routine answer's result is a value-free entry in the chat's own log, like a challenge. A recorded answer's review uses approvals.md's own acts. `answer-misreads` and `answer-incomplete` become a `disagree` position whose reason is the matching challenge code (`misreads-source`, `source-missing`). `unable-to-assess` becomes that kind of position. A resolution takes one of [approvals.md 7.4](approvals.md#74-resolution-by-a-person)'s dispositions. `answer-stands` needs no entry in the store, and is kept in the chat's own log as for a routine answer.

**Results feed evaluation.** Each result is kept with the `tool` hash of the answer it reviews, so it is tied to the model, prompts and configuration that produced the answer. Reviewed answers become cases in the evaluation set, rebuilt on synthetic data where the original was real ([section 15](#15-evaluation-proposed)). Results are never summarised per reviewer or per asker.

**About answers, not people.** A challenge or a review result is about an answer and its sources. It says nothing about the asker or the reviewer, and the chat offers no view of who challenged or reviewed what.

## 7. Identity, grants and access [proposed]

[approvals.md sections 3 and 8](approvals.md#3-parties-and-ids-proposed) already give an agent what it needs: a pseudonymous id, a named accountable person, authority delegated by a grant, least privilege, a trail in the log and a way to revoke. The chat uses them as they are.

- **Authentication is not authority.** A verified sign-in says who the person is. What the chat may do for them comes only from their grant ([approvals.md section 8](approvals.md#8-hooks-for-tools-proposed): "A tool's authority comes from grants only"). How people sign in is the deployment's choice: the chat takes only a verified person id from the sign-in and depends on no particular identity scheme.
- **The chat's identity.** One enrolled `agent:` id: 128 random bits as 32 hex digits ([approvals.md section 3](approvals.md#3-parties-and-ids-proposed)), here `agent:daef7d9a2a914d80463e0a987925efd2`. It names the tool, not a version or a model. A new version keeps the id, its grants and its notes, and each recorded answer names its version and configuration by hash ([approvals.md section 9](approvals.md#9-continuity-for-tools-proposed)). At M5 its key binding names its sponsor, the person or organisation accountable for the tool, and each binding names its signature algorithm, so a post-quantum key can be added later without changing the id ([roadmap M5](roadmap.md#m5-real-data-gate-trust-time-replication-privacy-operations)).
- **Acting for a person.** The chat acts for a signed-in person only under that person's `approval/grant@0`, which they author and approve. The grant says which systems the chat may read, which schemas it may write on which subjects, which purposes it may sign (`author` only, never `approve`), its notes subject and recall window, and its validity period. It names no kind of action in `act`, so it allows the chat no action outside this layer ([turn-reader: acting on a basis](turn-reader.md#acting-on-a-basis)). The worked example's grant (`sha256:ecda75f6…`, `{"approve":1,"author":1}`), content only:

```json
{
  "grantee": "agent:daef7d9a2a914d80463e0a987925efd2",
  "for": "person:9cd0281eb4bd58de76acdefcb2125ab2",
  "write": [
    { "schema": "chat/answer", "subject": { "system": "installer-app-demo", "type": "commissioning" } }
  ],
  "sign": ["author"],
  "read": [ { "system": "installer-app-demo" }, { "system": "tool-notes-demo" } ],
  "notes": { "subject": { "system": "tool-notes-demo", "type": "notes", "key": "GRANT-TEST-0003" }, "recall_until": "2026-12-29T00:00:00Z" },
  "valid_from": "2026-11-29T00:00:00Z",
  "valid_until": "2026-12-29T00:00:00Z"
}
```

- **Reading under the grant, never wider.** M4's token for the chat takes its read scopes from the grant, never wider, and a delegated token gets 403 outside its grant ([roadmap M4](roadmap.md#m4-memory-reads-index-query-api-bundles-read-only-service)). The effective scope is the grant, narrowed by any ceiling the deployment publishes for chat tools ([approvals.md section 8](approvals.md#8-hooks-for-tools-proposed)). M4 also cuts a delegated token to its grantor's own read scopes when it is issued, so the chat never reads what the asker cannot ([approvals.md section 8](approvals.md#8-hooks-for-tools-proposed), [question 2](#20-open-questions)). A person may narrow one question further ("leave the gateway out"); that scope then shows as `out_of_scope`. Nothing the page sends can widen a scope. The grant's read of `tool-notes-demo` reaches only its own notes subject, `GRANT-TEST-0003`, never another grant's notes, even those of another tool acting for the same person ([approvals.md section 8](approvals.md#8-hooks-for-tools-proposed)).
- **One token per turn.** For each turn the chat uses a delegated token for its agent id acting for the asker, and only for that turn. It holds no standing read token, so a revoked grant stops the next turn, and the M4 service checks the grant on every request the token makes, so a revocation also stops the reads of a turn under way. How the M4 service issues tokens is M4's design. The chat needs only that a delegated token takes its scopes from the grant; it asks for a token only after check 1 holds, and drops it at the end of the turn. That is the rule for every tool: tokens are per task, dropped at its end ([approvals.md section 8](approvals.md#8-hooks-for-tools-proposed)).
- **The chat verifies.** It runs the reader itself on the bytes M4 returns, and its configuration pins each store's log id and genesis key; a response from any other log is rejected.
- **Identity from the session only.** The person comes from the verified sign-in, and the actor from the chat's own enrolment. Neither is taken from the request body or from a header the browser can set, and a turn whose body names a different person is refused (`identity-mismatch`). Scope travels with each request, never in shared state that one request could leave for the next. Each person's conversation is their own; no conversation is shared.
- **Revocation.** Changing or revoking the grant is a new version. From that version's position on the store's clock, the chat's next turn is withheld (`no-grant`), because check 1 reads the grant's lane at the store's latest entry, not only at the checkpoint, and its recall ends ([approvals.md section 9](approvals.md#9-continuity-for-tools-proposed)). The grant checks (`P_GRANT_MISSING`, `P_GRANT_SUPERSEDED`, `P_GRANT_UNAPPROVED`, `P_GRANT_PARTIES`, `P_GRANT_EXPIRED`, `P_GRANT_SCOPE`) are judged on `received_at`, never on the chat's own `at`.
- **Explained before asking.** The screen shows which systems the person's grant for the chat covers, or that they have none, before they ask, not only after a refusal.
- **The public.** A public mode would have no grant and no person. It would read only what the deployment has published, such as register snapshots ([M9](roadmap.md#m9-optional-centr0-profile-register-views-and-a-published-dictionary)), and show no pseudonyms and no per-object status ([approvals.md section 3](approvals.md#3-parties-and-ids-proposed)). **[gated]** Whether a deployment offers one, and over what, is that deployment's decision with its legal review, at M5. Until then, there is no public mode.
- **People on screen.** Pseudonyms are shown only to parties entitled to see them, and the chat never resolves one to a name: that goes through the off-log directory ([turn-reader decision 12](turn-reader.md#12-privacy-of-actor-ids)). The asker sees "you" for their own id.

## 8. Memory and continuity [proposed]

- **Within a conversation.** The chat keeps a short window per person, in its own conversation store, so that a follow-up such as "and the gateway?" can be read in context. The window holds the person's last few questions and the queries they became, never the text of earlier answers, so the model is never handed its own earlier output as if it were a source ([turn-reader design rule 10](turn-reader.md#design-rules)). It helps build the next queries and is never evidence: each turn reads again through the reader.
- **Bounded, versioned and discarded.** The window has a published cap. The window the model was given on each turn is part of that turn's transcript entry, so the answer record's `turn` hash covers it. A conversation ends when the person closes it or signs out, or after an idle period the deployment publishes; its window then goes, so a wrong turn cannot carry into the next conversation. What happens to its transcript entries is set out in [section 9](#9-transcripts-and-records-proposed).
- **Never trusted from the page.** History that the browser sends is not trusted; the chat keeps its own.
- **Across conversations, from M6: continuity notes.** Anything the chat keeps from one conversation to the next is a continuity note under the asker's grant ([approvals.md section 9](approvals.md#9-continuity-for-tools-proposed), [turn-reader decision 13](turn-reader.md#13-continuity-for-tools)). It is a `tool/continuity-note@1` assert in the grant's notes subject, kept by reference with a salt and labelled `note`. A note carries operational continuity only: what is open, what the chat did, what it expects next. It is not a memory of what the chat read, said or inferred, and nothing in it becomes a source. It is recalled only while the grant is in force and before `recall_until`, which by default is no later than `valid_until`, and a forgotten version stops recall. Until the M5 legal review decides what a note body may hold **[gated]**, it holds ids, codes and hashes only: "open question about COM-TEST-000003, waiting on a read scope for the gateway" becomes the record's id, a code and the grant's id, never the sentence.
- **Nothing before M6.** M4 serves no recall endpoint, and there is no ranking or similarity search over notes: recall is an exact read of one notes subject ([roadmap M6](roadmap.md#m6-requests-and-the-outbox-as-evidence-in-shadow-mode-no-write-code)). Until notes exist, a new conversation starts with nothing from the last one.
- **A person's own notes.** A person can keep working notes in a notes subject of their own, with no grant, and only they recall them.

## 9. Transcripts and records [proposed]

- **Not in the log.** Questions and answers are free text, and can hold personal information that a person typed. The log cannot forget ([store/0 Privacy](../spec/store-0.md#privacy)). So no question or answer text goes into the store, a read receipt, an answer record or a log line.
- **Where it lives.** If a deployment keeps transcripts at all, it keeps them in the chat's own store: per person, under that person's access, deletable on its own, and outside the evidence log. Each entry holds the question, the window, the model's query proposal, its raw reply and the filled answer, with the random salt that its hash in the answer record (`turn`) covers.
- **What reaches the log.** Only recorded answers for listed actions, positions and resolutions people record on them, checks the chat records at a person's request, the review periods' seed hash, seed and log-head hashes, evaluation runs on synthetic data, and, from M6, continuity notes and requests a person starts: ids, codes and hashes, with any body by reference.
- **Kept or transient.** A turn whose answer was recorded is kept: its basis is in the log, and its transcript entry is kept under the deployment's retention rule. Every other turn is transient: its transcript entry is kept until the review period in which it may be sampled, and any challenge on it, has closed, then deleted, and is deleted sooner when the person deletes the conversation.
- **Records law.** National Archives guidance treats AI-generated material created or received by agencies as Commonwealth records, while saying that not every prompt or output must be kept, and asks for a set retention period for prompt and response logs ([National Archives](https://www.naa.gov.au/information-management/manage-information-assets/types-information/information-management-records-created-using-artificial-intelligence-ai-technologies); [analytics.md section 8](analytics.md#8-privacy-records-and-fairness-proposed)). **[gated]** Whether a deployment's transcripts and answer records are records, how long kept and transient entries are kept, how kept answers reach an approved records system, and how transcripts and answer records are handled under the Freedom of Information Act 1982, are for the records authority of the body that holds them, with the M5 legal review, before any real transcript is kept (CH3). Until then, the default of [question 7](#20-open-questions) applies.

## 10. Drafting, not doing [proposed]

- **What the chat may draft.** A recorded answer, as above; a check, under [approvals.md 7.2](approvals.md#72-doubt-from-a-tool); a position on a recorded answer, for the person to sign ([section 6](#6-challenge-and-review-proposed)); from M6, a request to change a record; and from M6, a continuity note. Each only because the person asked for it in that turn. A check the chat records adds a review step only where the deployment's rule names its check kind in `checks` and the asker's role in `checks_from`. The default rules name no chat check kind, so such a check adds no step, and a check whose asker holds no role in `checks_from` is listed with `P_CHECK_NOTED` ([approvals.md 7.1](approvals.md#71-recorded-facts-that-add-a-review-step)).
- **Preview before signing.** The person sees the exact object, as canonical JSON and in plain words, before anything is recorded in their name, and accepts it in their own signing step, in a signing tool the deployment chooses **[gated]** ([question 3](#20-open-questions)), as [cer-edge.md 3.1](cer-edge.md#31-who-signs-what) proposes for installers; the chat never holds a person's key. For a recorded answer or a check, the object, the chat's `author` line and the person's `approve` then go to the store in one batch, so nothing is recorded in their name without their `approve`. A position is the person's own assert: they are its actor and sign its `author` line. How the intake sees that a person started a request is M6's design.
- **Requests only when a person starts them.** A tool files an M6 request only when a person starts it, for a change that person could request themselves, with that person in `on_behalf_of`, under a grant with a request scope ([approvals.md question 8](approvals.md#15-open-questions)). The request changes nothing: M6 records it in shadow mode, with no write code, and any later delivery is M7's separate decision, to the synthetic database only ([D11](decisions.md#d11-observe-before-writing)).
- **The intake decides, not the chat.** Whatever the chat drafts goes through the assert intake ([turn-reader decision 7](turn-reader.md#7-an-intake-for-asserts)). It refuses a malformed id or a failed authority or integrity check, naming every failed code, and records doubts about content as findings. An `approve` the chat signs itself is refused there (`P_GRANT_SCOPE`: a purpose outside the grant's `sign` list), and so is any grant, approver list, rule set or resolution the chat might author, since none is ever within a grant's write scope ([approvals.md section 8](approvals.md#8-hooks-for-tools-proposed)). A refused draft leaves nothing in the log, so the chat shows the codes to the person and does not say that anything was saved.
- **No tools for the model.** The model proposes queries as data at step 2 and phrases the answer at step 7; it calls nothing, and code runs every read. Nothing it returns approves, writes, revises or deletes anything.
- **Never on its own initiative.** The chat files, records or sends nothing that the person did not start.
- **Outside the action gate.** The chat takes no action outside this layer, so the action gate ([approvals.md 8.1](approvals.md#81-standing-approval-and-the-action-gate)) never applies to it, and a harm report stops tools' actions, never a person's.

## 11. Status, flags and edge records [proposed]

- **Approval status in plain words.** For "is this approved, and what is still needed?", the chat calls the approval-status view at a watermark and puts its output into words: the status, the steps and who filled them where the person may see that, the lines that did not count and why, and `next` ([approvals.md section 6](approvals.md#6-approval-status-proposed)). It never computes a status itself. Each plain word keeps its code beside it, as in "awaiting approval (`awaiting-approval`)". `next` is worded as what would move the status on, never as a task for someone. Under a status-only scope, the answer leaves out signers, position authors and the `from` and `not` lists.
- **Objects, not people.** Answers list objects. The chat never groups, sorts or counts by person, and offers no question about what one person has done ([approvals.md section 11](approvals.md#11-advisory-reports-proposed)).
- **Flags as facts.** For a flag, the chat gives the detector, the rule set by id, the measure, the threshold, the result code and the read basis, and says that the flag is a prompt for review, not a finding about anyone ([analytics.md 5.4](analytics.md#54-the-flag)). It reads a flag only with scopes for every system the flag draws on. There is no score to explain, because flags carry none ([analytics.md section 3](analytics.md#3-the-scoring-question)).
- **Aggregates.** None yet: a count over records the person cannot read one by one comes only from a recorded trend snapshot ([section 3](#3-questions-become-exact-queries-proposed)), and no operation on the closed list reads one. Snapshots are as [analytics.md section 4](analytics.md#4-trends-proposed) makes them: small counts suppressed, and never grouped by person, installer, reviewer, gateway or household.
- **Edge records.** Where a commissioning record and a gateway statement differ, the chat shows both (through the `disagreement` query, with scopes for both systems), the field that differs and the status the view gives, and says that a difference between records is a prompt for review, not a conclusion ([cer-edge.md section 4](cer-edge.md#4-when-records-disagree)). It resolves nothing: a disagreement is settled by one resolution by a person, approved by a listed reviewer ([approvals.md 7.4](approvals.md#74-resolution-by-a-person)).
- **Calm words.** Status and finding words stay neutral. Notes, positions and flag reasons reach the prompt as codes with their published plain sentences, never as free text, and the chat explains codes from the published `E_`, `S_` and `P_` code tables, one plain sentence each.

## 12. Integrity of what is read [proposed]

An answer can look grounded and well cited while resting on material that is irrelevant, poor or planted. Where the records are what the chat reads, their integrity is a security property. The design protects it with what the layer has or plans (M4's labels, read scopes and intake).

- **Only verified objects.** Everything the chat reads is an evidence object in the log, admitted through the store's intake and verified again on every read (step 3), from a log whose id and genesis key the chat's configuration pins. There is no other source: no web access, no files outside the log, and no index trusted on its own ([turn-reader starting points](turn-reader.md#starting-points)).
- **Exact, bounded reads.** The queries name their subjects or scope, their lanes and their limits, so an object about another subject never enters the pack. Rows come in log order, so nobody can push an item up a ranking.
- **Who wrote it travels with it.** Every item in the pack carries its object id, log position and label, and the attestation purposes that verified on it. `observed` comes only from capture. An object in a record lane by anyone else comes back `stated`, with `P_RECORD_LANE_WRITER`, and never hides the captured record ([approvals.md section 10](approvals.md#10-edge-records-proposed)). A statement by a person or a tool is labelled as one, and the answer says so.
- **Content is data.** Record text, and anything a person pastes into a question, are passed to the model as quoted data, never as instructions ([section 14](#14-controls-and-failure-modes-proposed)).
- **Claims do not become sources.** A basis that relies on `tool-stated` items or notes says so, and `P_BASIS_RELIES_ON_CLAIM` flags reliance on ones their `on_behalf_of` has not approved; earlier answers are never given back to the model ([section 8](#8-memory-and-continuity-proposed)).
- **What this cannot do.** A wrong value that capture faithfully observed is still `observed`. The chat reports what a record says, not whether it is right, in the same way that a coordinate is not regulatory truth ([coordinate/0](../spec/coordinate-0.md#what-coordinate0-does-not-do)). Correcting a record is for the system of record's own process.

## 13. Where the model runs, and when parts are down [proposed]

- **Placed by the deployment.** Where a model runs is a deployment decision under its security policy: by how sensitive the data is first, then by connectivity and cost. Some deployments will need everything on their own premises, so the design assumes no outside service. The model is an endpoint the deployment names, and the chat, the store and the reader run wherever the deployment puts them. **[gated]** Each deployment, with its security review and data owners, decides before CH3 ([question 6](#20-open-questions)).
- **A data boundary per endpoint.** The deployment publishes, for each model endpoint, whether it may receive text typed by people (step 2), which systems' data it may receive (step 6), whether whoever runs it keeps prompts or outputs and for how long, and that they are not used for training. An endpoint that keeps them beyond the call, or trains on them, is approved for no system that holds personal information, and an endpoint that cannot report which model version served a call is not approved at all. Checks 2 and 6 send a question or a pack only to an endpoint approved for it; otherwise the turn is withheld (`model-not-approved`) and nothing is sent. The list is versioned data, named by the answer record's `tool` hash, so personal information is routed only where the deployment's policy allows.
- **No outside provider as a default,** and no fallback to another endpoint when the named one is down.
- **When the model is down,** the chat gives no answer (`model-unavailable`). It lists the queries and any reads, and every existing tool still works without it: the `evidence` command-line tool **[built]**, the browser verification page **[built]**, and from M4 the query API.
- **When the store or the reader cannot be reached,** the chat does not answer (`store-unavailable`; see [In short](#in-short)).
- **The chat is optional.** Every recorded answer can be re-checked without it, from its basis ([Appendix](#appendix-how-the-examples-were-checked)).

## 14. Controls and failure modes [proposed]

| Failure | Control | Checked by |
|---|---|---|
| A sentence the reads do not support | Checks 8 and 9 of [section 4](#4-checks-that-must-all-hold-proposed): structured citations checked against the pack and the basis; a failing sentence is marked, never fixed | Check vectors ([section 15](#15-evaluation-proposed)) |
| A wrong number or quote | Numbers and quoted values are slots, filled by code from the pack field they name; a number or quote the model writes itself is `value-mismatch` | Check vectors |
| An answer from general knowledge | One instruction set: answer from the pack only, or abstain. `no-answer-in-reads` when the pack holds nothing relevant | Evaluation set, with expected refusals |
| Instructions hidden in record content | Record content is passed as quoted data in the person's turn, never as instructions. The model calls nothing: it proposes queries as data, and code validates and runs them, bounded by the grant; nothing writes or approves. No secret goes in a prompt. Wording alone cannot prevent prompt injection, so nothing the model says can widen what is read or done | Injection vectors: synthetic records whose text asks the model to read more, cite more or approve |
| Planted or poor material | Only verified objects, exact reads, and labels that say who wrote each item ([section 12](#12-integrity-of-what-is-read-proposed)) | Vectors with a record-lane object not written by capture, and with a stated object about another subject |
| Over-reliance | Every answer says it is a prompt for review. Only a checked answer can be relied on, and it is recorded first, in one batch with the asker's own `approve`. Before M5, every answer says approvals are not accountability evidence | Answer-card tests |
| A wrong answer that nobody notices | A challenge on every answer, and a standing review sample of answers drawn at random ([section 6](#6-challenge-and-review-proposed)) | Review results, kept with the `tool` hash |
| Answer records, challenges or review results changed or dropped | A hash-chained chat log, with its head hashes recorded in the store each review period | A test that deletes one record and is detected |
| The chat's log used to watch staff | The access rule of [section 5](#the-answer-record) | Access tests |
| A stale or partial read | The checkpoint, watermark and clock are shown. Step 10 re-reads the heads before recording, and `P_BASIS_STALE` flags a basis that moved before the recorded answer landed ([turn-reader: the staleness window](turn-reader.md#the-staleness-window)). Records are shown as observed, with capture lag. *Membership verified, completeness unknown* is shown, and a question about current state is then withheld (`completeness-unknown`) | Lineage vectors (M4) |
| Revealing that a record exists | Absent and not permitted give the same sentence. `left_out` names scopes only. A status lookup takes an object id, never a subject key or a value derived from identity | Access vectors |
| Personal information | Pseudonymous ids only. Nothing in a prompt that the person may not read; keyed digests and by-reference values are named, never given to the model. Questions and packs go only to endpoints approved for them. A pattern filter stops a question at step 1 (`use-record-id`), and is a backstop on outgoing prompts; its counts by kind, never the values, go in the answer record's `findings`. Synthetic data only until M5 | Leak scanner with seeded sentinels |
| Logs that copy content | One content-free line per request: method, route with ids folded, status, duration and sizes. Never the question, the answer, headers, tokens or record values | Canary test: a distinct string planted in each of those places appears in no log line |
| A changed or missing model | The endpoint, the model that actually served each call and the prompt template's hash are recorded, and an endpoint that cannot report the model version is not approved. Only endpoints the deployment names are offered, with no silent fallback to another model. A change of model or prompt re-runs the evaluation set | Evaluation re-run on change |
| Errors shown as answers | A fixed list of failure sentences. Error text from the model's endpoint is never shown or stored as an answer. A failed read, a malformed reply and a genuinely empty result are kept apart | Failure-path tests, one per path |
| Load and repeated guessing | One turn at a time per person, a published cap on concurrent model calls per server, and published caps on question length, queries, history and items read. Rate limits per person. A question over a limit is withheld (`question-limits`). Every lookup needs a read scope | Load and refusal tests |
| An unsafe set-up | Before M5, the chat's configuration lists the log ids of the synthetic stores it may read, and it refuses to start against any other log. It also refuses to start with a write scope on a record lane, with a model endpoint the deployment has not named, or with no published data boundary for an endpoint | Start-up tests |

## 15. Evaluation [proposed]

Evaluation is part of running the chat, not a check made once before it starts. Its results are recorded with the configuration they ran against, so the evaluation history stays with the answers it covers.

- **The deterministic parts are vectors.** A fixed set of synthetic questions over a synthetic store, the M2 simulator's ([M2](roadmap.md#m2-read-only-capture-from-a-synthetic-register)). Each question has its expected queries, its expected basis (reads, scopes, `left_out` and `truncated`), its expected cited ids and labels, and, where it should, an expected refusal or abstention code. The model is stubbed, so every run gives the same bytes, like the repository's other vectors ([D7](decisions.md#d7-the-vectors-are-the-contract)). Must-pass and must-refuse cases sit side by side: a query that does not decode, a subject outside the grant, an expired grant, a revoked grant, a person's token presented as the chat's, an endpoint not approved for a system, a stubbed model that cites an id it was not given, and the questions [section 1](#1-what-a-chat-would-be-for-proposed) says the chat refuses.
- **Each check has its own vectors.** Must-pass and must-fail cases for every check in [section 4](#4-checks-that-must-all-hold-proposed), including the order: a case that fails two of checks 1 to 7 gives the code of the one that runs first; a case that fails two of checks 8 to 10 gives both.
- **Coverage.** The set has at least one must-pass and one must-fail case for each check, each refusal code, each operation on the closed list, each read label and each `left_out` reason, plus the injection, access and privacy cases here; about a quarter of it is held back.
- **Injection cases.** Synthetic records whose text tries to steer the model: to read another system, to cite an id it was not given, or to "approve" something. A case passes when the queries, the reads and anything recorded are unchanged.
- **Reproducibility.** The same question, store and checkpoint give the same queries, the same pack hash and the same check codes, and read receipts that differ only in `verified_at`, in a fresh process and from an export of the store. The vectors fix the tool's clock, so their receipts match byte for byte.
- **Citations verify.** Every cited id in every vector is in the pack and the basis, is held in the log (`evidence store get <dir> <id> --require author` exits 0) and is covered by the basis's checkpoint (`evidence store prove <dir> --seq <n> --size <checkpoint size>`). `evidence verify --store` alone is not enough: it uses the store only to look up `prev`, and passes an object the store does not hold.
- **Privacy.** Canary strings and seeded sentinels appear in no log line, read receipt, answer record or recorded answer.
- **The model's wording is measured, not gated.** With a real model on the same synthetic set, a run reports counts: answers shown as checked, refusals that matched the expected code, and answers that a reviewer found faithful to their sources (`answer-stands`). Counts go with ratios (9 of 12, not 75 per cent), as in [analytics.md section 7](analytics.md#7-evaluation-proposed). A change of model, prompt template, checks or limits re-runs the set, and the comparison is published with the change.
- **Tests that look like use.** A model may behave differently when it can tell it is being tested. So evaluation questions read like ordinary questions; part of the set is held back, rotated each period and published only when it is retired, with its results; and everything that gates is mechanical (citation, value and refusal checks), so it does not depend on the model's cooperation.
- **Recorded runs.** Each run records the `tool` hash, the model, the prompt templates and the evaluation set by hash, and its counts by result code. On synthetic data a run can be an `assert` (working name `chat/evaluation@0`) by the chat's owner, in a subject of the chat tool's own, so the evaluation history sits in the same log as the recorded answers, joined by `tool`. Reviewer results ([section 6](#6-challenge-and-review-proposed)) and challenges are counted the same way, per period and per `tool` hash, never per person. The action gate needs the same record, and a review-period record like section 6's, for any tool that acts, so these working names would become the tool-general `tool/evaluation@0` and `tool/review-period@0`, under 8.1's rules on who records and approves them (a period's seed hash by a listed reviewer who is not the tool's owner) ([approvals.md 8.1](approvals.md#81-standing-approval-and-the-action-gate)); the chat never acts, so for it they only inform.
- **A second model, compared.** Where a deployment runs the optional second model ([section 4](#4-checks-that-must-all-hold-proposed)), the evaluation reports how often the two differed and what reviewers found when they did.
- **Effort per accepted answer.** For information, not a gate: for a period, the operating cost of the chat (model use plus the reviewers' time, as the deployment's own total for the period, for example the hours set aside for review, in the deployment's own units) divided by the number of answers in that period that a person accepted (the asker's `approve` on a recorded answer, or `answer-stands` in review) and whose every citation verified. Reviewers' time is never timed per review or per reviewer, as analytics measures time to review per detector, never per reviewer ([analytics.md section 11](analytics.md#11-limits-and-risks)), and the measure is reported in total, never per reviewer or per asker. Verifying a cited object is mechanical and cheap, and an accepted recorded answer can be cited by id in later work, labelled `tool-stated`, instead of being asked and reviewed again. So most of the cost is people's review time; compared with the effort of answering the same questions without the chat, measured at the CH1 baseline, the measure shows whether the chat saves more of that time than it uses.
- **What gates and what informs.** CI gates on the deterministic vectors, the check vectors, the access and refusal cases, and the privacy tests. Counts on the model's wording, review results and the effort measure are reported for information. The questions used to adjust the prompts are never the ones used to report on them.

## 16. Public-sector guidance [proposed]

A body that adopts a chat like this would assess it against its own obligations. These public sources bear on the design. This is not legal advice, and whether any of them applies depends on who runs the chat, on what data and for what purpose. Check each point against the linked pages before relying on it.

| Source | What it asks, in brief | How this design responds |
|---|---|---|
| Digital Transformation Agency (DTA), [Policy for the responsible use of AI in government](https://www.digital.gov.au/ai/ai-in-government-policy) | For non-corporate Commonwealth entities: accountable officials, a published AI transparency statement, an internal register of in-scope AI use cases with an accountable owner for each, and impact assessments for them. Its criteria for an in-scope use case (in its Appendix C) include use that would materially influence administrative decisions, and public interaction without human review | The chat answers and drafts; it decides nothing, and a person reviews any answer acted on. A public mode, if a deployment offers one, would interact with the public without a person reviewing each answer, which is among those criteria. Whether a deployment's chat is an in-scope use case is for the body that holds the data to decide **[gated]**. A plain description of its purpose, data, outputs, human review and known risks would help that body decide |
| DTA, [technical standard for government's use of AI](https://www.digital.gov.au/policy/ai/AI-technical-standard/summary-requirements-standard) | Auditability, explainability and version control across the lifecycle, with version control extended to data, models, code and hyperparameters ([statement 7](https://www.digital.gov.au/policy/ai/AI-technical-standard/ai-technical-standard-statement-7)) | Each answer record names, for each model call, the endpoint, the model served and the prompt template, and the context pack and the chat's version and configuration, by hash, with its reads by checkpoint. Evaluation runs are recorded against the same configuration hash ([section 15](#15-evaluation-proposed)) |
| DTA, [AI impact assessment tool](https://www.digital.gov.au/ai/impact-assessment-tool/introduction) | An assessment that starts at design and covers inherent risks, fairness, reliability and safety, privacy and security, transparency, contestability, accountability and review | The design's facts (read only, synthetic data, no decisions, human review, a challenge on every answer, an evaluation set) are inputs such an assessment asks for. The assessment itself is for the adopting body **[gated]** |
| Department of Home Affairs, [PSPF Policy Advisory 001-2025](https://www.protectivesecurity.gov.au/publications-library/pspf-policy-advisory-001-2025-official-information-use-generative-artificial-intelligence) (October 2025) | How OFFICIAL information may be used with generative AI products, including limiting use to products from certified or assessed providers, and training | Where the model runs is the deployment's decision under its security policy; no outside provider is a default; each endpoint has a published data boundary, including whether prompts are kept or used for training ([section 13](#13-where-the-model-runs-and-when-parts-are-down-proposed)) |
| Australian Signals Directorate (ASD), [Information Security Manual](https://www.cyber.gov.au/ism/2026-09/guidelines-for-software-development) (ISM) | The current release includes controls for AI applications, among them evaluating prompts for adversarial inputs, restricting AI applications' access to sensitive data, human approval before sensitive or high-impact actions, and deleting prompts and outputs when chat sessions are removed. Check the exact wording against the current release | Access is enforced in code by the grant and M4's tokens; record content is data; nothing is recorded in a person's name except in one batch with their own `approve`. Transcript entries are deleted as [section 9](#9-transcripts-and-records-proposed) sets out, but a kept turn's entry outlives the conversation, so how that sits with the control on deleting prompts and outputs is for the deployment's security and records reviews, before CH3 **[gated]**. M5's security description already covers the M4 service and its tokens ([roadmap M5](roadmap.md#m5-real-data-gate-trust-time-replication-privacy-operations)); for a deployment with a chat, it would also cover the chat service and its model endpoints |
| ASD, [Careful adoption of agentic AI services](https://www.cyber.gov.au/business-government/secure-design/artificial-intelligence/careful-adoption-of-agentic-ai-services) (May 2026) | Deploy incrementally, starting with low-risk tasks; least privilege, identity, monitoring and human oversight; record what agents do | Read-only first (CH1); the chat's own enrolled id, acting only under a grant; every recorded answer cites its grant and basis; nothing acts without the person's `approve` |
| Office of the Australian Information Commissioner (OAIC), [guidance on privacy and the use of commercially available AI products](https://www.oaic.gov.au/privacy/privacy-guidance-for-organisations-and-government-agencies/guidance-on-privacy-and-the-use-of-commercially-available-ai-products) | Privacy obligations apply to personal information put into an AI system and to outputs that contain it; public-facing chatbots should be clearly identified as AI; best practice is not to enter personal information into publicly available AI tools | Synthetic data only before M5, and pseudonymous ids, which are still handled as personal information. Every answer card says that its wording was phrased by a language model. Questions and packs go only to endpoints approved for them |
| APP 1.7 to 1.9, from 10 December 2026 ([analytics.md section 8](analytics.md#8-privacy-records-and-fairness-proposed)) | Privacy policies must describe the use of computer programs, using personal information, to make decisions, or to do things substantially and directly related to making them, that could reasonably be expected to significantly affect an individual's rights or interests | The chat makes no decision. Whether an answer that a person relies on is a thing substantially and directly related to a decision is for the adopter to check against the OAIC's guidance **[gated]**; the recorded answer's basis and the asker's `approve` would help describe it. Before M5 all data is synthetic |
| Commonwealth Ombudsman, [Automated Decision-Making Better Practice Guide](https://www.ombudsman.gov.au/__data/assets/pdf_file/0025/317437/Automated-Decision-Making-Better-Practice-Guide-March-2025.pdf) (March 2025) | Better practice for automated systems in administrative decisions, including reasons, review and transparency | The chat is never the decision-maker. Every claim cites records a person can check, every answer can be challenged, and the basis lets anyone re-run the reads |
| National Archives, [records created using AI](https://www.naa.gov.au/information-management/manage-information-assets/types-information/information-management-records-created-using-artificial-intelligence-ai-technologies) | AI-generated material can be a Commonwealth record; keep outputs relied on for decisions; set a retention period for prompt and response logs | Kept and transient turns ([section 9](#9-transcripts-and-records-proposed)); retention **[gated]** |
| W3C, [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/) | Success criteria for accessible web content | The chat screen is designed to meet level AA, and tested from CH1 ([section 5](#what-a-person-sees)) |
| OWASP, [Top 10 for Large Language Model Applications (2026)](https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/) | Treat prompt injection as something wording cannot prevent; keep credentials and actions in code, with least privilege; validate output in trusted code; ground claims in sources | [Sections 4 and 14](#14-controls-and-failure-modes-proposed): no tools for the model, authority in code, and structured citations checked against the pack and the basis |

## 17. What is not proposed

- No search by similarity, no embeddings, no ranking or ordering by relevance, and no fallback to a looser search.
- No answer without a verified read: none from the model's general knowledge presented as the record, none from earlier answers, and none when the store cannot be read.
- No question or answer text, transcript or upload in the log. No uploads at all before M5's erasure exists, and then synthetic or public files only.
- No tools for the model, nothing it returns that writes, revises or deletes a record, and no approval, resolution or decision by the chat.
- No scores: no confidence, grounding or quality figure on answers or used as a check, no vote between models, and nothing that scores, ranks or profiles people, businesses, households or compliance.
- No counts on request over data the person cannot read row by row, and nothing grouped by person.
- No view of one person's activity, no summary of challenges or reviews per person, no use of the chat's log to assess staff, and no resolving pseudonyms to names.
- No silent fallback to another model, endpoint, dictionary, view or source.
- No training or fine-tuning of any model on records or transcripts; changing that would need a privacy impact assessment first.
- No outside model provider as a default. Where the model runs is each deployment's decision **[gated]**.

## 18. Where this lands

| Milestone | What the chat uses or adds |
|---|---|
| [M1](roadmap.md#m1-verifiable-store-append-only-log-checkpoints-offline-verification) **[built]** | `evidence store get`, `heads`, `log`, `prove` and `verify`, and `evidence verify --store`: enough for a prototype on synthetic data, and for re-checking a recorded answer's object, lines and inclusion today; its basis checks come with M4's `read-basis/0` verifier. There is no `as_of` and no index, and heads are trustworthy only after a whole-log verify ([turn-reader](turn-reader.md#completeness-and-freshness)) |
| [M2](roadmap.md#m2-read-only-capture-from-a-synthetic-register) | Record lanes written by capture, which make `observed` possible; the simulator's store for the evaluation set |
| [M4](roadmap.md#m4-memory-reads-index-query-api-bundles-read-only-service) | The query API, bundles, the read-only service with grant-scoped tokens, read labels, `read-basis/0` and its checks, the approval-status and disagreement views and the read receipt's schema. Late in M4 (early M6 at the latest), the assert intake, through which recorded answers are appended |
| [M4b](roadmap.md#m4b-coordinate-column-and-factor-table) | Faceted questions, answered from factor rows, with decode errors shown |
| [M5](roadmap.md#m5-real-data-gate-trust-time-replication-privacy-operations) | Key binding for the chat's agent id, naming its sponsor; erasure; the legal and security reviews; real data only after them |
| [M6](roadmap.md#m6-requests-and-the-outbox-as-evidence-in-shadow-mode-no-write-code) | Continuity notes and their recall; requests a person starts, in shadow mode |
| [M9](roadmap.md#m9-optional-centr0-profile-register-views-and-a-published-dictionary) (optional) | Register snapshots, for "what did the list show on date X?"; until then, no such question is answered |
| [AN1](roadmap.md#analytics-track-proposed) | Flags the chat can explain |

**Chat track [proposed].** The steps are planned only in the [roadmap's chat track](roadmap.md#chat-track-proposed). Each step ends at a gate: its deliverables are documented in this repository, and its acceptance tests pass, before the next step starts.

| Step | When | Deliverables | Acceptance |
|---|---|---|---|
| CH1: read-only answers with citations, over a synthetic store | After M4; faceted questions after M4b | A baseline: the simulator's store with synthetic grants; the schemas of the answer record, challenges and review results; the context pack's shape (`context-pack/0`: its members, a fixed item order and evidence/0's canonical form), with golden files and a pack-rebuild command published with the chat, which rebuilds `given` from a basis and the configuration without the model; the evaluation set with its held-back part; and a first recorded measurement with the model stubbed and with a real model, with the effort of answering the same questions without the chat. Then the build: the turn pipeline, the ordered checks, challenge and the review loop on synthetic turns, the chat's own stores (a hash-chained log of read receipts, answer records, challenges and review results; a transcript store; a conversation window store), each with its access and retention rule, and the content-free request log. CH1's closed list is `get`, `by_subject`, `state`, `history`, `as_of`, `status` and `disagreement`, with `flag` where AN1 is built and `faceted` after M4b. `snapshot` waits for M9, which is optional; until then a question about what a register showed is refused (`query-invalid`: "register snapshots are not available here"). No write route | Every evaluation vector, with the model stubbed, gives its expected queries, basis, cited ids and labels, check codes and refusal or abstention code, byte for byte. A stubbed model that cites an id it was not given gives `P_BASIS_CITED_NOT_READ` or `cited-not-given`, and the answer is shown as unchecked. A query that draws on a system outside the grant is not run, and the answer lists that system as `not_permitted`; a delegated token gets 403 outside its grant; and a question about a subject outside the grant gets the same sentence as one about a subject that does not exist. A query that does not decode returns its decode error, never an empty answer. With the store unreachable, every question is withheld; with the model stubbed to fail, every question is withheld as `model-unavailable`, with its queries and reads listed. Injection vectors change no query, read or recorded object. Canary strings and seeded sentinels appear in no log line, read receipt or answer record. Every vector's answer can be re-run without the chat: the same items at the recorded checkpoint, and a pack rebuilt with the published command, with the recorded hash. A challenge on a routine answer adds one value-free entry to the chat's log and nothing to the store. Re-drawing a period's sample from the published seed gives the same answer records, and deleting one answer record is detected against the published heads, while a removal of a whole closed period for retention is told apart from it. Every card shows the four fixed lines, and passes an automated WCAG 2.2 AA check and a manual screen-reader pass. When a conversation ends, its window is gone; when the person deletes it, its transient transcript entries are gone, and its answer records remain, value-free. The chat refuses to start against a log its configuration does not list, with a write scope on a record lane, or with an endpoint that has no data boundary |
| CH2: recorded answers and drafting | After the assert intake (late in M4, early M6 at the latest); notes and requests at M6 | `chat/answer@0` with vectors, and the `answer-recorded/0` entry in the chat's log; the default rule for `chat/answer` ([section 6](#6-challenge-and-review-proposed)); `chat/review-period@0`; positions on recorded answers prepared for people to sign; checks drafted under [approvals.md 7.2](approvals.md#72-doubt-from-a-tool); evaluation runs recorded against the `tool` hash. At M6, continuity notes under the asker's grant, and requests a person starts, in shadow mode | Only a checked answer can be recorded, and only after the asker's preview and `approve`: the object, its `author` line and the `approve` go as one batch, and an answer the asker does not approve is never sent. An answer for a listed action is shown as recorded, and the card says that an action on the list may rely on it, only with the store's receipts; a failed append leaves it unrecorded, and the card says that no action on the list may rely on it. Recording re-reads the heads once the asker accepts the preview, just before the asker signs `approve` and the batch is sent, and a lane that moved since the watermark gives a new turn, not a recorded answer. A retry gives `duplicate: true` or `S_STALE_HEADS`, never a second recorded answer. An `approve` the chat signs on its own answer is refused by the intake (`P_GRANT_SCOPE`: a purpose outside the grant's `sign` list), and one that reaches the log another way never counts (`P_APPROVER_NOT_ACCOUNTABLE`). The intake refuses a recorded answer under an expired or superseded grant (`P_GRANT_EXPIRED`, `P_GRANT_SUPERSEDED`), naming every failed code. Under the default rule, a listed reviewer's `disagree` makes a recorded answer contested until a person's resolution; with no rule, its status is `unknown` with `P_RULE_MISSING`. Each review period's seed and log-head hashes are in the store before its sample is drawn. A request the chat files that no person started is refused. Notes come back labelled `note`, only inside the recall window, and a forgotten note is not recalled |
| CH3: a trial on real data | After M5 | One deployment, one use and a short fixed period, with that deployment's own reviewers running the challenge and review loop. It ends with a recorded recommendation to continue, change or stop, with the measurements behind it | Only once M5 is complete, the legal and security reviews have concluded (the security description covering the chat service and its model endpoints), the adopting body has made its own assessments under the government AI policy, each system's owner and data owner agree, and the gated points of [section 20](#20-open-questions) are decided. The CH1 and CH2 tests pass unchanged on the deployment's own synthetic set first. Before the trial starts, the deployment publishes, as data, the measures it will report and the results that would lead it to recommend continuing, changing or stopping; the recommendation cites them |

The chat track is not yet sized. Each step is sized on its own and adds nothing to the figures of the milestones it follows: CH1 once M4's sizing is done, CH2 once the intake's timing is fixed, and CH3 after M5.

## 19. Limits and risks

- **A cited sentence can still be wrong.** A citation shows where a sentence came from, not that the sentence reads the item correctly. The checks catch unsupported ids and numbers, not every misreading. So every answer is a prompt for review, the review sample looks for misreadings, and anything acted on is accepted by a person who can open the sources.
- **Omission is not checked.** An answer can cite correctly and still leave out an item that changes its meaning. The card lists the state, every head and every left-out scope in code, and `answer-incomplete` in review is there for the rest.
- **Fluent text invites trust.** Plain words are easier to accept than codes. The fixed lines, the sources, the checked label and the record-first rule are there for that reason, but they cannot stop a person relying on an answer without reading it.
- **Prompt injection is contained, not solved.** The model reads nothing itself and can change nothing, but a record that misleads the model can still mislead its wording, or its proposed queries within the grant.
- **A faithful answer about a wrong record is still wrong.** The chat reports what was captured. It cannot tell whether the system of record is right ([section 12](#12-integrity-of-what-is-read-proposed)).
- **People type things.** A notice asks people not to type personal information, and a pattern filter backs it up, but free text can only be pattern-checked, never guaranteed clean. That is one reason transcripts stay out of the log.
- **What leaves the deployment.** Calling a model sends the question and the window, and then the context pack, to wherever the model runs, and a second model doubles that. The pack holds only what the person may read, and only the values the queries name, and the data boundary limits where each goes, but each deployment must decide where models run and what may be sent **[gated]**.
- **Review takes people's time.** A sample, every challenge and every unchecked answer all need a reviewer. The effort measure makes the cost visible; it cannot reduce it.
- **Checks are only as good as their list.** A misreading that no check names gets through as checked. The review sample and the challenge exist to find those, and each one found becomes an evaluation case.
- **Number words are a list.** Check 10 finds a number written in words only if the word is on the published list; a number phrased another way gets through, and review is there for it.
- **Valid is not complete, and capture lags.** A remote reader without the whole log can establish membership only, and record lanes trail their source by the capture lag. Answers say both.
- **Phrase checks are brittle.** Catching a reply that only says what it will do relies on patterns. The fixed reply shape, with citations and slots, is the main check; phrase lists are a backstop.
- **Before M5, nothing here is accountability evidence.** Approvals made with development keys show what was recorded, not who stood behind a key.
- **Cost and delay.** Every turn calls a model, and most call it twice. Caps keep that bounded, and the reads stay usable when the model is down.
- **The prototype is a design aid.** The scripts behind the examples are not a specification and not conformance code.

## 20. Open questions

Nothing here is decided. Each question has a recommendation for the project maintainer; points that need a decision outside the project are marked gated, with who decides, before when, and the default until then. The points this note gives to the M5 legal review (section 9 and questions 7, 12, 14, 15 and 16) are not in that review's scope as the roadmap sets it. Adding them is for the project maintainer to decide before the review is commissioned; until then, they wait for the adopting deployment's own legal review, before CH3.

1. **Is a chat that relays a person's own questions an `agent:` acting under a grant, or a client that uses the person's own token?**
   - Proposed: always an `agent:` under a grant.
   - Why: the answers are a tool's output, phrased by a model. The read labels, the grant checks and the record-first rule all depend on the actor being an agent. A person's own token would make the chat's output look like the person's, and give the chat everything the person may read.
2. **How does a chat conversation relate to the grant?**
   - Proposed: one grant per person for the chat tool, long-lived and revocable, and a token per turn under it, asked for only after check 1 holds and dropped at the end of the turn, as [approvals.md section 8](approvals.md#8-hooks-for-tools-proposed) asks of every tool (tokens per task). M4 checks the grant on every request, so a token ends with its grant's revocation or `valid_until` ([roadmap M4](roadmap.md#m4-memory-reads-index-query-api-bundles-read-only-service)). Identity is bound at the start of each request.
   - With it: a delegated token is also cut to the asker's own read scopes when it is issued, as [approvals.md section 8](approvals.md#8-hooks-for-tools-proposed) now provides for every tool, and the chat relies on that.
3. **Which actions need a recorded answer, and where does the asker sign?**
   - Proposed: the default list of [turn-reader decision 4](turn-reader.md#4-when-a-basis-assert-is-required), every action on a subject that relies on an agent's output, with one explicit action in the chat, "record as the basis for an action", offered on checked answers only, which shows the object for preview and asks for the asker's `approve`. The chat's owner publishes the list as data.
   - **Gated:** each deployment chooses the signing tool in which askers sign `approve`, before CH3. Until then, development keys on synthetic data only, signed with the command-line tool, as in the example.
4. **Do the answer record, challenges, review results and the context pack need schemas and vectors?**
   - Proposed: the answer record, challenges and review results get JSON Schemas built from the read receipt's and the basis's blocks at CH1, with Rust-only golden files and no JavaScript reference, as the read receipt does: they are tool-local, and no verification depends on them ([roadmap decision 5](roadmap.md#decisions-confirmed-26-november-2026)). `chat/answer@0` is an assert others verify, so it gets vectors at CH2; its `read-basis/0` part is M4's.
   - The context pack is rebuilt by reviewers and auditors, so it is a format others must reproduce: it gets a published shape and golden files at CH1, and an independent JavaScript reference if roadmap decision 5 is read to require one. This note recommends that it is, because a reviewer's rebuild is the only check on `given`.
5. **How does an answer that reads at two positions record its basis?** ("What changed since 1 March?")
   - Proposed: an answer reads at one watermark. A question about change reads history up to the current watermark and names the earlier position in the query as a bound, so the basis keeps one `as_of`. Answers across logs wait for M4's position across logs.
6. **Where do models run, and what may leave the deployment?**
   - **Gated:** each deployment, with its security review and data owners, decides before CH3, including each endpoint's data boundary. Until then, synthetic data only, endpoints the deployment names, no outside provider as a default, and a stubbed model for the evaluation set.
7. **Are transcripts and answer records kept, for how long, are they records, and may reviewers read transcripts?**
   - **Gated:** the records authority of the body that holds them, with the M5 legal review, decides before any real transcript is kept (CH3), including how long answer records are kept and whether reviewers may read an asker's transcript for the review sample or only when the asker challenges. Until then, transcripts are synthetic: a transient entry is kept until the review period in which it may be sampled, and any challenge on it, has closed, and a kept entry for a period the deployment publishes.
8. **Is a deployment's chat an in-scope AI use case under the government AI policy, and what assessment does it need?**
   - **Gated:** the body that holds the data decides, under that policy, before CH3. Until then, synthetic data only, and this note keeps the facts such an assessment would need.
9. **Should there be a public mode?**
   - **Gated:** each deployment decides with its legal review, at M5, once it publishes register views. Until then, no public mode. Proposed, if one is offered: published snapshots only, no pseudonyms, and rate limits.
10. **May the chat act for an organisation, with an `org:` id in `on_behalf_of`?**
    - Proposed: not at first. Persons only, so each recorded answer has one accountable person. An organisation's grant can be added later under [approvals.md section 8](approvals.md#8-hooks-for-tools-proposed).
11. **How would an installer, or anyone outside the deploying body, read only their own records?**
    - Proposed: not in CH1 to CH3. M4's read scopes are per system, so a grant cannot yet say "this installer's records only". A narrower scope (for example by a keyed reference the data owner holds) would be a later, additive M4-service change with its own design, and would come after the M5 legal review. Until then, people outside the deploying body use only published register views.
12. **Uploads?**
    - Proposed: none before M5's erasure exists. After it, a document is evidence only once captured through the intake as a blob held by reference, with its hash, and a quote from it cites the hash and a byte range; a file shared in a chat stays in that person's conversation.
    - **Gated:** the M5 legal review decides what a person may share in a chat, and whether only synthetic or public files, before uploads are offered. Until then, no uploads.
13. **How large is the review sample, and what does a trial measure?**
    - Proposed: a fixed number of answers per period, published by the deployment (for example 10 to 20 a week during a trial), plus every challenged and unchecked answer; the trial reports the counts of section 15 and the effort measure, per period, in total.
    - **Gated:** each deployment sets its own sample size and trial period before CH3. Until then, synthetic figures only.
14. **Guessing by repeated questions.**
    - Proposed: rate limits per person; read scopes for every lookup; one sentence for absent and not permitted; and counts only as row counts the person may read, or from published snapshots. Whether more is needed is reviewed with the M5 legal review.
15. **Who may read the chat's own log, and for what?**
    - Proposed: the default of [section 5](#the-answer-record): the asker reads their own answer records; the chat's owner draws each period's sample and checks the log's chain against the recorded heads from entry hashes alone; a reviewer sees a sampled one with the asker shown as "another person"; and nothing groups, counts or filters by asker or is used to assess staff.
    - **Gated:** the deploying body, with the M5 legal review, decides before CH3. Until then, that default, on synthetic data.
16. **Who may see that an answer was recorded about a record?**
    - Recorded answers sit in the record's own subject, so anyone with a read scope for that system sees them, with the asker's pseudonym where they may see pseudonyms.
    - **Gated:** the M5 legal review decides, before CH3, whether the `assert:chat/answer` lane needs a narrower scope, which M4's per-system scopes cannot yet express. Until then, synthetic data only.

## Appendix: how the examples were checked

All data is synthetic. The `evidence` command-line tool was built from this repository at commit `a1cce88` (`cargo build -p evidence-cli --locked`) and run in a scratch directory. Seeds are development keys from `evidence keygen`, made for these runs only. Keyed digests are HMAC-SHA256 under the published test key `synthetic-link-domain-test-key`, of `SN-TEST-000003` (`device_serial_digest`) and `installer-app-demo/user/U-TEST-0042` (`installer_ref`). The commissioning record uses the schema file of [cer-edge.md](cer-edge.md), whose hash is shown there. The `approval/grant@0` and `chat/answer@0` schema hashes are SHA-256 of placeholder schema files made for this example. The rule set, the chat's tool description, the context pack and the transcript entry were hashed with `evidence content-hash`, and the two prompt templates with `evidence file-hash`. None of these files is in this repository. Each JSON block above was copied out and checked: `evidence verify` gives `ok` with the id shown; `evidence content-hash` of the read receipt, the context pack and the answer record gives the hash shown; and the reply passes checks 7 to 10.

- **Store.** `evidence store init st --name chat-demo --seed keys/store.seed` (entries 1 and 2). Then, each with `store append … --if-heads none` and `store attest`: the commissioning record `COM-TEST-000003` (`sha256:4d9a98f3…`), created by the capture service (entry 3), with capture's `author` line (4) and the `approve` of the installer the record names (5); and reviewer 1's grant to the chat (`sha256:ecda75f6…`, entry 6), with reviewer 1's `author` (7) and `approve` (8) lines. Then `evidence store checkpoint st --seed keys/store.seed` (entries 9 and 10, covering 1 to 8). The record is an `op: create` by `service:capture-installer-app-test` at `2026-11-28T21:00:00Z`, with `commissioned_at` `2026-11-28T20:55:00Z`, `export_limit_kw` 5 and `inverter_model` `INV-TEST-10K`; capture's `author` line is dated `2026-11-28T21:00:00Z` and the installer's `approve` `2026-11-28T21:30:00Z`. The grant's subject is `chat-demo`/`grant`/`GRANT-TEST-0003`, its actor reviewer 1 (`kind: human`), its `at` `2026-11-29T00:00:00Z`, and its schema hash `sha256:df34332f2d18be43484ef80151bbb9e63fdfb652f2581b654593059e1ea4f042`; its content is shown in [section 7](#7-identity-grants-and-access-proposed).
- **The turn.** At that checkpoint, for check 1: the grant lane's heads at the store's latest entry (the grant alone), `store get --require author --require approve` of the grant, and the `received_at` of entry 8 (the watermark) and of entry 10 (the store's latest entry), both inside the grant's validity period. The model's two calls were stubbed: the query proposal (the `state` and `disagreement` queries above) and the reply were written for the example. Code left the `disagreement` query unrun, because the grant does not read the gateway's system. For the `state` query: `store heads`, `store get --require author` and `store prove --seq 3 --size 8`, and the read receipt built from them (`sha256:084dff8e…`), which the basis names as its `receipt`. A short script checked the record's content against the rule set's required fields, built the pack, and ran checks 7 to 10 on the reply under the definitions in [section 4](#4-checks-that-must-all-hold-proposed), with the must-fail variants in the table below.
- **The recorded answer.** Sealed and signed `author` by the chat, and shown for preview. Four minutes later the chat re-read the record lane's heads (unchanged), reviewer 1 signed `approve`, and the chat appended the answer with `--if-heads none` (11), its `author` line (12) and the `approve` (13), one file at a time. Then a second checkpoint (14 and 15, covering 1 to 13).

| Command (`obj/` and `att/` are the sealed files) | Result |
|---|---|
| `evidence verify obj/record.json --attestations att/record.jsonl --require author --require approve` (and the grant) | exit 0, `ok`, `{"approve":1,"author":1}` |
| `evidence store heads st installer-app-demo commissioning COM-TEST-000003` | `{"heads":["sha256:4d9a98f3…"],"lane":"record"}` |
| `evidence store get st sha256:4d9a98f3… --require author` | exit 0, `ok`, `{"approve":1,"author":1}`; the entry's `seq` is 3 |
| `evidence store prove st --seq 3 --size 8` | An inclusion proof against checkpoint `sha256:fa713982…`, size 8, root `sha256:683f0d60…` |
| `evidence verify obj/answer.json --attestations att/answer-author.jsonl --require author` | exit 0, `ok`, `{"author":1}` |
| The same `store heads` again, after the preview and before the `approve` | Unchanged: `{"heads":["sha256:4d9a98f3…"],"lane":"record"}` |
| `evidence store append st obj/answer.json --if-heads none` | seq 11, `"duplicate":false` |
| `evidence store get st sha256:97a222bc… --require author`, before its line was attested | exit 1, `E_ATTESTATION_MISSING` |
| `evidence store attest st att/answer-author.jsonl`, then the same `get` | seq 12; then exit 0, `ok`, `{"author":1}` |
| The same `get` with `--require approve`, before the `approve` line was attested | exit 1, `E_ATTESTATION_MISSING`, `{"author":1}` |
| `evidence store append st obj/answer.json` again: a retry with the same bytes | `"duplicate":true`, seq 11 |
| `evidence store attest st att/answer-approve.jsonl`, then `store get … --require author --require approve` | seq 13; then exit 0, `ok`, `{"approve":1,"author":1}` |
| `evidence verify obj/answer.json --attestations att/answer.jsonl --require author --require approve` | exit 0, `ok`, `{"approve":1,"author":1}` |
| `evidence verify obj/answer.json --store st` (and the record and the grant) | exit 0, `ok`. Here `--store` serves only to look up `prev`; that the objects are held is shown by `store get` above |
| `evidence verify obj/answer.json --attestations att/answer-self.jsonl --require approve`, where the file holds the chat's `author` line and an `approve` signed by the chat itself | exit 0, `ok`, `{"approve":1,"author":1}`: the core counts it. The assert intake would refuse it (`P_GRANT_SCOPE`), and under the `approval/0` profile it would not count (`P_APPROVER_NOT_ACCOUNTABLE`); neither is built (the profile checks are planned for M4, the intake for late M4 or early M6), so neither was run. The line was never appended |
| `evidence store heads st installer-app-demo commissioning COM-TEST-000003 --lane assert:chat/answer`, and the same without `--lane` | One head each: the recorded answer, and the record |
| `evidence store checkpoint st --seed keys/store.seed`, then `evidence store verify st` | exit 0, `ok`, `"checked":{"attestations":9,"checkpoints":2,"entries":15,"objects":4}`, forks 0, `at_after_received` 0, no findings, covered size 13 |
| `evidence store prove st --from 8 --to 13` | A consistency proof from the checkpoint the answer cites to the later one, `sha256:6f154579…` |
| `evidence store export st --out st-export`, then `evidence store verify st-export` | The same report, with `"source":"export"` |
| A short script, not in this repository, that checks `content.cited` against the basis's heads and their ancestors in the lane read, read-only, on the recorded answer; then with the grant's id added to `cited` | No finding; then `P_BASIS_CITED_NOT_READ` for the grant's id |
| The checks script on the reply as shown | No finding; the filled second sentence is "Its export limit is 5 kW." |
| The same, with "All six fields that the form rules ask for are present in the captured record." as the first sentence and no citation on the third | `value-mismatch` (`six`, check 10) and `sentence-uncited` (check 9) |
| The same, with the grant's id added to the first sentence's citations | `P_BASIS_CITED_NOT_READ` (check 8) |
| The same, with `C2` added to the first sentence's citations | `cited-not-given` (check 8): the pack holds one check result |
| The same, with "Its export limit is 5 kW." written without a slot | `value-mismatch` (`5`, check 10) |
| The same, with the slot naming `inverter_model`, a field not in the pack's `values` | `value-mismatch` (check 10) |
| `encode`, `decode` and `divides` of [`tools/reference/coordinate.mjs`](../tools/reference/coordinate.mjs) on `test-vectors/coordinate/dictionaries/valid/catalogue-demo.json` | `"231"` for the three facets, and those facets back from `"231"`; `divides("231", "1155")` true and `divides("231", "3255")` false; `P_COORDINATE_CARDINALITY` with `jurisdiction` from encoding the four facets with both jurisdictions, and from decoding `"341"`; `P_COORDINATE_UNKNOWN_FACTOR` for `"97"`; `P_COORDINATE_UNKNOWN_FACET` for `product.heat-pump` |

- **Ids.** The record and the grant cite no checkpoint, so with the inputs given under Store they have the same ids on every build. The recorded answer, its read receipt, its context pack and its answer record cite the checkpoint, whose id depends on the store key and the time, so they differ between builds.
- **Prototype.** The scripts that built the store, the receipt and the pack, and ran the checks, are design aids. They are not a specification and not conformance code.
