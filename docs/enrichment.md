# Enrichment of evidence objects (design note)

**Status:** draft for discussion, 30 November 2026. Design input for [M2](roadmap.md#m2-read-only-capture-from-a-synthetic-register) (field classes and normalisation), [M4](roadmap.md#m4-memory-reads-index-query-api-bundles-read-only-service) (reads, labels, views and the assert intake), [M4b](roadmap.md#m4b-coordinate-column-and-factor-table) (facets and factor rows), [M5](roadmap.md#m5-real-data-gate-trust-time-replication-privacy-operations) (real data, erasure and review) and the proposed [enrichment track](roadmap.md#enrichment-track-proposed). Nothing in it is built. On 30 November 2026 the project maintainer decided four of its [open questions](#17-open-questions), 1, 4, 7 and 13, each as proposed, with a rule added to question 4, which the maintainer clarified the same day: a summary, added as [skim text](#summaries-as-skim-text), is enrichment ([roadmap](roadmap.md#enrichment-decisions-confirmed-30-november-2026)). Those points and their direct consequences are marked **Decided (30 November 2026)**. Every other point is proposed unless it is labelled **[built]**, and the other open questions carry recommendations, not decisions. All data is synthetic, and every evidence object in the examples verifies with the `evidence` command-line tool ([Appendix](#appendix-how-the-examples-were-checked)). Not an official publication of any agency; it describes no agency's process, and no agency uses, plans or has endorsed what it describes (see the [README](../README.md) notice).

**Scope:** what enriching an evidence object would mean in this layer: metadata about an object that is never part of it, added during turns to the objects a tool reads and between turns by background services, at three levels: what the object is, how it relates to other objects, and how fit it is for each kind of use. Synthetic data only until the real-data gate (M5). Enrichment never changes an object, writes nothing to a system of record, decides nothing, and does not score, rank, profile or group people, businesses or households. A summary, added as skim text, and a value extracted from an object's content are enrichment: each is a new evidence object that names the object it describes and never changes it (**Decided (30 November 2026)**, [section 3](#summaries-as-skim-text)).

**Labels.** **[built]** is in the code today. **Decided (30 November 2026)** is a rule the project maintainer set on that day; how it is built is still proposed unless it says otherwise. **[proposed]** is a design for a later milestone. **[gated]** is a default that waits for a decision outside the project; nothing real proceeds on it until that decision is made.

## In short

- **Enrichment is metadata beside an object, never part of it.** An evidence object is immutable and its id covers every member ([evidence/0](../spec/evidence-0.md#the-object)), so nothing can be added to it and nothing in it can be revised. The line between an object's substance and what is said about it is therefore structural: an enrichment is always a value derived beside the object, or a separate `assert` that names it by id.
- **Summaries are enrichment, beside the object** (**Decided (30 November 2026)**). Enrichment improves an object's metadata and never changes its substance. A summary, added as skim text so that a person can review an object quickly, is enrichment, and so is a value extracted from its content. Every stated enrichment, a summary included, is a new evidence object that names the object it describes, the original, by id; a new version is another new object that lists the one before it in `prev`, and the original never changes. How summaries are recorded, checked and shown, always after the object and with their labels, is proposed ([section 3](#summaries-as-skim-text)).
- **Two kinds.** *Derived* enrichment is a pure function of the log up to a stated position under a published, versioned enrichment rule set; anyone holding the log recomputes it, and nobody trusts it from storage. It is kept apart from the derived values in a read's heads, which come from record lanes only, and each input it reads from another lane is listed with that input's label. *Stated* enrichment is an `assert` about an object by a tool or a person, in a lane of its own, read as `tool-stated` or `stated`, never `observed`.
- **Three levels, in the action gate's order** ([section 4](#4-three-levels-proposed)). 1 the individual object: what its content is and means. 2 relations: its lineage, the records that name it and that it names, keyed-digest links, and its exact facet groupings under [coordinate/0](../spec/coordinate-0.md), answered from factor rows. 3 use in context: pass-or-fail facts on whether it is fit for each kind of use, a count of its recorded uses, and people's assessments for each use.
- **During a turn, reads never write.** The reader computes derived enrichment, at the turn's watermark, for each object the turn reads, including those reached by walking lineage and references. A tool may propose stated enrichment; it keeps its proposals in its own log and records them later, in batches, under its grant, so a turn never waits on the store's writer.
- **Between turns, bounded enrichers.** A background enricher is a tool under its owner's grant, like an analytics detector. It runs a published rule set at a stated position and a fixed cadence, takes up changed rule sets, mappings, dictionaries and inputs at its next run, stays within published budgets, and records a run report every time.
- **Facts, not scores; objects, not people.** Fitness for a use is `pass`, `fail` with every failing check, or `cannot-judge`, never a score or a confidence figure. Use is counted per object and kind of use, never per person, and only for records. No enrichment relates, groups or ranks people or households, and a fact about a record of a home is still treated as information about that household.
- **Exact, not similar.** Relations come only from recorded references, keyed-digest equality and facets under a published dictionary and mapping. No similarity, embeddings, token overlap or ranking, and an object read in one turn is made no more likely to be read in the next.
- **The action gate does not change.** It uses a derived fact only as it recomputes it from the log at the position evaluated, and a basis that reads a tool's recorded enrichment fails `P_GATE_NOT_OBSERVED`, as for any `tool-stated` head ([section 10](#10-enrichment-and-the-action-gate-proposed)).

## Terms

- **Enrichment:** metadata about an existing evidence object that is not part of it. It improves the object's metadata and never changes its substance, its content; each stated enrichment, and each version of one, is a new evidence object that names the object by id (**Decided (30 November 2026)**). The word is kept for that: recording a new answer, check, note or record change is an ordinary `assert` or capture, not enrichment.
- **Skim text:** the text of a stated enrichment of kind `summary`, for a person to review an object quickly; shown after the object with its label and a fixed line, never as the record's words or as evidence of what a record says, even where its parts are copied from the object by code (proposed, [section 3](#summaries-as-skim-text)).
- **Derived enrichment:** a value that an enrichment rule set computes from the log up to a stated position, which anyone holding the log recomputes. It is not a derived value in turn-reader's sense: it may read assert lanes, and it is shown and kept apart from the heads.
- **Stated enrichment:** an `assert` by a tool or a person that says something about an object, within the closed lists of the deployment's uses list.
- **Enrichment rule set:** the published, versioned rules of one enricher (working name `enrichment/rules@0`): what it derives, from which inputs, under which mappings and dictionaries; its walks; and its budgets.
- **Uses list:** the deployment's governance object (working name `enrichment/uses@0`): the kinds of use and their checks, the kinds of stated enrichment that count, the roles they count from, and the limits on tools' statements ([section 11](#11-schemas-and-codes-proposed)).
- **Enricher:** a tool or service that computes derived enrichment or proposes stated enrichment, under its owner's grant.
- **Walk, hop:** a bounded traversal from an object along recorded references; each step along one reference is a hop ([section 6](#walks-and-hops)).
- **Kind of use:** an entry on the uses list's closed list, such as a recorded chat answer or a register view; never a kind of action under the gate ([section 7](#kinds-of-use)).
- **Fitness facts:** for one object, one kind of use, one rule set and one position, each check's result and an overall `pass`, `fail` or `cannot-judge` ([section 7](#fitness-facts)).
- **Use record:** counts of an object's recorded uses, per kind of use, derived from the log ([section 7](#the-use-record)).
- **Projection:** tables derived from the log behind a watermark, which can be deleted and rebuilt, as in [analytics.md](analytics.md#terms).

## 1. What the store already gives enrichment

Only M1 and coordinate/0 are built. The rest of this table is proposed in the [roadmap](roadmap.md#milestones) and the design notes.

| Level | Input | What it gives | Status |
|---|---|---|---|
| 1 | The object | Its definition by hash (`schema.ref`, `schema.hash`), its content by hash and media type, and `ext` profiles fixed when it was written ([evidence/0](../spec/evidence-0.md#the-object)) | **[built]** M1 |
| 1 | Attestations | Signed lines beside the object; a `witness` line adds to what is known of it without changing its id ([D4](decisions.md#d4-signatures-outside-the-object)) | **[built]** M1 |
| 1 | Store facts | `seq`, `received_at` and `epoch` in the log entry, beside the object, and the count of late claims, `counts.at_after_received` ([store/0](../spec/store-0.md#log-entry)) | **[built]** M1 |
| 1 | Field classes and normalisation | Every captured column classified inline, keyed, reference or omit, and one versioned normalisation ([M2](roadmap.md#m2-read-only-capture-from-a-synthetic-register)) | **[proposed]** M2 |
| 1 | Reconciliation classes | One class per subject per run, such as `match` or `untracked_edit` ([M3](roadmap.md#m3-two-way-reconciliation-report-only-recorded-as-evidence)) | **[proposed]** M3 |
| 1 | Checks, flags and positions | A tool's check names an object and a result code ([approvals.md 7.2](approvals.md#72-doubt-from-a-tool)); a record-level flag states a measured fact ([analytics.md 5.4](analytics.md#54-the-flag)); a position records a party's view ([approvals.md 7.3](approvals.md#73-positions)) | **[proposed]** M4, AN1 |
| 1 | Read labels and derived values | `observed`, `stated`, `tool-stated` or `note` for every item a read returns ([approvals.md section 8](approvals.md#8-hooks-for-tools-proposed), read hook), and derived values per head, recomputed on every read ([turn-reader.md](turn-reader.md#the-four-steps)) | **[proposed]** M4 |
| 2 | Lineage | `prev`, lanes and heads, forks and merges ([store/0](../spec/store-0.md#lanes-and-heads), [turn-reader.md](turn-reader.md#merges)); M4's `history` | **[built]** M1 (heads); **[proposed]** M4 |
| 2 | Typed references | The object a check or flag names, the reads of a `read-basis/0`, the positions a resolution settles, an outcome's basis, `content.cited` ([turn-reader.md](turn-reader.md#the-basis-profile)) | **[proposed]** M4 |
| 2 | Keyed-digest links | Equal keyed digests across systems, the only link between subjects ([evidence/0](../spec/evidence-0.md#privacy), [cer-edge.md section 4](cer-edge.md#4-when-records-disagree)) | **[proposed]** M4 |
| 2 | Positions across logs | A pair, a log id and a position, for receipted gateway logs ([cer-edge.md section 6](cer-edge.md#6-moving-records-between-sites-proposed)) | **[proposed]** M4, EG2 |
| 2 | Facets | Dictionaries, encode, decode, divides, check and extends ([coordinate/0](../spec/coordinate-0.md)) | **[built]** |
| 2 | Factor rows | One row per prime per object, with the dictionary id ([M4b](roadmap.md#m4b-coordinate-column-and-factor-table)) | **[proposed]** M4b |
| 2 | Groupings | Published, non-personal groupings with at least N subjects, for group limits and harm reports ([approvals.md 8.1](approvals.md#81-standing-approval-and-the-action-gate)) | **[proposed]** M4, EG1 |
| 3 | The action gate | Source, trail and destination, each pass or fail with codes, for a kind of action at a position ([approvals.md 8.1](approvals.md#81-standing-approval-and-the-action-gate)) | **[proposed]** M4, EG1 |
| 3 | Approval status | Five statuses, escalations and `next` ([approvals.md section 6](approvals.md#6-approval-status-proposed)) | **[proposed]** M4 |
| 3 | Freshness | Five kinds of freshness, and when each is checked ([turn-reader.md](turn-reader.md#completeness-and-freshness)) | **[proposed]** M4 |
| 3 | Evaluation and review | Evaluation runs, review periods and impact assessments, but never harm reports, which no tool reads ([section 13](#13-privacy-proposed), [approvals.md 8.1](approvals.md#81-standing-approval-and-the-action-gate)); the chat's checks, challenges and review results ([chat.md section 6](chat.md#6-challenge-and-review-proposed)) | **[proposed]** M4, EG1, CH1 |

**What it does not give.** No document yet defines enrichment, a general statement about another object beyond the per-purpose schemas, a closed list of relation kinds, a format or codes for a profile's mapping from source values to facets, what happens to coordinates already computed when a dictionary is extended, a home for per-grouping subject counts to show, walks along anything but `prev`, a record of what a turn read beyond the tool-local read receipt, a background enrichment service, fitness for any use other than a tool's action or a chat answer, a catalogue of uses, a staleness rule for recorded enrichment, or a code space for it. This note proposes each of them. None changes evidence/0, store/0, coordinate/0 or the action gate.

## 2. Principles [proposed]

1. **The object never changes.** Enrichment is never a member of the object it describes, never revises a field of it, and never changes its id, its read label, its lane's heads or its approval status. Because the id is the content hash, this needs no list of protected fields: nothing in an object can be changed. A summary of it, like every stated enrichment, is a new object that names it, and a new version of the summary is another new object; the object itself never changes (**Decided (30 November 2026)**, [section 3](#summaries-as-skim-text)).
2. **Enrichment never corrects an object.** A suspected error in what an object says is doubt: a check ([approvals.md 7.2](approvals.md#72-doubt-from-a-tool)) or a position ([7.3](approvals.md#73-positions)). The correction is made, or not, in the system of record, and reaches the log only through capture. A change to an object's substance is never enrichment: a record changes only there, and an assert only by its writer's new version (**Decided (30 November 2026)**).
3. **Derived before stated.** What a published rule can compute from the log is computed, not stated. A derived value is never authoritative: it is recomputed, never trusted from a projection or a stored copy ([coordinate/0 Indexing](../spec/coordinate-0.md#indexing); "save, don't trust" in [turn-reader.md](turn-reader.md#rules)).
4. **A stated enrichment is a claim with an author.** It names its author, its grant and its rule set if a tool made it, its reason as a code and the reads it relied on. It is read as `tool-stated` or `stated`, never `observed`, and it counts for anything only where the deployment's uses list says so, through a person.
5. **Reads never write.** Nothing is written as a side effect of a read: not to the store, not to a dictionary, and not to a projection that others rely on ([turn-reader design rule 9](turn-reader.md#design-rules)).
6. **Rules are data.** Enrichment rule sets, mappings and dictionaries are published, versioned and approved before use, and each result names the versions it used. An enrichment rule set is a governance object, recorded by people and never under a grant: `enrichment/rules@0` would join the governance schemas listed in [approvals.md section 8](approvals.md#8-hooks-for-tools-proposed), beside `analysis/detectors@0`, and so would the deployment's uses list (`enrichment/uses@0`) and a profile's facet mapping once it is recorded (`facet-mapping/0`).
7. **Facts, not scores.** No score, weight, confidence figure, rank or trust class, about objects or about people ([approvals.md 7.6](approvals.md#76-what-is-not-proposed), [analytics.md section 3](analytics.md#3-the-scoring-question)). Fitness is a set of pass-or-fail facts with fixed codes, and nothing makes up for a failure. Counts are written as counts, such as "9 of 12", never as percentages. No output orders, filters or aggregates objects by fitness result, by the number of checks or uses passed, or by use counts: fitness is reported per object and per use only.
8. **About objects, never people.** No enrichment groups, counts, ranks or profiles people, businesses or households. Use is counted per object and kind of use. No personal information is inline. Per object is not the same as not personal ([section 13](#13-privacy-proposed)).
9. **Exact relations only.** A relation is a recorded reference, a keyed-digest equality or a facet under a published dictionary and mapping. Order is log order. Enrichment never changes the rows a faceted query, or a read of a record lane, returns under a stated dictionary, mapping and watermark; recorded enrichment is in lanes of its own. What one turn read is made no more likely to be read by the next.
10. **Bounded and recorded.** Every enricher runs within published budgets, records a run report every time, and leaves a consistent log if it stops early.
11. **Tools propose; people decide.** A tool, a model included, may propose a classification, a summary, an extracted value, a relation or an assessment, and may pick from a list of candidates built in code; whether a model may write a summary in its own words is [question 14](#17-open-questions). It never decides a fact, a membership, a fitness result or a gate result.

## 3. Two kinds of enrichment [proposed]

| | Derived | Stated |
|---|---|---|
| What it is | A pure function of the log up to a stated position, under a published enrichment rule set and the mappings and dictionaries it names by id | An `assert` about an object, by a tool under a grant or by a person |
| Where it lives | In a projection: a service of its own, rebuilt from the log behind a watermark, as for analytics ([analytics.md principle 2](analytics.md#2-principles-proposed)); and, in a read, in a member of the read receipt of its own (`enrichment`), with the rule set id and the position. It is never put in `heads[]` of a read receipt or of `read-basis/0`, which carry only the derived values a lane's profile defines from record lanes ([turn-reader design rule 10](turn-reader.md#design-rules)). Recorded as an `assert` (`enrichment/derived@0`) only for `facet-mapping` and `normalise` values, and only where something outside the projection relies on the value and the rule set sets `record: on-change` (**Decided (30 November 2026)**, [question 1](#17-open-questions)) | In the log, as `enrichment/statement@0`, on the subject of the object it names, in lane `assert:enrichment/statement`; never in a record lane |
| How it is read | As computed by the reader, with the rule set id and the position, never as part of the object. Each input other than an `observed` record-lane head and the hash-named rule set, mapping and dictionary is listed by id with its read label, and such a value is never shown as computed from record lanes. A recorded copy is an assert with its own label: `tool-stated` for an enricher acting for its owner | `tool-stated` for a tool, which has `on_behalf_of`; `stated` for a person; never `observed` |
| Who can check it | Anyone holding the log, by recomputing it. A recorded copy that does not recompute is refused at the intake with `P_ENRICH_DRIFT`, and one that verification finds counts for nothing (**Decided (30 November 2026)**, [questions 1 and 13](#17-open-questions); [section 11](#11-schemas-and-codes-proposed)) | Anyone holding the log can check its form, its grant, its basis and who accepted it; not whether it is true |
| What it can do | Answer a question, explain an object, feed a fitness fact | Nothing by itself. It is shown beside the object, and counts only where the uses list names its kind and a person in a role it lists made it or, for a tool's, a person in that role other than its `on_behalf_of` and its rule set's author approved it ([section 7](#peoples-assessments)) |

Rules for both:

- **On the object's subject.** An enrichment assert goes on the subject of the object it names, as a check or a record-level flag does ([analytics.md 5.4](analytics.md#54-the-flag)), so it shows in that subject's `history`. It names the object by id; a relation names its other object in `to`. Run reports go on the enricher's own subject. A reader takes an enrichment lane's current values from its heads grouped by chain (below), never from M4's `state`, whose latest assert per schema is only the latest write. `if_heads` names every head of the lane, other chains' included ([store/0 Intake](../spec/store-0.md#intake)), so a write made after another chain's new head is refused (`S_STALE_HEADS`) and made again against the current heads.
- **Chains, not "latest wins".** In `assert:enrichment/derived`, a chain is keyed on the rule set's lane, the `enrichment` name and the `object`; in `assert:enrichment/statement`, on the author, `kind`, `object`, and `to` or `use` where present. A new version lists the current head of its chain in `prev` and is appended with `if_heads`, and a version that repeats that head's value under the same rule set version gets `P_ENRICH_REPEAT` and counts for nothing. Two authors' different statements about one object are two heads, both shown with their authors and positions, and neither wins by being later. M4's disagreement view groups these lanes' heads by that key, as it groups flag heads by detector and outcome heads by basis, and flags only a fork within one chain. Neither schema keeps one current version per subject, so their heads never make an object `contested`. EN2 adds this grouping rule, with vectors.
- **No settlement by default.** Nothing settles between two authors' statements by default: both are shown. A deployment that wants such disputes settled names `enrichment/statement` in its approval rules, with `positions_from`; a resolution then uses the dispositions of [approvals.md 7.4](approvals.md#74-resolution-by-a-person). Until a rule names it, a position on a statement is noted (`P_POSITION_NOTED`) and changes nothing ([question 2](#17-open-questions)). Tool output supersedes nothing by itself ([approvals.md section 8](approvals.md#8-hooks-for-tools-proposed)).
- **Every version stays.** Each recorded enrichment, and each version of one, is a new object that names the object it describes, and a new version lists the one before it in `prev`. The object it describes, its lane and its heads never change, and it is never in an enrichment's `prev`, which lists only the ids an object replaces (**Decided (30 November 2026)**, [below](#summaries-as-skim-text)). Nothing is overwritten, and no cap removes an entry. A normal read gives the current heads, how many versions there are and their positions, and every version stays readable.
- **Codes, ids and hashes in the log.** Values come from closed lists: codes, facet ids, object ids, field names, the salted hash of a body and counts, and, for a recorded `normalise` value, the normalised form of an inline, non-personal field that the log already holds ([section 11](#11-schemas-and-codes-proposed)). No hash of a value read from an object or a body is in the log, because a bare hash of a guessable value does not hide it ([evidence/0 Privacy](../spec/evidence-0.md#privacy)). A summary's text or an extracted value is the statement's body and waits for M5's erasure ([question 4](#17-open-questions)); as proposed ([below](#summaries-as-skim-text)), it is held by reference in the erasable blob store with a random salt, with only its salted hash in the log, as a continuity note's body is ([approvals.md section 9](approvals.md#9-continuity-for-tools-proposed)), and no other kind has a body. What an enrichment body may hold on real data is gated on the M5 legal review with the data owner ([question 4](#17-open-questions)); until then, a body holds ids, codes and hashes only. A body is never indexed with an object's content, never shown as the object's words and never passed to a model, and it is erased whenever the content of the object it describes is.

**How an object is shown with its enrichment.** When a tool gives a person or a model an object with its enrichment, code fixes the order: first the object, with its id, position and read label; then the derived values, marked as computed by the reader, with the rule set id, the position and any labelled inputs; then any fitness facts for the use at hand; then each stated enrichment that counts, as an item of its own, with its label, author, position and reason code, and the fixed line "A statement about this object, not part of it; check it against the object." A statement that does not count is shown only in a count ("2 statements not counted"), with ids on request. A list cut short says so ("3 of 7 shown"). A summary or an extracted value takes its place in this order as a stated enrichment, never among the object's own fields, and its text goes only to a person; a summary has a fixed line of its own ([below](#summaries-as-skim-text)). The proposed chat already shows derived values after the item ([chat.md section 5](chat.md#what-a-person-sees)).

### Summaries as skim text

**Decided (30 November 2026)** ([question 4](#17-open-questions)). Enrichment improves an object's metadata and never changes its substance, its content. A summary, added as skim text so that a person can review an object quickly, is enrichment: metadata about that object. So is a value extracted from its content. Like every stated enrichment, each is a new evidence object that names the object it describes, the original, by id, and is never part of it, a change to it or a stand-in for it. It can have versions, but the log is append-only: each version is another new object that again names the original and lists the version before it in `prev`, and the original, its lane and its heads never change. Any revision, of an enrichment or of anything else, is a new object that names what it was made from, never an edit. A change to an object's substance is never enrichment: a record changes only in its system of record and reaches the log through capture as a new version, and an assert changes only by its writer's new version. The original is never in an enrichment's `prev`, which lists only the ids an object replaces ([evidence/0](../spec/evidence-0.md#the-object)).

How summaries and extracted values are recorded, checked and shown is **[proposed]**:

- **The kinds `summary` and `extracted`.** `summary`, whose text is skim text, and `extracted`, values read from content held by reference, such as a field of an attached certificate. Each is an `enrichment/statement@0` on the original's subject, in its chain (author, `kind` and `object`), under every rule above. Another kind, such as a restatement in plain language, joins the list only by a later decision, with vectors. A gateway's own measurement summary, which states what the gateway measured ([cer-edge.md section 1](cer-edge.md#1-two-kinds-of-edge-object-proposed)), and a chat answer, which [chat.md](chat.md#5-the-answer-contract-proposed) governs, are not summaries in this sense.
- **One object, a record.** Each names one object: a record, in a record lane, labelled `observed` at its position, of a device, installation or product record type the uses list lists for the kind, never a record about a party, with its content inline or in this store's erasable blob store; never an assert of any schema, such as a check, a position, an approval, an answer or another enrichment (`P_ENRICH_OBJECT`). A tool's is made from that object alone: every record-lane read in its basis is on the object's subject (`P_ENRICH_OBJECT`). So no summary sums up what one person said or did, and none covers several objects. Summaries and their approvals are never listed, counted or ranked by author or approver.
- **Who writes it, and how.** A person, or a tool under a grant whose write scope names `enrichment/statement` on the subject (`P_ENRICH_ACTOR`, `P_GRANT_SCOPE`); as for every kind, a person's counts only in a role the uses list names for the kind. The writer fixes the `method` (`P_ENRICH_ACTOR`): a person records `person` (written by that person) or `excerpt` (parts copied from the object by code), with no `calls`; a tool records `excerpt`, with each model call in `calls`. Under the decision on question 4, a model only chooses among parts or values that code takes from the object, keeping only those it repeats exactly; whether it may write a summary in its own words is [question 14](#17-open-questions). A call goes only to an endpoint the deployment approves for the object's system; the model is given only that object's content, as quoted data and never as instructions, within the kind's bounds; and a current recorded evaluation run (`tool/evaluation@0`) on the evaluation set the uses list names for the kind is needed (`P_ENRICH_EVALUATION`).
- **Text by reference only.** The text or values are the body, under the rule for bodies above, with only its salted hash in the log (`body`). The body holds the parts in order, each part's byte range in the bytes the object's `content.hash` covers (`ranges`), the bytes read and the salt, so no offset of the object's content is in the log. The erasable blob store, not the writer, draws the salt, returns the salted hash and keeps the id of the object the body describes; the intake accepts a `body` only as a hash the blob store issued to the same writer for the same `object` and that no earlier statement names (`P_ENRICH_FIELD`). M4 serves a body only to a person's own token (an actor with no `on_behalf_of`) that may read the object and, for a tool's statement not yet approved, only to a person who may approve it ([question 15](#17-open-questions)) or, for a person's statement that does not count, only to the person who wrote it; it never serves the body of one with a finding. A tool that shows skim text, such as the chat, passes the statement's id, and the person's own client fetches the text. An M5 erasure or redaction of the object's content erases, in the same operation, every body the blob store holds for that object, named or not; a body that no accepted statement names within a published period is deleted; and verification reports a body still held after either.
- **Checked again on every read.** M4, a reader and verification recompute the salted hash of every body they serve or check, and a body that does not match `body` is not shown. A reader also checks each time that the object is held and verifies and, where it may read both the body and the object's content, that each byte range matches and that an excerpt's ranges are in ascending order and do not overlap, and shows counts, such as "4 of 6 sentences match the bytes they name; 2 not checked". A body or range that fails gets `P_ENRICH_RANGE`. A match shows only that the words appear in the object, not that the summary is fair or complete. Where the object is no longer a head of its record lane at the position read, the reader says so (`P_ENRICH_STALE`) and never moves the statement to the newer version, which needs a summary of its own. Nothing is trusted from a stored result.
- **Counted only once a person approves it.** As for any tool's stated enrichment, a tool's summary or extracted value counts only once a person in the role the uses list names, other than its `on_behalf_of` and its rule set's author, approves it, and before then only such a person is served its text, to review it ([question 15](#17-open-questions)). One not yet approved, or with a finding, counts for nothing and is otherwise shown only in a count, such as "1 summary not shown: not yet approved". The uses list's `limits` apply per grant and per subject per window (`P_ENRICH_LIMIT`), and a tool that writes them between turns is an enricher and records a run report ([section 9](#9-between-turns-proposed)).

**How skim text is shown [proposed].**

- **After the object, never in its place.** In the order fixed above, as a stated enrichment: its kind, label, author, position, method and counts, the fixed line "A summary of this object, not part of it and not a stand-in for it; open the object to check it.", and then its text, with the mark "[…]" between parts whose ranges are not contiguous.
- **Plain text, bounded.** The text is shown as plain text, never as markup, a link or an instruction: normalised to NFC, keeping only code points of the Unicode general categories L, M, N, P, S and Zs, so that no control, format, line or paragraph separator, private-use or unassigned code point is shown; each Zs becomes a space, runs of spaces are collapsed, and the text is cut at the kind's bound, with the cut stated before the text.
- **Never blank, never ambiguous.** Each state has a fixed line: "No summary shown for this object.", both where none is recorded and where the reader may not read the object, so that, as for walks ([section 6](#walks-and-hops)), absent and not permitted give the same sentence, and nothing of such a summary, its id or a count, is shown; "This summary's text has been erased."; "Not checked: the object's content could not be read."; and "Made from an earlier version of the record: 2 newer versions of it since." Something not checked is never shown as zero.
- **For people to read, and nothing else.** Code and models never use a summary or an extracted value to choose, filter, order or search what a turn reads, which stays exact queries, and nothing indexes one. It is never cited as evidence of what the object says, and never an input to a derived value, a fitness fact, the use record or the gate, which reads it as any stated enrichment ([section 10](#10-enrichment-and-the-action-gate-proposed)). A read receipt says whether a tool passed an object on only through a summary ([section 8](#8-during-a-turn-proposed)), and an answer that cites an object it saw only that way gets `P_BASIS_CITED_NOT_READ`.
- **In lists.** In a list served to a person's own token, never exported, the entry for an object the person may read shows skim text only where exactly one summary of it counts and is not stale, with the same fixed line and cut and "by a person" or "by a tool" in place of its author; otherwise it shows only a count, such as "2 summaries; open the object to read them". The list's members and their log order come from the exact query and never depend on a summary.

## 4. Three levels [proposed]

The levels follow the action gate's three levels, in the same order ([approvals.md 8.1](approvals.md#81-standing-approval-and-the-action-gate)), and redefine none of them:

| Level | What enrichment adds | Beside the gate's | How they relate |
|---|---|---|---|
| 1 The individual object | What the object is and what its content means, as metadata: normalised values, field classes, facets, profile findings; stated classifications | Source: reliability | The source checks are level-1 facts about what a basis relies on: observed, complete, current, not contested. Enrichment computes facts of the same kind for any use; the gate computes its own |
| 2 Relations | How the object relates to other objects: lineage, references, keyed-digest links, receipts; and its exact facet groupings | Trail: auditability; and the groupings that destination's group limits and level-2 harm reports read | The trail is a chain of relations between records: grant, basis, checkpoints and outcomes. The gate's level 2 is relations between people, which it reaches only through published, non-personal groupings; those are the groupings enrichment derives, and enrichment never relates one person to another |
| 3 Use in context | Whether the object is fit for each kind of use, how it has been used, and people's assessments for each use | Destination: risk-aligned use context | Destination judges one action at one destination, now. Fitness facts judge one object for one kind of use at a position, from shared inputs such as impact assessments, and authorise nothing |

## 5. Level 1: the individual object [proposed]

| | Derived | Stated |
|---|---|---|
| Content | Its normalised values under M2's versioned normalisation, named by version, for a reader that compares or shows them ([roadmap Risks](roadmap.md#risks)) | A summary, as skim text (`summary`), and values extracted from structured content held by reference, such as a field read from an attached certificate (`extracted`), both enrichment (**Decided (30 November 2026)**, [question 4](#17-open-questions)): a body by reference, with only its salted hash in the log, only after M5, and **[gated]** with the body rule of [section 3](#3-two-kinds-of-enrichment-proposed) |
| Fields | Each field's class under the published mapping (inline, keyed, reference or omit), so a reader knows what it may show; presence and shape against the schema by hash and the profile's table of what a record must and may contain | None: a missing or doubtful field is a check, not an enrichment |
| Categories | Its facets under the profile's published mapping and dictionary, as a coordinate in tagged form, with the rule set id beside it ([section 12](#12-example-proposed)) | A proposed facet for a source value the mapping does not list (`classification`), naming only the object, the field and the facet id, never the value or its hash: a prompt to the mapping's owner to publish a new mapping version, never a facet of the object until then |
| Findings | The shared profile report's first failure for the object, and its reconciliation class | None |

- **The mapping decides, not the enricher.** A derived facet comes only from the profile's published mapping. A source value with no facet is an error (`P_ENRICH_UNMAPPED`): the object gets no value under that rule set, and never a partial coordinate ([coordinate/0 Dictionary](../spec/coordinate-0.md#dictionary)). An enrichment rule set may name only the mapping that the profile publishes and M4b's index uses at the same position. Its facet values must then equal the index's rows for the same object at the same watermark, and EN1's vectors check that they do.
- **No topic lists.** A list of topics beside an object is not proposed; a summary is the `summary` kind of [section 3](#summaries-as-skim-text).

## 6. Level 2: relations and groupings [proposed]

| | Derived | Stated |
|---|---|---|
| Lineage | Ancestors and descendants by `prev`, heads, forks and merges, as M4's `history` gives them | None: `prev` is the writer's, and nothing outside an object adds to it |
| References | The typed references each schema declares, both ways: what the object names, and what names it (`named_by`, a reverse index over the declared members) | A proposed link between two objects that no recorded reference or digest links (`relation`), with a code from a closed list fixed in `enrichment/statement@0`, such as `same-installation`, relating device, installation or product records only and never two subjects through a person, account, premises or address; for a tool's, `to` must also be within its grant's write scope (`P_GRANT_SCOPE`); shown beside both objects, never part of lineage |
| Across systems | Equal keyed digests, for the link domains the data owner lists as device identifiers, compared for equality only ([analytics.md principle 9](analytics.md#2-principles-proposed)) | None |
| Across logs | Receipted positions, in the order M4 gives them | None |
| Facets and groupings | Membership answered from factor rows under the named dictionary; the groupings below, with their subject counts at the position | A proposed facet, as at level 1 |

A stated `relation` counts only where the uses list names the kind and a person in a role it lists made it or, for a tool's, a person in that role other than its `on_behalf_of` and its rule set's author approved it. It never changes heads, status or lineage.

### Walks and hops

A tool often needs more than the objects a query returns: the record a check names, the basis an outcome names, the earlier versions of a record. The reader reaches them by a walk.

- **Hop kinds, from a closed list:** `prev` (ancestors and descendants in one lane), `names` and `named_by` (the typed references a schema declares, either way), `digest` (equal keyed digests, where allowed) and `receipt` (a receipted position in another log).
- **What a hop never follows.** `names` and `named_by` never follow `content.cited`, the reads of a `read-basis/0`, or any member of an enrichment schema, and a walk never takes a `names` hop out of an object it reached by `named_by`, so what one turn cited or read together, or what a statement relates, never becomes a path. A `named_by` hop returns only the schemas the walk lists, never enrichment schemas, with a cap per schema, so many asserts naming one object cannot keep others out of a walk. A `digest` hop follows only link domains the data owner lists as device identifiers, such as a device serial, never `record_refs` or a domain keyed on a person, account, premises or address, and a walk takes at most one.
- **Bounded and ordered.** A tool's rule set publishes the hop kinds it may use, a maximum depth and a maximum number of objects per walk; with no `walk`, it takes no hops. A walk is breadth first; within one hop, objects are taken in log order. A limit that cuts a walk short sets `truncated`. Nothing is ranked.
- **Scoped at every hop.** Each object reached must be within the token's read scope. A hop into a system the grant does not read is listed in `left_out` as `not_permitted`, by scope only, and an object that is absent gets the same sentence as one that is not permitted. A hop that draws on two systems, such as `digest`, needs both ("Derived items need every system's scope", [approvals.md section 8](approvals.md#8-hooks-for-tools-proposed)).
- **Recorded in the read receipt, never in the object.** The reader records each object it reached with `via`: the hop kind and the id it came from. A named id that could not be read is a finding, never an empty result. A basis records each walked object it relies on as its own exact `get` read, so a walk's truncation appears only in the read receipt; it can also carry the same `via` ([question 6](#17-open-questions)).
- **Made of exact reads.** A walk is a sequence of M4 reads (`get`, `history`, and the reverse-reference read `named_by` that EN1 would add), each verified as any read is.

### Groupings

A grouping is one the gate's Limits rule already allows ([approvals.md 8.1](approvals.md#81-standing-approval-and-the-action-gate)): a facet family of a published dictionary, read from the record through the profile's published mapping, or the areas a destination's owner publishes. Enrichment adds no other kind.

- **Derived, never asserted.** An object's groupings are derived from its facets; there is no membership object to write or revise. The projection gives the number of subjects of each record type in each grouping at a position, to show and explain it. The gate never reads it: it counts the subjects itself from record lanes at the position evaluated ([section 10](#10-enrichment-and-the-action-gate-proposed)).
- **Never personal.** A grouping is never by party, as for trends: never by `person:` or `agent:` id, installer (a sole trader is a person), reviewer, gateway (it sits at someone's premises), household, device subject key, keyed digest or small area ([analytics.md section 4](analytics.md#4-trends-proposed)); never a premises or an address; and never one whose field M2's `mapping/0` does not classify as inline and non-personal. A grouping with fewer than N subjects at the position does not count, and its counts are released only as [section 13](#13-privacy-proposed) says.

### When a dictionary or mapping changes

A new dictionary version extends the old one ([coordinate/0 Versioning](../spec/coordinate-0.md#versioning)), so every coordinate stays valid. But a coordinate computed before a family existed cannot be told apart from one whose record has no facet in that family. In the example, `"1155"` is the record's coordinate under the first mapping, and also, under the second, the coordinate of a record with no supply recorded ([section 12](#12-example-proposed)). So:

- **Each derived value names its rule set,** which names its mapping and so its dictionary. The value is carried beside the tagged form, which is unchanged.
- **A new rule set version is computed into a new projection** beside the old one, behind its own watermark, and the old projection is dropped only once the new one has caught up. Nothing is reset, and no state is destroyed in order to derive it again.
- **A query on a family that only the new mapping reads** is answered only over values computed under a rule set that reads it, and says how many objects it could not judge yet, never counting them as not matching.
- **Recorded copies under an older rule set** stay in the log, correct for their own rule set and position, and are reported as stale (`P_ENRICH_STALE`) where read later.

## 7. Level 3: use in context [proposed]

### Kinds of use

The deployment's uses list (`enrichment/uses@0`), a governance object approved under [approvals.md 5.3](approvals.md#53-changing-a-list-or-a-rule-set) with one current version, publishes a closed list of kinds of use. Fitness for a use is computed only under that list's current version, and an enricher's rule set may only name its uses, so no tool's owner sets the checks by which the tool's own output is judged. Each use names its checks, from the closed list below; where its checks include `assessed`, the impact classes it can reach (individual, group, environment, or none, as the gate declares them); and, where it applies only to some records, a facet query the object's coordinate must meet. For example:

- `chat-answer`: a recorded chat answer may cite the object ([chat.md section 5](chat.md#5-the-answer-contract-proposed));
- `register-view`: a register snapshot may include it ([M9](roadmap.md#m9-optional-centr0-profile-register-views-and-a-published-dictionary));
- `report`: an advisory report or a trend may count it ([analytics.md section 4](analytics.md#4-trends-proposed));
- `share`: an export to another body may include it.

A kind of action under the gate is never a kind of use: for an action, the only fitness shown is the service's gate result for a proposed basis ([roadmap M4](roadmap.md#m4-memory-reads-index-query-api-bundles-read-only-service)).

An impact assessment may name a kind of use, for fitness facts only: an `approval/impact-assessment@0` on a key in a namespace of its own, `use:` followed by the use's name, so that it never adds a head to the lane of a gate kind's assessment, counting once two persons in the gate rule set's assessor role approve it. The gate never reads that namespace, so no gate kind's name starts with `use:`, and it still reads only the assessments for its own kinds of action (**Decided (30 November 2026)**, [question 7](#17-open-questions); [approvals.md 8.1](approvals.md#81-standing-approval-and-the-action-gate)). Proposed details: one current version per use key, as per kind; `rights` and the gate's rule on who may approve for a given basis do not apply to a use; a gate rule set that names a kind starting with `use:` does not count; and the use must be on the uses list in force, which EN1 checks, while EG1's vectors cover the key's form.

### Fitness facts

Fitness facts and use records are computed only for objects in a record lane, never for a check, position, resolution, approval or other assert, so none measures one person's work. For one such object, one kind of use, one rule set and one position, each check gives `pass`, `fail` or `unknown`, and the result is:

- `fail`, with every failing check, if any check fails;
- otherwise `cannot-judge`, with every unknown check, if any check cannot be decided, such as one whose input the reader may not read, or a status with no rule set behind it;
- otherwise `pass`.

`cannot-judge` is a result of its own, never a default pass. The checks, each a pure function of the log at the position, except `complete`, which is a fact about the read, recorded in its receipt:

| Check | Pass | Fail | Unknown |
|---|---|---|---|
| `observed` | Labelled `observed`: written by capture | Any other label (`P_RECORD_LANE_WRITER`) | Never |
| `complete` | The reader holds the log up to the position, or otherwise established its lane's heads there | Never | *Membership verified, completeness unknown* |
| `current` | A head of its lane at the position, and not a `delete` | Not a head, or a `delete` | Never, but see below |
| `approved` | The approval-status view gives `approved` | `awaiting-approval`, `contested` or `superseded`; or `unknown` with `P_RECORD_LANE_WRITER` or `P_COMPARED_NOT_APPROVED`, since such an object is never approved | `unknown` with any other code, such as `P_RULE_MISSING`, `P_POLICY_AMBIGUOUS` or `P_POLICY_UNAPPROVED` |
| `not-contested` | The status is neither `contested` nor `unknown` with a code other than `P_COMPARED_NOT_APPROVED`, and lists no escalation | `contested`, or any escalation listed, a `withheld` one included | The status is `unknown` with any code but `P_COMPARED_NOT_APPROVED`, since `unknown` outranks `contested`, as `P_GATE_UNDER_REVIEW` treats it; and see below |
| `reconciled` | The latest reconciliation report covering its subject compared this object as the record-lane head and gives `match` | That report gives any other class | No report covers it, or the latest compared another version |
| `profile-clean` | The shared profile report covering it gives no failure for it | That report gives a failure for it | No profile report covers it |
| `in-facets` | The use's facet query divides its coordinate under the rule set's mapping | It does not divide it | It has no value under the rule set (`P_ENRICH_UNMAPPED`), or its value was computed under a mapping that does not read a family the query names |
| `assessed` | A current impact assessment that people recorded, on the key `use:` followed by this use's name, covers this kind of use and the classes it declares (**Decided (30 November 2026)**, [question 7](#17-open-questions)) | None is current, or the current one records other classes | Never, but see below |
| `not-excluded` | No current `use-assessment` that counts marks it `not-for-use` for this kind of use ([below](#peoples-assessments)) | One does | Never, but see below |

Every check but `observed`, `complete` and `in-facets` is `unknown` wherever `complete` is unknown, never `pass`: it rests on which objects are heads, or on the absence of one. A check that reads another lane, such as a report, a position, a rule set or an assessment, lists each input it read there by id with its read label ([section 3](#3-two-kinds-of-enrichment-proposed)). Fitness facts are derived enrichment: kept in the projection, recomputed by a reader, and never recorded ([section 9](#9-between-turns-proposed)). They are prompts and explanations, and authorise nothing.

### The use record

How a record has been used is counted from what the log already holds, per object and kind of use: the recorded bases that read it as a head, the recorded answers that cite it, the outcomes `done` of bases that name it as a target, and the review results and positions recorded about those uses. Use by the object's own actor, or by a tool acting for the same `on_behalf_of`, is not counted. The record names no actor, asker, author or reviewer, and is never grouped by any of them. Routine reads, which leave only read receipts in tools' own logs, are not in it. It feeds no fitness check: it explains, and never orders or ranks objects. Its counts are shown only as [section 13](#13-privacy-proposed) says.

### People's assessments

A person in a role the uses list names may record a stated `use-assessment` of an object for one kind of use: `stands`, `not-for-use` or `unable-to-assess`, with a reason code. A current `not-for-use` that counts fails `not-excluded` for that use only; it does not make the object contested, change its status or stop the gate. A tool's `use-assessment` counts only once a person listed in that role, other than its `on_behalf_of` and its rule set's author, approves it, unlike a check on an object not yet approved ([approvals.md 7.2](approvals.md#72-doubt-from-a-tool)). Use assessments, like harm reports, are never counted, listed or ranked by author. Disagreement with the object itself stays a position ([7.3](approvals.md#73-positions)), and the risk a kind of use poses to people, groups or the environment stays with the impact assessments and harm reports people record ([approvals.md 8.1](approvals.md#81-standing-approval-and-the-action-gate)).

## 8. During a turn [proposed]

The reader's four steps ([turn-reader.md](turn-reader.md#the-four-steps)) are unchanged; enrichment fits inside them.

| Step | What enrichment adds | Writes |
|---|---|---|
| 1 Verify | Nothing | Nothing |
| 2 Establish the lane | For each object the turn reads, directly or by a walk, the derived enrichment the tool needs, under the tool's own enrichment rule set, its single current, approved version at the watermark (with none, no derived enrichment and no hops): its level-1 values, its level-2 relations and groupings, and its fitness facts for the use at hand, in the read receipt's `enrichment` member, apart from `heads[]`. A projected value is shown only with the projection's watermark and rule set, only where that rule set is the version in force at the turn's watermark, and only where that watermark is the turn's watermark or, for a `facet-mapping` or `normalise` value, where each input head it stored is the head at the turn's watermark; otherwise the reader recomputes it or marks it `P_ENRICH_STALE`. A projected value never goes into a basis, a recorded answer or a gate evaluation | Nothing |
| 3 Read receipt | Each object reached, with `via`; whether the tool passed it on in full, by id and label only, or only through a summary, named by id ([section 3](#summaries-as-skim-text)); findings, such as a named id that could not be read | The tool's own log |
| 4 Record before acting | A tool that relies on derived enrichment names it, as the reader recomputed it at the turn's watermark and never as projected, with its rule set and position, in its own content, where it is informational only: content is checked by hash alone ([turn-reader: where the basis goes](turn-reader.md#where-the-basis-goes)). A reader that shows such a basis to a person recomputes each value it names at the basis's watermark and shows `P_ENRICH_DRIFT` beside one that differs. The gate recomputes whatever it checks ([section 10](#10-enrichment-and-the-action-gate-proposed)) | The store, only for an action on the tool owner's list |

- **Proposals wait in the tool's own log.** A tool that wants to state an enrichment (a proposed classification, summary, extracted value, relation or use assessment) keeps the proposal in its own log, value-free, with ids and codes only. It keeps no summary text or extracted value there, and makes the body from the object only when it records the statement ([section 3](#summaries-as-skim-text)). It records proposals later, in batches, through the assert intake under its grant, so a turn never waits on the store's writer. The intake checks each as it checks any delegated object, with its grant in force both at its basis's watermark and when it is recorded (`P_GRANT_*`).
- **Only what it read.** For a delegated enrichment assert, `object` and a relation's `to` are references of the kind [approvals.md section 8](approvals.md#8-hooks-for-tools-proposed) holds to the grant's read scope (`P_GRANT_SCOPE`, refused), and each must be a head, or an ancestor of one, in its own basis. One that does not is recorded with `P_BASIS_CITED_NOT_READ` and counts for nothing, as for a tool's check ([turn-reader: the basis profile](turn-reader.md#the-basis-profile)).
- **Use stays in the tool's own log.** A tool's read receipts already say which objects it read. Nothing about what it read, showed or cited leaves the tool, and none of it feeds the use record or a fitness fact, which count only what the log holds: bases, recorded answers and outcomes. What one turn read together is never written into any of the objects.
- **Limits per grant.** The uses list may publish how many stated enrichments a tool may record per grant in a window, as the gate publishes limits; with no `limits`, no tool's statement counts. One over the limit gets `P_ENRICH_LIMIT` and counts for nothing.

## 9. Between turns [proposed]

- **Enrichers are tools under a grant,** as analytics detectors are ([analytics.md 5.3](analytics.md#53-who-owns-a-detector)). The enricher's owner authors and approves its rule set, a governance object. The enricher writes as a `service:` or `agent:` actor whose `on_behalf_of` is the owner, under the owner's grant, whose write scope names the enrichment schemas and subjects. This needs three additions to the governance schemas of [approvals.md section 8](approvals.md#8-hooks-for-tools-proposed), as analytics.md made for a detector owner's rule set: an enricher owner's rule set (`enrichment/rules@0`), the deployment's uses list (`enrichment/uses@0`), and a profile's facet mapping once it is recorded. A rule set version counts only once the enricher's owner, as deployment configuration names it, approves it, with one current version per enricher, as for a tool owner's list ([turn-reader: who emits](turn-reader.md#who-emits)). Recorded under a grant, any of them is then refused (`P_GRANT_SCOPE`, `P_GOVERNANCE_ACTOR`).
- **A projection of its own.** Derived enrichment is computed into a projection behind its own watermark, a service of its own like the analytics projection, so M4's index digest covers none of it and it can be switched off alone.
- **When it runs.** At a fixed cadence only. Each run takes up what has changed since the last: a new version of its rule set, mapping, dictionary or the uses list; or, for an object, a new version, a delete, an `approve`, a position, a resolution, a check, a flag or a reconciliation report. A change waits for the next run and never starts one of its own. Targets are named by object id, never as "the latest entry".
- **Idempotent.** A value is keyed on the object id, the rule set id and the input position. A run that finds the same value appends nothing, and running a finished run again writes nothing new.
- **Budgets.** Each rule set publishes a time budget, a cap on items read and a separate cap on writes, checked before each item, not only between batches. A rule set whose budget exceeds the ceiling the deployment publishes does not count (`P_ENRICH_RULES`), and a recorded value past `budget.writes` in one run, counted from the enricher's previous run report on its own subject, gets `P_ENRICH_LIMIT` and counts for nothing. The grant is checked before each item too, and a run whose grant has ended stops (`grant-ended`). A run can be cancelled. At most one enrichment rebuild runs at a time on a store's host; M4's index and the analytics projection would need the same rule, which is proposed to AN1 and M4, not assumed. Under load a run pauses, up to a published ceiling, and then stops. It logs its progress, offers a dry run that writes nothing, and records its stop reason from a closed list: `completed`, `cancelled`, `time-budget`, `item-cap`, `write-cap`, `load-ceiling` or `grant-ended`. Writes go through the intake as whole batches, so a run that stops early leaves only complete asserts.
- **Every run is recorded,** as a compact run report (`enrichment/run@0`) with counts only: items read, values computed, recorded, unchanged and unmapped, the budgets used and the stop reason, with its read basis and its `tool`.
- **Only values whose staleness is detectable are recorded.** A recorded derived enrichment describes its own position. Only `facet-mapping` and `normalise` values may be recorded (**Decided (30 November 2026)**, [question 1](#17-open-questions)), because their only inputs are the object's own record lane and the hash-named rule set, mapping and dictionary; a rule set that sets `record: on-change` for any other method does not count (`P_ENRICH_RULES`). For those two, the test is complete: where a lane its basis read has moved since, or its rule set is no longer in force, a reader gets `P_ENRICH_STALE` beside it, and recomputes. Fitness facts, use records, links and groupings are projection-only, since an `approve` line, a clock expiry or a change on another subject would leave a recorded copy stale with no notice.
- **No model in a derived result.** A model may help an enricher propose stated enrichment, choosing from candidates built in code, with only candidates it repeats exactly kept. It never computes a derived value, a membership or a fitness result. For a summary or an extracted value, the candidates are parts or values that code takes from the object; whether a model may write a summary in its own words is [question 14](#17-open-questions).

## 10. Enrichment and the action gate [proposed]

The gate ([approvals.md 8.1](approvals.md#81-standing-approval-and-the-action-gate)) is unchanged. Its decided checks already settle how it treats enrichment:

- **Derived values only as the gate recomputes them.** Where the source or destination condition needs a derived fact, such as a target's grouping read through the profile's published mapping, the gate computes it from the log under the gate rule set in force at the position evaluated. It never takes a stored, recorded or projected enrichment.
- **A recorded enrichment is a statement.** An enricher's or a tool's enrichment assert has `on_behalf_of`, so it is `tool-stated`, and a basis that reads its lane fails `P_GATE_NOT_OBSERVED`. A person's stated enrichment is `stated`, which fails the same check in a lane the kind relies on. So no enrichment lane belongs in a kind's `relies_on`.
- **Fitness facts and use assessments neither stop nor pass the gate.** A person who doubts an object records a position, which the gate already reads (`P_GATE_UNDER_REVIEW`; [question 8](#17-open-questions)).

## 11. Schemas and codes [proposed]

Working names. The shapes are sketched here and specified in EN1 and EN2, with vectors.

**`enrichment/rules@0`**, a governance object recorded and approved by the enricher's owner:

| Member | Meaning |
|---|---|
| `enrichments` | Each derived enrichment: `name`; `method`, from a closed list (`normalise`, `classify`, `facet-mapping`, `links`, `groupings`, `fitness`, `use-record`); its inputs, or its `mapping` by hash; the `coordinate` name of a facet value; and `record`: `none` (projection only, the default) or `on-change` (an assert when the value, or the rule set version it cites, changes), allowed only for `facet-mapping` and `normalise` ([section 9](#9-between-turns-proposed)) |
| `uses` | Optional. The kinds of use of the uses list in force that it computes fitness facts for, by name only |
| `walk` | Optional. Hop kinds, maximum depth and maximum objects per walk; with no `walk`, no hops |
| `budget` | `seconds`, `items` and `writes` per run, within the ceilings the deployment publishes |
| `suppress_below` | Optional. N for counts shown beyond parties who may read every input; at least the deployment-wide minimum |

**`enrichment/uses@0`**, the deployment's uses list, a governance object recorded and approved under [approvals.md 5.3](approvals.md#53-changing-a-list-or-a-rule-set), with one current version:

| Member | Meaning |
|---|---|
| `uses` | The kinds of use: `use`; `checks` from the list in [section 7](#fitness-facts); the impact classes it can reach (`impact`), required where `checks` includes `assessed`; and an optional facet query in coordinate/0's tagged form (`facets`), naming its profile and dictionary. Never a kind of action |
| `stated` | Optional. Each kind of stated enrichment that counts (`classification`, `summary`, `extracted`, `relation`, `use-assessment`), with its allowed members, its reason codes, for a `relation` which of the relation codes fixed in `enrichment/statement@0` count, and the roles whose statements count, each on the approver list it names (`lists`), as `approval/gate@0` names its roles. For `summary` and `extracted`, also the device, installation or product record types its object may be of, and its bounds: the most parts, the most bytes a tool reads from the object and the most characters shown; and, where a model may take part, the evaluation set by hash and the longest age of a recorded evaluation run |
| `limits` | Optional. How many stated enrichments a tool may record per grant per window and, for `summary` and `extracted`, per subject per window; with no `limits`, no tool's statement counts |

**`enrichment/derived@0`**, a recorded derived value, by the enricher under its owner's grant: `enrichment` (the name in the rule set), `rules` (the rule set's id), `object` (the object's id), `tool` (a hash naming the enricher's version and configuration, as for a flag), and the value under its name: a tagged form under the `coordinate` name for a facet value; for a `normalise` value, the normalised form, under M2's named normalisation, of a field that M2's `mapping/0` classifies as inline and non-personal, which the log already holds. `ext["read-basis/0"]` names what it read, and its watermark is the value's position; `ext["approval/0"].grant` names its grant.

**`enrichment/statement@0`**, a stated enrichment: `kind`, `object`, `to` (a relation's other object), `values` (from the kind's allow-list only: a `classification` carries the field name and the facet id, never the source value or its hash), `use` and `result` (for a `use-assessment`), `reason` (a code), `rules` and `tool` (for a tool, as for a check), and, for a tool, `ext["read-basis/0"]` and `ext["approval/0"].grant`. For `summary` and `extracted` only ([section 3](#summaries-as-skim-text)): `method` (`excerpt` or `person`; [question 14](#17-open-questions) may add `model`), `calls` (where a model took part: each call's endpoint and the model that served it, by id from the deployment's published list, and the prompt template by hash), `parts` (how many), `ranged` (how many have a byte range; for an `excerpt`, every part), `cut` (whether a tool's reading stopped at the kind's bound) and `body` (the salted hash the blob store issued, only after M5's erasure); never `values`, `to`, `use` or `result`, since their text and values are only in the body. Its `prev` names only earlier versions in its own chain, never the object it describes.

**`enrichment/run@0`**, a run report: counts only, the stop reason, `rules`, `tool` and the read basis, on the enricher's own subject.

**A facet mapping** (working name `facet-mapping/0`): the profile's published mapping from source values to facets, published once beside its dictionary, as coordinate/0 requires ([Dictionary](../spec/coordinate-0.md#dictionary)). It names the source schema it reads by `schema.ref` and `schema.hash` ([D2](decisions.md#d2-point-at-the-existing-schema-dont-restate-the-domain)); a record under another schema version gets no value (`P_ENRICH_UNMAPPED`, naming the schema), as capture stops on `schema_changed`. It may name only fields that M2's `mapping/0` for that schema classifies as inline and non-personal. It is recorded in the log as an assert, with its dictionary, before any rule set names it, as M9 records a published dictionary, so the intake and any verifier recompute from the log alone. A new version keeps every field, value and facet entry and every `always` entry of the one before unchanged, and its dictionary extends the one before; any other change needs a new profile id. The example's shape is a sketch; its format and codes are for M4b to settle ([question 5](#17-open-questions)).

Codes are profile findings (`P_`), reported by verification. The intake refuses an object on those marked *intake*, naming every failed code. `P_ENRICH_ACTOR`, `P_ENRICH_OBJECT` and `P_ENRICH_RULES` are authority or integrity checks under the intake decision of 28 November 2026 ([roadmap](roadmap.md#open-questions-settled-confirmed-28-november-2026), item 3). `P_ENRICH_FIELD` and `P_ENRICH_DRIFT` are refused under the decision of 30 November 2026, which amends that rule for enrichment only (**Decided (30 November 2026)**, [question 13](#17-open-questions)): free text, a hash of a value or a body inline, and a recorded value that does not recompute, would otherwise stay in a log that cannot forget. `P_ENRICH_REPEAT` and `P_ENRICH_LIMIT` stay findings: the object lands with its code and counts for nothing, as with `P_BASIS_CITED_NOT_READ`. Verification repeats every check either way. Proposed: `P_ENRICH_EVALUATION` and `P_ENRICH_RANGE` are findings too; what the other codes add here for `summary` and `extracted`, and the rule that an enrichment's content is inline, are refused or recorded as the code they extend is; and the rule on `prev` in `P_ENRICH_OBJECT` is an integrity check, since an enrichment replaces only an earlier version of itself, so a `prev` that names anything else is a link that does not hold. Grant and basis codes are reused, not redefined: `P_GRANT_*`, `P_GOVERNANCE_ACTOR`, `P_RECORD_LANE_WRITER` and `P_BASIS_CITED_NOT_READ`.

| Code | Meaning |
|---|---|
| `P_ENRICH_ACTOR` *(intake)* | An `enrichment/derived@0` or `enrichment/run@0`, or an `enrichment/statement@0` by a `service:` or `agent:` actor, without `on_behalf_of` and `ext["approval/0"].grant`; or a `summary` or `extracted` whose `method` or `calls` its writer may not use ([section 3](#summaries-as-skim-text)) |
| `P_ENRICH_FIELD` *(intake)* | A member its schema does not allow for its kind, a value not on the closed list for it (except a `normalise` value of an inline, non-personal field, whose check is `P_ENRICH_DRIFT`), free text or a hash of a value read from an object in the log, a body inline, or an `ext` member other than `read-basis/0` and `approval/0` (an `ext["capture/0"]` would also put it in a record lane, where `P_RECORD_LANE_WRITER` already refuses it); content that is not `application/json` held `inline`, or a `content.uri`; for a `summary` or `extracted`, more parts than its bounds, for an `excerpt` fewer ranged parts than parts, or a `body` the blob store did not issue to its writer for its `object`, or that an earlier statement names |
| `P_ENRICH_OBJECT` *(intake)* | The object it names, or a relation's other object, is not held before it; the object it names is not on its subject; for an `enrichment/derived@0` or `enrichment/statement@0`, its `prev` names an object that is not an earlier version in its own chain, such as the object it describes; or, for a `summary` or `extracted`, the object it names is not a record the uses list allows for the kind, or a record-lane read in a tool's basis is on another subject ([section 3](#summaries-as-skim-text)) |
| `P_ENRICH_RULES` *(intake)* | An `enrichment/derived@0`, a run report or a tool's `enrichment/statement@0` cites no enrichment rule set; or it cites one that is not the single current, approved version at its position, or, for an `enrichment/derived@0` or a run report, one whose author and approver is not the grantor of the grant the object cites, or, for a tool's `enrichment/statement@0`, one not authored and approved by the tool's owner as deployment configuration names it; or it cites a name, kind or use that the rule set or the uses list in force does not list. A rule set does not count where it sets `record: on-change` for another method, names a mapping other than the profile's published one held in the log, or sets a budget above the deployment's ceiling |
| `P_ENRICH_REPEAT` | It repeats the current head of its own chain: the same value under the same rule set version; for a tool's `summary` or `extracted`, whose body cannot be compared, the same `object`, `method`, `rules` and `tool` as that head |
| `P_ENRICH_LIMIT` | A tool's stated enrichment over the uses list's limit for the window, or a recorded value past the rule set's `budget.writes` in one run, counted from the enricher's previous run report |
| `P_ENRICH_DRIFT` *(intake)* | A recorded derived value (`enrichment/derived@0`) differs from the recompute under its rule set at its watermark, as `P_GATE_MISMATCH` does for a gate result: refused at the intake, and verification repeats the check; a reader also shows it, for information and never as a refusal, beside a derived value that a basis names in its content and that differs ([section 8](#8-during-a-turn-proposed)) |
| `P_ENRICH_STALE` | Informational: at the position read, a lane its basis read has moved since its watermark, or its rule set is no longer in force; or a projected value that a turn could not show as current ([section 8](#8-during-a-turn-proposed)); or, for a `summary` or `extracted`, the object it names is no longer a head of its record lane, and the reader shows how many newer versions that lane holds |
| `P_ENRICH_UNMAPPED` | A source value the mapping does not list, or a record under a schema it does not name. The object gets no value under that rule set, and the run report counts it. M4b may name it in its own code space instead |
| `P_ENRICH_EVALUATION` | A `summary` or `extracted` whose `calls` show a model took part, where the latest approved `tool/evaluation@0` for its actor and the `tool` hash it cites, on the evaluation set the uses list names for the kind, is missing, older than the published age at its position, or has a gating case off its expected result, as `P_GATE_EVALUATION` tests for an action |
| `P_ENRICH_RANGE` | A `summary` or `extracted` body whose salted hash differs from `body`; or a byte range in it whose bytes in the object differ from the part it is given for, or, in an `excerpt`, that is out of ascending order or overlaps another. Reported by M4, verification and a reader wherever they can read what it needs; never refused, since the intake may not read a body |

## 12. Example [proposed]

A synthetic installation record captured into `catalogue-demo-register`, and its facets under coordinate/0's synthetic `catalogue-demo` dictionaries: the first version (`sha256:005aad78…`), and `catalogue-demo-v2` (`sha256:ac1f2e1c…`), which extends it with a `phase` family (`phase.single` 73, `phase.three` 79) and `product.heat-pump` (71). Both are vector dictionaries, not published ones. The record (`sha256:e9ab0236…`, at log position 3, with capture's `author` line) has this content:

```json
{"installation_id": "INST-TEST-000001", "installed_on": "2026-11-27", "jurisdiction": "VIC",
 "product_class": "inverter", "standards": ["AS/NZS 4777.2"], "supply": "three-phase"}
```

The profile's published mapping for the second dictionary (`evidence content-hash`: `sha256:dcb89e03…`) is below. Its value lists are cut short for the example; a published mapping lists every value in the source's code list. The first version (`sha256:60d2975e…`) names the first dictionary and has no `supply` entry.

```json
{
  "v": "facet-mapping/0",
  "profile": "catalogue-demo/0",
  "dictionary": "sha256:ac1f2e1c8dec7f4e6e81576ed82a86d0dcfc32214ee21a81fef72fc5b64d85e4",
  "input": { "system": "catalogue-demo-register", "type": "installation", "lane": "record" },
  "always": [ "record.installation" ],
  "fields": [
    { "field": "jurisdiction", "values": { "NSW": "jurisdiction.nsw", "VIC": "jurisdiction.vic" } },
    { "field": "product_class", "values": { "battery": "product.battery", "inverter": "product.inverter" } },
    { "field": "standards", "values": { "AS/NZS 4777.2": "standard.as-nzs-4777-2", "AS/NZS 5139": "standard.as-nzs-5139" } },
    { "field": "supply", "values": { "single-phase": "phase.single", "three-phase": "phase.three" } }
  ]
}
```

The enricher's owner, a synthetic pseudonym, authored and approved the rule set (`sha256:6601bbba…`, `{"approve":1,"author":1}`), content only:

```json
{
  "enrichments": [
    {
      "name": "catalogue-facets",
      "method": "facet-mapping",
      "mapping": "sha256:dcb89e03566714d4b03b3ed2cecbb0f51d0ac374bc921db41a685b9b4e7ec293",
      "coordinate": "facets",
      "record": "on-change"
    }
  ],
  "uses": [
    { "use": "chat-answer", "checks": ["observed", "current"] },
    { "use": "register-view", "checks": ["observed", "current", "approved"] }
  ],
  "budget": { "seconds": 900, "items": 10000, "writes": 2000 }
}
```

The owner's grant to the enricher (`sha256:a9dab6a3…`) lets it write `enrichment/derived` on `catalogue-demo-register` installation records. At a checkpoint covering entries 1 to 10, the enricher read the record and the rule set, applied the mapping, and, because the rule set says `on-change` and no value had been recorded, recorded:

```json
{
  "v": "evidence/0",
  "id": "sha256:946b2e63976e896444bd49d707d3240218ac4ef463f1e6cfca3865c792a769c4",
  "op": "assert",
  "schema": { "ref": "enrichment/derived@0", "hash": "sha256:d97ad7fa177c2c1140eaac1439b4fe1f625de5468d9686f1ec94deb4b4242b7a" },
  "subject": { "system": "catalogue-demo-register", "type": "installation", "key": "INST-TEST-000001" },
  "content": {
    "media_type": "application/json",
    "hash": "sha256:84eb786e3a3318b4c1ec6984ec5c3c3c0d2926f4d790d278cbe1acc51cea7cb7",
    "inline": {
      "enrichment": "catalogue-facets",
      "rules": "sha256:6601bbbaba17d64911c3ffc3ac7b00dae97de526d52df7d7bd09f93f904d4175",
      "object": "sha256:e9ab023651d24ffd04d76d7e88a38be48a229bd6e352c5021012f00026035f6c",
      "facets": {
        "profile": "catalogue-demo/0",
        "dictionary": "sha256:ac1f2e1c8dec7f4e6e81576ed82a86d0dcfc32214ee21a81fef72fc5b64d85e4",
        "coordinate": "91245"
      }
    }
  },
  "actor": { "id": "service:enrich-catalogue-test", "kind": "service", "on_behalf_of": "person:1e9933a00ab648cd094f9081746bb095" },
  "at": "2026-11-30T02:26:00Z",
  "prev": [],
  "ext": {
    "approval/0": { "grant": "sha256:a9dab6a35d985443bf41a54676e7c10d900aa9a2a59cd2fdb2ae3c6a7127e7a9" },
    "read-basis/0": {
      "as_of": {
        "clock": "recorded",
        "log": "sha256:496db1c5846276c21d84b10ad8d1c11f95deafc20c1c8be4bd49d6ccf5f04833",
        "checkpoint": {
          "id": "sha256:21a59aa600b5f7dcfdd10709d5c42f2d30d3e15b7f6c6e2ae84c7ff47536958f",
          "size": 10,
          "root": "sha256:dab4f6d01a302d8551d6769f4dac200a26734d6bae42b308b2c9be2ec6bf8bbd"
        },
        "watermark": {
          "seq": 10,
          "entry_hash": "sha256:6295f83d10cbd6af83071092de599d70218a2d3132e5be6806a9221964128844"
        }
      },
      "reads": [
        {
          "subject": { "system": "catalogue-demo-register", "type": "installation", "key": "INST-TEST-000001" },
          "lane": "record",
          "complete": true,
          "heads": [ { "id": "sha256:e9ab023651d24ffd04d76d7e88a38be48a229bd6e352c5021012f00026035f6c" } ]
        },
        {
          "subject": { "system": "catalogue-demo-enrichment", "type": "rule-set", "key": "ENRICH-RULES-TEST-0001" },
          "lane": "assert:enrichment/rules",
          "complete": true,
          "heads": [ { "id": "sha256:6601bbbaba17d64911c3ffc3ac7b00dae97de526d52df7d7bd09f93f904d4175" } ]
        }
      ],
      "left_out": [],
      "truncated": false
    }
  }
}
```

**Kept as first recorded.** These objects were recorded for the first draft of this note and are kept as recorded, so that their ids still verify. Five later points of [sections 9](#9-between-turns-proposed) and [11](#11-schemas-and-codes-proposed) are not in them: the uses would be in the deployment's `enrichment/uses@0`, with the rule set naming them only; the recorded value would carry `tool`; the mappings would name the source schema by hash; the mappings and dictionaries would be recorded in the log before the rule set names them, where here they were hashed but not recorded; and the run would end with an `enrichment/run@0` report on the enricher's own subject, under a grant that writes it. EN1's vectors use the shapes of section 11.

**Anyone holding the log can recompute it,** from the record, the mapping and the dictionary, with [`tools/reference/coordinate.mjs`](../tools/reference/coordinate.mjs):

| Under | Facets | Coordinate |
|---|---|---|
| Mapping v1, `catalogue-demo` | `record.installation`, `product.inverter`, `standard.as-nzs-4777-2`, `jurisdiction.vic` | `"1155"` (3 × 5 × 7 × 11) |
| Mapping v2, `catalogue-demo-v2` | The same four and `phase.three` | `"91245"` (1155 × 79) |
| Mapping v2, `catalogue-demo-v2`, for a record with no `supply` | The four | `"1155"` |
| Mapping v2 as cut short here, for a record in `QLD` | None: the example mapping leaves out `QLD`, though the dictionary has `jurisdiction.qld` (37); a full mapping would give it one | No value; `P_ENRICH_UNMAPPED` for `jurisdiction` |

- `check` of the five facets against the recorded `"91245"` is ok; of the four facets alone, `P_COORDINATE_DRIFT`. That recompute is what `P_ENRICH_DRIFT` rests on.
- Under the second dictionary, `divides("79", "91245")` is true: the record has three-phase supply. `decode("91245")` under the first dictionary gives `P_COORDINATE_UNKNOWN_FACTOR`, which is why the tagged form names its dictionary.
- The query `"231"` (installation records in Victoria under AS/NZS 4777.2) divides both `"1155"` and `"91245"`. The second mapping keeps every entry of the first and adds one, as [section 11](#11-schemas-and-codes-proposed) requires, so the record stays in every exact query it was in before.
- `"1155"` is this record's coordinate under mapping v1, and a record's coordinate with no supply under mapping v2. Only the rule set beside the value tells which, so a query for `phase.three` counts a value computed under v1 as not yet judged, never as not matching.

**Fitness facts** for the record at watermark 10, under the two uses the example's rule set lists, read as the deployment's uses list would hold them. They were worked by hand from the store's answers; no code computes them yet. In the example's deployment configuration, `service:capture-catalogue-test` is this system's capture service.

| Use | `observed` | `current` | `approved` | Result |
|---|---|---|---|---|
| `chat-answer` | pass: in the record lane, written by capture, with its `author` line | pass: the only head of its record lane, `op` `create` | Not a check for this use | `pass` |
| `register-view` | pass | pass | unknown: the log holds no approval rule set, so the status view gives `unknown` with `P_RULE_MISSING`; the record has no `approve` line either | `cannot-judge` (`approved`) |

What the example shows:

- **The record did not change.** Its id, its lane's heads and its label are the same before and after. The enrichment is a separate object, in lane `assert:enrichment/derived` on the record's subject.
- **A tool's statement, by its label.** The recorded value has `on_behalf_of`, so a reader labels it `tool-stated`, and a basis that read its lane would fail the gate's source condition. A tool that acts recomputes the coordinate instead.
- **Every version named.** The value names its rule set, the rule set names the mapping by hash, and the mapping and the tagged form name the dictionary.
- **Nothing personal.** Every value in it is a code, a facet id, an id or a hash.

## 13. Privacy [proposed]

- **Only what a detector may read.** A derived enrichment reads entry fields, ids, codes, inline values classified as non-personal and, where the data owner allows, keyed digests compared for equality; never bodies held by reference ([analytics.md principle 9](analytics.md#2-principles-proposed)). A field that M2's `mapping/0` does not classify as inline and non-personal gets no facet, no grouping and no fitness input beyond its class.
- **Harm reports are never an input.** They are never within a grant's read scope, and a tool learns of one only from the gate's result, with no id or reason code ([approvals.md 8.1](approvals.md#81-standing-approval-and-the-action-gate)). Whether a harm report stops an action is the gate's question alone, and no fitness fact or use record reads or counts one.
- **Nothing about people.** Actor ids and approval status are never facets ([coordinate/0 Privacy](../spec/coordinate-0.md#privacy)). No grouping is by party, premises or address ([section 6](#groupings)), and the use record and fitness facts are per object and kind of use, never per actor, asker, author or reviewer. Harm reports and use assessments are never counted, listed or ranked by author ([approvals.md 8.1](approvals.md#81-standing-approval-and-the-action-gate)).
- **Per object is not the same as not personal.** A use record or fitness fact about a record of a home's installation or device is information about that household, as [analytics.md section 3](analytics.md#3-the-scoring-question) says of a value about one device at a home. It is shown only to parties who may read the object and every input, never released as a list across objects, and never recorded ([section 9](#9-between-turns-proposed)).
- **Codes in the log, bodies by reference.** A stated enrichment carries only codes, ids, field names, the salted hash of a body and counts, never a hash of a value read from an object. A summary's text or an extracted value is its body ([section 3](#summaries-as-skim-text)), kept by reference in the erasable blob store with a random salt, only once M5's erasure exists; a body holds ids, codes and hashes only until the gated decision of [question 4](#17-open-questions). Nothing typed in a question or copied from a transcript goes into an enrichment.
- **A summary of a home's record is about that household.** A summary is shown only to parties who may read the object, with its text only to a person's own token and never exported, and names only a record, never an assert, so no summary describes one person's activity, checks, positions or reviews ([chat.md section 17](chat.md#17-what-is-not-proposed)). Its body is erased whenever the object's content is ([section 3](#summaries-as-skim-text)).
- **Small counts suppressed, never on request.** Counts shown beyond parties who may read every input, such as grouping sizes, come only from a recorded snapshot at a fixed period end, suppressed below N with the hold-back rule of [analytics.md section 4](analytics.md#4-trends-proposed). They are never computed at a read's watermark, as [chat.md section 3](chat.md#3-questions-become-exact-queries-proposed) requires for trends. No use record or fitness fact is ever shown beyond parties who may read the object and every input.
- **The log cannot forget.** A recorded enrichment is permanent, so recording is the exception (**Decided (30 November 2026)**, [question 1](#17-open-questions)), and the intake refuses free text, a hash of a value or a body inline (`P_ENRICH_FIELD`, [question 13](#17-open-questions)), and only synthetic data is used until M5 ([store/0 Privacy](../spec/store-0.md#privacy)).

## 14. What is not proposed

- No change to evidence/0, store/0, coordinate/0's operations or tagged form, the read labels or the action gate.
- No revision of any field of an object, no list of fields that may or may not be revised, and no merged record served in place of the object.
- No summary or extracted value written into an object or served in its place, no original listed in an enrichment's `prev`, and no enrichment used as stand-in content where an object is missing; and no topic lists, keyword index, relevance order or similarity search over skim text.
- No "latest wins" between authors, no overwrite, and no cap that removes or replaces an entry.
- No relation from free text, token overlap, similarity, embeddings, co-occurrence or being read together, and no ranking, boosting or ordering by relevance.
- No score, confidence figure, weight or trust class, for objects or for people, and no profile of any person, installer, reviewer or asker.
- No model in a derived value, a membership, a fitness result or a gate result.
- No reset of state in order to derive it again.
- No write to a system of record, no decision and no recall endpoint.

## 15. Where this lands

| Milestone | What this note uses or adds |
|---|---|
| [M1](roadmap.md#m1-verifiable-store-append-only-log-checkpoints-offline-verification) **[built]** | Content-addressed ids, attestations outside the object, two clocks, positions and checkpoints; `evidence store`, which built and checked the example |
| [M2](roadmap.md#m2-read-only-capture-from-a-synthetic-register) | Field classes and the versioned normalisation, which level 1 names by version; the erasable blob store for bodies |
| [M3](roadmap.md#m3-two-way-reconciliation-report-only-recorded-as-evidence) | Reconciliation classes, the input to `reconciled` |
| [M4](roadmap.md#m4-memory-reads-index-query-api-bundles-read-only-service) | Read labels, derived values beside heads, the read receipt (to which EN1 adds `via` and `enrichment`), `read-basis/0`, `history`, the approval-status and disagreement views as fitness inputs, grant-scoped tokens that bound every hop, the service's gate result for a proposed basis, and, late in M4 (early M6 at the latest), the assert intake through which enrichment is recorded. No M4 deliverable is added unless questions 5 and 6 are decided that way; EN2 extends the disagreement view's grouping to enrichment chains |
| [M4b](roadmap.md#m4b-coordinate-column-and-factor-table) | Factor rows, tagged-form codes and the synthetic dictionary; if question 5 is decided so, the facet mapping and its codes, and the mapping version each factor row was computed under |
| [M5](roadmap.md#m5-real-data-gate-trust-time-replication-privacy-operations) | Erasure, without which no body is written; key binding; the legal review; real data only after it |
| [M9](roadmap.md#m9-optional-centr0-profile-register-views-and-a-published-dictionary) | A published dictionary and mapping, each version an `assert`, so which version was in force at a position can be proved |
| [AN1](roadmap.md#analytics-track-proposed) | The shared facet list, the projection pattern and run reports |
| [CH1 and CH2](roadmap.md#chat-track-proposed) | `chat-answer` as a kind of use; derived values and stated enrichment shown with their labels; skim text shown after the item, never given to the model |

**Enrichment track [proposed].** The steps are planned only in the [roadmap's enrichment track](roadmap.md#enrichment-track-proposed):

| Step | Content | When |
|---|---|---|
| EN1 | Derived enrichment over a synthetic store: the `enrichment/rules@0` shape; the facet mapping, unless M4b has defined it; a projection in a service of its own, rebuilt from the log behind a watermark; level-1 values; level-2 relations, with the reverse-reference read `named_by` and walks recorded with `via`; groupings with their subject counts; level-3 fitness facts and use records for a first closed list of uses, under a synthetic `enrichment/uses@0`; the reader carrying them in the read receipt's `enrichment` member. Vectors: the projection equals the recompute; a repeat run appends nothing; a faceted query and a read of a record lane return the same rows however much enrichment accumulates; a dictionary extension computed into a new projection beside the old; `cannot-judge` for an unknown input; each walk limit and each hop a walk never follows; a projected value with a moved input head recomputed. An independent JavaScript reference for the shapes, the mapping and the fitness checks | After M4b |
| EN2 | Recorded enrichment through the assert intake: `enrichment/derived@0`, counting for nothing unless it recomputes; `enrichment/statement@0` with codes only; `enrichment/run@0`; background enrichers under grants; people's use assessments; the disagreement view's grouping of enrichment heads by chain. Vectors: a recorded value that does not recompute and a statement with free text, a hash of a value or a body inline, each refused (**Decided (30 November 2026)**, question 13); a recorded `normalise` value of an inline, non-personal field, accepted; a repeat and a statement over its limit, each a finding; a run stopped by each budget and by `grant-ended`; and two chains in one lane that are not a disagreement. Summaries and extracted values, proposed: `summary` and `extracted` statements with a body by reference, and the reader's checks and fixed lines for skim text, with vectors for a method its writer may not use, a `body` the blob store did not issue, one that names the object it describes in `prev`, and one that names an assert or an object on another subject, or reads another subject in its basis (each refused); one whose object is not in its basis, one with a model's calls and no current evaluation run, and one over a limit (each a finding); a body or byte range that does not match, and ranges out of order; an object's lane with a newer head; a tool's summary not yet approved; a right-to-left override in a body; each fixed line; and a read receipt that passed an object on only through a summary. The checks that read a body use synthetic bodies given to the verifier and the reader as test fixtures only, never written to a store or blob store, so the defaults of questions 4 and 10 hold for every body written; the erased-text line and the erasure of a body with its object's content are tested once M5's erasure exists | After the assert intake (late in M4, early M6 at the latest) |
| EN3 | Real data, only after M5 and the legal review, with the agreement of each system's owner, once the gated points of [section 17](#17-open-questions) are decided | After M5 |

Each step ends at a gate: its deliverables are documented and its vectors pass before the next step starts. The enrichment track is not yet sized. Each step is sized on its own and adds nothing to the figures of the milestones it follows: EN1 once M4's sizing is done, EN2 once the intake's timing is fixed, and EN3 after M5.

## 16. Limits and risks

- **A derived value is only as good as its rule.** A wrong mapping gives exact, recomputable, wrong facets. The mapping is published and versioned so that the error can be found and fixed in a new version, not hidden.
- **A recorded value is permanent.** The log cannot forget, so a recorded enrichment with a mistake stays, correct only for its own rule set and position. Recording is the exception, with codes and ids only and, for a `normalise` value, the normalised form of an inline, non-personal field the log already holds ([section 11](#11-schemas-and-codes-proposed)).
- **Volume.** Enrichment of every object read could fill lanes and views. Projection is the default, recording is capped, and scans are scoped by lane.
- **A label can be skipped.** A person or a model may treat a stated enrichment as if it were the record. The fixed order, the labels and the fixed line are there for that; they cannot make anyone read them.
- **Skim text can be read instead of the record.** A person may read a summary and not open what it names, and a summary leaves things out. The order, the label and the fixed line are there for that; they cannot make anyone open it. A matching sentence shows only that its words appear in the object, not that the summary is fair or complete.
- **Which records get reviewed.** A rule set that enriches some records more than others can still change which records people review. Rule sets are published and reviewed, and nothing is ranked.
- **Cost grows with the log.** A rebuild reads every input. Budgets bound each run, and EN1 measures cost on reference hardware against a fixed floor (an exact query returns the same rows) rather than asserting wall time on shared hosts.
- **Before M5, nothing here is accountability evidence.** The approval of a rule set shows what was recorded, not who stood behind a key.
- **The prototype is a design aid.** The script behind the example is not a specification and not conformance code.

## 17. Open questions

On 30 November 2026 the project maintainer decided questions 1, 4, 7 and 13, each as proposed, and added a rule to question 4, which the maintainer clarified the same day ([roadmap](roadmap.md#enrichment-decisions-confirmed-30-november-2026)); each is marked **Decided (30 November 2026)**. The other questions are not decided: each has a recommendation for the project maintainer. Points that need a decision outside the project are marked gated, with who decides, before when, and the default until then, and they stay gated, the gated part of question 4 included. Questions 14 and 15, added after that clarification, are proposed.

1. **Are derived enrichments recorded in the log, or only projected?**
   - **Decided (30 November 2026):** projected by default. Recorded (`record: on-change`) only where something outside the projection relies on the value, such as a published snapshot, an export to another body or a recorded answer; only for `facet-mapping` and `normalise` values; and counting for nothing unless it recomputes (`P_ENRICH_DRIFT`).
   - Why: the recompute is the authority either way, and the log cannot forget. Recording everything would fill lanes and views with values anyone can recompute.
2. **Who owns an enrichment rule set, and what can a stated enrichment do?**
   - Proposed: as for a detector, the enricher's owner authors and approves its rule set, a governance object: what it derives, its walks and its budgets. The kinds of use, their checks, the kinds of stated enrichment that count, the roles they count from and the limits on tools' statements are the deployment's, in its uses list (`enrichment/uses@0`), approved under [approvals.md 5.3](approvals.md#53-changing-a-list-or-a-rule-set). This adds `enrichment/rules@0`, `enrichment/uses@0` and the recorded facet mapping (`facet-mapping/0`) to approvals.md's list of governance schemas. A stated enrichment adds no review step and changes no status. A deployment's approval rules could later name a kind, as they name a check ([analytics.md question 3](analytics.md#12-open-questions)), with `positions_from` to settle disputes, but none does by default.
   - Why: how a tool works stays with its owner, but no owner sets the checks by which its own tool's output is judged, as the deployment, not a detector's owner, decides what a flag can do.
3. **Which kinds of stated enrichment, and from whom?**
   - Proposed: a closed list to start: `classification`, `summary` and `extracted` (level 1), `relation` (level 2) and `use-assessment` (level 3), each counting only from the roles the uses list names, and a tool's only once a person listed in that role, other than its `on_behalf_of` and its rule set's author, approves it. That a summary and an extracted value are enrichment is decided under question 4; each holds its text or values as a body by reference, only after M5 ([section 3](#summaries-as-skim-text)).
   - Why: a short closed list can be tested and reviewed; free-form statements could not be.
4. **May a model produce stated enrichment, and when?**
   - **Decided (30 November 2026):** on synthetic data only before M5, choosing from candidates built in code, with only candidates it repeats exactly kept, after a recorded evaluation run (`tool/evaluation@0`); never in a derived value. The maintainer added a rule, and clarified it the same day: a revision can name what it was made from, but it is a new evidence object, never an edit. Enrichment improves an object's metadata and never changes its substance. A summary, added as skim text for quick review, is enrichment, and so is an extracted value. Every stated enrichment, a summary included, is a new evidence object that names the object it describes by id and is never part of it, a change to it or a stand-in for it; it can have versions, each another new object that names that object again and lists the version before it in `prev`; the object never changes, and it is never in an enrichment's `prev`, which lists only what an object replaces. A change to an object's substance is never enrichment. This replaces the reading recorded earlier the same day, which put summaries and extracted values outside enrichment. A summary's text and an extracted value are bodies, and wait for M5's erasure. How they are recorded, checked and shown is proposed ([section 3](#summaries-as-skim-text)).
   - Why: a model's output is a claim the log cannot recompute. It can help a person find a gap, not decide one.
   - **Gated:** each deployment, with the M5 legal review and the adopting body's own assessments under the government AI policy, decides whether any model proposes enrichment on real data, and what an enrichment body may hold, before EN3. Until then, synthetic data only, and a body holds ids, codes and hashes only.
   - Proposed, for the project's own vectors only: a test fixture made from synthetic records, given to the verifier and the reader in tests and never written to a store or blob store, may hold the synthetic text a summary or an extracted value would hold. A fixture is not a body under the gated default above, which still holds for every body written: until the gated decision, a body holds ids, codes and hashes only, and, by the default of [question 10](#17-open-questions), none is written. So, on the gates as they stand, no deployment shows skim text before M5.
5. **Where do the facet mapping's format and codes live?**
   - Proposed: in M4b, as its "stated rule for which facets each record has", with vectors and an independent JavaScript reference; `P_ENRICH_UNMAPPED` then becomes M4b's code. Every derived value names its rule set, and so its mapping, beside its tagged form. M4b records, for each row, the mapping version it was computed under, and answers a query on a family that an older mapping does not read as the count it could not judge, never as not matching. coordinate/0's rule that rows stay valid unchanged holds for decoding, not for membership in a new family.
   - Why: the tagged form names only the dictionary, so otherwise a mapping change could change a coordinate under the same dictionary id, as the Kernel/2 draft already notes for its own rules ([Kernel/2 section 6](kernel-2.md#6-versioning)), and M4b's index and the enrichment projection would give different memberships.
6. **How are walks read and recorded?**
   - Proposed: composed by the reader from `get`, `history` and one new reverse-reference read, `named_by`, over the typed references each schema declares, with hop limits published per tool. The read receipt carries `via`; a basis records each walked object it relies on as its own exact `get` read, and `read-basis/0` gets an optional `via` in `reads[]` if M4 takes it, and otherwise the read receipt alone carries it.
   - Why: exact reads keep every hop verified and within scope, and need no traversal language.
7. **Do impact assessments cover uses that are not actions?**
   - **Decided (30 November 2026):** yes, for fitness facts only, as a change to EG1's `approval/impact-assessment@0`: it may name a kind of use from the uses list, on a key in a namespace of its own (`use:` followed by the use's name), so that it never adds a head to the lane of a gate kind's assessment, and it counts once two persons in the gate rule set's assessor role approve it, as now. The gate never reads that namespace and still reads only the assessments for its own kinds of action.
   - Why: risk depends on the use (a register view published to the public reaches more people than one reviewer's answer), and people already record these assessments.
8. **Should the gate ever read fitness facts or use assessments?**
   - Proposed: no. The gate recomputes its own checks, and a person who doubts an object records a position, which the gate already reads. Revisit only if a use needs it, by a decision on the gate itself.
   - Why: one authority for each action; fitness facts are explanations.
9. **Who may read use records and fitness facts?**
   - Proposed: as for aggregate flags, only parties who may read the object and every input system; nothing of a use record or fitness fact goes beyond them, and beyond them only grouping sizes at or above N, from recorded snapshots at fixed period ends ([section 13](#13-privacy-proposed)).
   - Why: a use record draws on bases, answers and outcomes across systems.
   - **Gated:** deployments and data owners, with the M5 legal review, set N and decide whether any count leaves the deployment, before EN3. Until then, none does, and every count is synthetic.
10. **How long are recorded enrichments, run reports and bodies kept?**
    - Proposed: as for flags and run reports ([analytics.md section 8](analytics.md#8-privacy-records-and-fairness-proposed)): projections can be deleted on their own; anything recorded is kept as long as the log.
    - **Gated:** the M5 legal review and the records authority of the body that holds them decide, before any real-data enrichment is recorded (EN3). Until then, synthetic records only, and no bodies.
11. **What budgets?**
    - Proposed: each rule set publishes its own, within ceilings the deployment publishes. The example's 900 seconds, 10,000 items and 2,000 writes are synthetic.
    - **Gated:** each deployment sets its ceilings from measurements on its own hardware, before EN3. Until then, synthetic values only.
12. **Which formats get an independent JavaScript reference?**
    - Proposed: the rule set, the recorded value, the statement, the facet mapping, and the mapping and fitness functions, which others must reproduce; run reports and projections get Rust-only golden files ([roadmap decision 5](roadmap.md#decisions-confirmed-26-november-2026)).
    - Why: anyone holding the log should get the same derived values in any implementation.
13. **May the intake refuse enrichment on form, repetition, limits and drift?**
    - **Decided (30 November 2026):** refuse `P_ENRICH_FIELD` (free text, a hash of a value or a body inline, because the log cannot forget) and `P_ENRICH_DRIFT` (as `P_GATE_MISMATCH` is refused); record `P_ENRICH_REPEAT` and `P_ENRICH_LIMIT` as findings, as the gate records its limits. This amends the intake rule of 28 November 2026 for enrichment only. The `P_ENRICH_DRIFT` refusal is of a recorded `enrichment/derived@0` whose value does not recompute; a reader that shows the code beside a value a basis names in its content does so for information, never as a refusal.
    - Why: the 28 November rule refuses only authority and integrity failures ([roadmap](roadmap.md#open-questions-settled-confirmed-28-november-2026), item 3), so these refusals needed a decision of their own. Before it, each was a finding and the object counted for nothing; only synthetic data is used either way.
14. **May a model write a summary in its own words?**
    - Proposed: yes, for `summary` only, which would amend the decision on question 4 for that kind and add the method `model`: within a tool under its grant, after a current recorded evaluation run on the evaluation set the uses list names, with each call recorded in `calls`, the text held by reference, and synthetic data only until the gated decision of question 4. For every other kind, a model only chooses from candidates built in code. Until this is decided, the decision on question 4 holds for summaries too: a model only chooses among parts that code takes from the object, so a tool's summary is an excerpt.
    - Why: question 4 as decided lets a model only choose from candidates, and a summary is now enrichment. A summary in a model's own words can be easier to skim, but it can say what the object does not, and only its parts with byte ranges can be checked against the object.
15. **Should a tool's summary be shown before a person reviews it?**
    - Proposed: no. Until a person in the role the uses list names approves it, only a person who may approve it and read the object sees it, to review it.
    - Why: skim text is for quick review, and approving every summary takes people's time; but a tool's statement counts only once a person approves it ([section 7](#peoples-assessments)), and showing one before that would be the first exception.

## Appendix: how the examples were checked

All data is synthetic. The `evidence` command-line tool was built from this repository at commit `47ed009` (`cargo build -p evidence-cli --locked`) and run in a scratch directory. Seeds are development keys from `evidence keygen`, made for these runs only, and the owner's id is a random synthetic pseudonym. The schema hashes of `catalogue-demo-register/installation@1`, `enrichment/rules@0`, `enrichment/derived@0` and `approval/grant@0` are SHA-256 of placeholder schema files made for this example, and the two facet mappings were hashed with `evidence content-hash`. None of these files is in this repository. Coordinates were computed with [`tools/reference/coordinate.mjs`](../tools/reference/coordinate.mjs) on `test-vectors/coordinate/dictionaries/valid/catalogue-demo.json` and `catalogue-demo-v2.json`. Each JSON block above was copied out and checked: `evidence verify` gives `ok` with the id shown, `evidence content-hash` of the mapping gives the hash shown, and the record's and the rule set's content are the `inline` members of the sealed objects.

- **Store.** `evidence store init st --name enrichment-demo --seed keys/store.seed` (entries 1 and 2). Then, each with `store append … --if-heads none` and `store attest`: the installation record `INST-TEST-000001` (`sha256:e9ab0236…`, entry 3), an `op: create` by `service:capture-catalogue-test` at `2026-11-30T01:00:00Z`, with capture's `author` line (4); the rule set (`sha256:6601bbba…`, 5), on `catalogue-demo-enrichment`/`rule-set`/`ENRICH-RULES-TEST-0001`, with the owner's `author` (6) and `approve` (7) lines; and the owner's grant to the enricher (`sha256:a9dab6a3…`, 8), on `catalogue-demo-enrichment`/`grant`/`GRANT-TEST-0004`, with its `author` (9) and `approve` (10) lines. Then `evidence store checkpoint st --seed keys/store.seed` (entries 11 and 12, covering 1 to 10). The grant names the store's log id in `log`, writes `enrichment/derived` on `catalogue-demo-register` installation records, reads `catalogue-demo-register` and `catalogue-demo-enrichment`, signs `author` only, and is valid from `2026-11-30T00:00:00Z` to `2026-12-30T00:00:00Z`.
- **Enricher.** A short script, not in this repository, read the record at that checkpoint, applied the mapping and encoded the facets with the JavaScript reference. The recorded value was sealed, signed `author` by the enricher and appended with `--if-heads none` (13), with its line (14). Then a second checkpoint (15 and 16, covering 1 to 14).

| Command (`obj/` and `att/` are the sealed files) | Result |
|---|---|
| `evidence verify obj/record.json --attestations att/record.jsonl --require author` | exit 0, `ok`, `{"author":1}` |
| `evidence verify obj/rules.json --attestations att/rules.jsonl --require author --require approve` (and the grant) | exit 0, `ok`, `{"approve":1,"author":1}` |
| `evidence verify obj/derived.json --attestations att/derived.jsonl --require author` | exit 0, `ok`, `{"author":1}` |
| `evidence verify obj/derived.json --store st` | exit 0, `ok` |
| `evidence content-hash` of the recorded value's `inline` member | `sha256:84eb786e…`, its `content.hash` |
| `evidence store heads st catalogue-demo-register installation INST-TEST-000001` | `{"heads":["sha256:e9ab0236…"],"lane":"record"}`: the enrichment left the record lane's heads alone |
| The same with `--lane assert:enrichment/derived` | One head: the recorded value |
| `evidence store get st sha256:e9ab0236… --require author --require approve` | exit 1, `E_ATTESTATION_MISSING`, `{"author":1}`: the record has no `approve` line |
| `evidence store verify st` | exit 0, `ok`, `"checked":{"attestations":9,"checkpoints":2,"entries":16,"objects":5}`, forks 0, `at_after_received` 0, no findings, covered size 14 |
| `evidence store export st --out st-export`, `store verify` of the export, `store import`, then the `--lane` heads on the imported store | The same report, with `"source":"export"`; one head: the recorded value |
| The script on the held record with mapping v2 and `catalogue-demo-v2`, then `check` against the recorded value | `"91245"` from the five facets; `check` ok |
| The same with mapping v1 and `catalogue-demo` | `"1155"` |
| The same with mapping v2, on a copy of the record without `supply` | `"1155"`, under `catalogue-demo-v2` |
| The same, on a copy with `jurisdiction` `QLD` | No coordinate: the mapping has no facet for the value |
| `check` of the four facets against `"91245"`, under `catalogue-demo-v2` | `P_COORDINATE_DRIFT` |
| `extends` of `catalogue-demo` by `catalogue-demo-v2`, and the other way | ok; the other way, `P_COORDINATE_NOT_EXTENSION` with `family` |
| `decode("91245")` under each dictionary | The five facets under `catalogue-demo-v2`; `P_COORDINATE_UNKNOWN_FACTOR` under `catalogue-demo` |
| `divides` under `catalogue-demo-v2` | `"79"` and `"91245"`: true; `"79"` and `"1155"`: false; `"231"` and each of `"1155"` and `"91245"`: true |
| `encode` of the four facets with `phase.single` and `phase.three`, under `catalogue-demo-v2` | `P_COORDINATE_CARDINALITY` with `phase` |

- **Ids.** The record and the rule set cite no checkpoint and no log, so with the inputs given here, and the same placeholder schema files, they have the same ids on every build. The grant names the store's log id, and the recorded value its grant and the checkpoint, which depend on the store key and the time, so their ids differ between builds.
- **Fitness facts.** Worked by hand from `store heads`, `store get` and the absence of any approval rule set in the log; no code computes them yet.
- **Prototype.** The script that applied the mapping is a design aid. It is not a specification and not conformance code.
