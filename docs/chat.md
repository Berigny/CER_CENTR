# A chat interface over the evidence (design note)

**Status:** draft for discussion, 29 November 2026. Design input for [M4](roadmap.md#m4-memory-reads-index-query-api-bundles-read-only-service) (reads, tokens and views), [M4b](roadmap.md#m4b-coordinate-column-and-factor-table) (faceted questions), [M5](roadmap.md#m5-real-data-gate-trust-time-replication-privacy-operations) (real data, key binding and review), [M6](roadmap.md#m6-requests-and-the-outbox-as-evidence-in-shadow-mode-no-write-code) (continuity notes and requests) and the proposed [chat track](roadmap.md#chat-track-proposed). Nothing in it is built, and nothing in it has been decided: every point is proposed unless it is labelled **[built]**, and the [open questions](#16-open-questions) carry recommendations, not decisions. All data is synthetic, and every evidence object in the examples verifies with the `evidence` command-line tool ([Appendix](#appendix-how-the-examples-were-checked)). Not an official publication of any agency; it describes no agency's process, and no agency uses, plans or has endorsed what it describes (see the [README](../README.md) notice).

**Scope:** how a chat interface would answer questions about records from this layer, and what it would be good for. Synthetic or public data only until the real-data gate (M5). The chat reads; it never writes to a system of record, approves nothing, makes no automated decisions, and does not score, rank or group people, businesses or households.

**Labels.** **[built]** is in the code today. **[proposed]** is a design for a later milestone. **[gated]** is a default that waits for a decision outside the project; nothing real proceeds on it until that decision is made.

## In short

- **A chat is one more tool.** It is an enrolled agent that acts for the signed-in person under that person's grant, through the same hooks as any other tool ([approvals.md section 8](approvals.md#8-hooks-for-tools-proposed)). Nothing in evidence/0, store/0 or the hooks changes for it.
- **It answers only from what it read.** Each turn runs the [turn-by-turn reader](turn-reader.md#the-four-steps) at a checkpoint before the model sees anything. The model phrases an answer over the verified items it is given, and code checks the answer before anyone sees it. The reads are the evidence; the model's text is not.
- **Every claim names its source.** Each cited item carries its object id, its log position and its read label (`observed`, `stated`, `tool-stated` or `note`), and every answer names the log, checkpoint, watermark and clock it was read at. A cited id that the reader did not verify is a named finding (`P_BASIS_CITED_NOT_READ`), and the sentence resting on it is not shown as sourced.
- **It says what it did not read:** the scopes it left out, with a reason from a closed list; whether a limit cut the read short; and *membership verified, completeness unknown* where the reader could not establish the heads.
- **Questions become exact queries, shown back.** A question becomes one of M4's query operations, or a faceted query under a named [coordinate/0](../spec/coordinate-0.md) dictionary, validated in code and shown with the answer. There is no similarity search and no ranking.
- **Routine answers leave nothing in the store.** They leave a value-free read receipt and answer record in the chat's own log. An answer that someone will act on is recorded in the store first, as an `assert` carrying its read basis, and counts only once the person it was made for approves it.
- **It drafts; people decide.** The chat never signs `approve`, never settles a disagreement and never writes a record. It can draft a statement or, from M6, a request for the person to review and sign, and only when that person starts it.
- **Conversations stay out of the log.** Questions and answers are kept, if at all, in the chat's own erasable store. The log holds ids, codes and hashes.
- **Before M5, nothing it shows is accountability evidence,** and every answer says so.

## Terms

- **Chat:** a tool that takes a person's question in plain language and answers it from the layer's verified reads. It is an `agent:` actor.
- **Turn:** one question and its answer.
- **Asker:** the signed-in person a turn is for. The chat acts for them only under their grant.
- **Query:** the structured read a question becomes: one operation from a closed list, with its subject or scope, lane, clock, position and limits.
- **Context pack:** the verified items the model is given for one turn, built from the basis, with ids, labels and positions.
- **Answer record:** the chat's own value-free record of a turn, kept in its own log ([section 4](#4-the-answer-contract-proposed)).
- **Transcript:** the text of questions and answers, kept only in the chat's own erasable store ([section 7](#7-transcripts-and-records-proposed)).
- **Recorded answer:** an `assert` in the store that records an answer an action relies on, with its read basis ([turn-reader.md](turn-reader.md#reads-that-become-evidence)).
- **Read label:** `observed`, `stated`, `tool-stated` or `note`, as M4's read hook gives them ([approvals.md section 8](approvals.md#8-hooks-for-tools-proposed)).

## 1. What a chat would be for [proposed]

The layer already answers exact questions through its command-line tool **[built]**, and M4 adds a query API, views and bundles. A chat puts those reads behind plain language for people who do not write queries, and keeps every answer checkable. It adds no data, no new kind of record and no decision. What it saves is time: finding the right records, reading the codes, and gathering the sources behind an answer.

| Who | Example question | What the answer contains | Rests on |
|---|---|---|---|
| Staff of the body that runs a deployment | "What did the certified product list show on 1 March?" | The register snapshot recorded nearest before that date on the named clock, its id and watermark, and whether a later snapshot changed the entry | Register snapshots, [M9](roadmap.md#m9-optional-centr0-profile-register-views-and-a-published-dictionary) |
| | "Who approved this installation record, and under which rule set?" | The status from the approval-status view, the rule set by id, each step with the lines that filled it (as pseudonyms, and only for parties entitled to approval history), and the lines that did not count and why | [approvals.md section 6](approvals.md#6-approval-status-proposed), M4 |
| | "What changed on this record since my last review?" | The record lane's history between the two positions, each version cited by id and position and labelled `observed`, with capture lag | `history` and `as_of`, M4 |
| | "Why is this record awaiting approval?" | The status, the steps still unmet and `next`, in plain words with each code beside it: what would move it on and who can still supply it, never a task for anyone | [What would move a status on](approvals.md#what-would-move-a-status-on) |
| | "Explain this flag." | The flag's facts: the detector, its rule set by id, what was measured, the threshold and the result code, with its read basis; a prompt for review, not a finding about anyone | [analytics.md 5.4](analytics.md#54-the-flag), AN1 |
| Installers and suppliers | "Is my commissioning record approved, and what is it waiting for?" | The status of their own records only, and what would move each on (`next`), worded as what is missing, never as a task | A grant whose read scope covers their own records |
| Reviewers and auditors | "Show me what this answer rested on." | The answer's basis (log, checkpoint, watermark, heads and left-out scopes) and the commands that re-run the reads without the chat | The recorded answer or the answer record |
| | "Does every citation verify?" | Each cited id checked against the basis and verified against the log, with any finding | `read-basis/0` checks, M4 |
| Developers and integrators | "What query did my question become?" | The exact validated query: operation, subject, lane, clock and limits, and for a faceted question the coordinate and dictionary id | [Section 3](#3-questions-become-exact-queries-proposed) |
| The public, where a deployment publishes register views | "Was product model INV-TEST-10K on the certified product list on 1 March?" | An answer from published register snapshots only, with the snapshot's id and watermark; no pseudonyms and no per-record status | Published snapshots only, M9 **[gated]** |

What it is not for:

- **Deciding anything.** It does not assess compliance, eligibility or conduct, and gives no view on whether a person or business has done anything wrong. A status is a review status with no effect outside this layer ([approvals.md section 6](approvals.md#6-approval-status-proposed)).
- **Answering from general knowledge.** If the reads do not answer the question, the chat says so. It never presents what the model knows in general as if it were the record.
- **Searching free text.** M4 serves exact, bounded reads, with no search by similarity and no recall endpoint ([roadmap M4](roadmap.md#m4-memory-reads-index-query-api-bundles-read-only-service)).
- **Watching people.** It answers about objects and records, never about a person's activity, and never groups, counts or ranks by person.

The gain is speed with sources: a person gets an answer in plain words, with the exact reads behind it, which anyone holding the log can re-run without the chat or the model.

## 2. How a turn works [proposed]

Every turn runs the same steps. Steps 3, 4, 5 and 10 are the reader's four steps ([turn-reader.md](turn-reader.md#the-four-steps)); the rest are the chat's own.

```text
question -> 1 check input -> 2 build the query, validated in code -> 3 verify -> 4 heads at a checkpoint
         -> 5 read receipt (chat's log) -> 6 context pack -> 7 model phrases -> 8 post-checks
         -> 9 answer shown; answer record (chat's log)
         -> 10 only if someone will act on it: recorded answer in the store, then the asker's approve
```

| Step | What happens | Who | Writes |
|---|---|---|---|
| 1. Check the input | The question is checked against published limits (length, rate). A question that names a serial number, an address or a person's name is not turned into a lookup ([cer-edge.md section 7](cer-edge.md#7-privacy)); the chat asks for the record's key or id instead | Code | Nothing |
| 2. Build the query | The question becomes one query from a closed list ([section 3](#3-questions-become-exact-queries-proposed)). The model may propose it as structured data; code validates it against the list, the dictionary and the grant's read scopes. An invalid query is refused with its code, never replaced by a default. A time phrase becomes explicit UTC bounds on a named clock, or the chat asks | Model proposes; code decides | Nothing |
| 3. Verify | evidence/0 steps 1 to 5 and the attestations, and an inclusion proof against a checkpoint ([evidence/0 Verification](../spec/evidence-0.md#verification)). A read outside the grant is refused by M4's token (403) and becomes a `left_out` scope with reason `not_permitted` | Reader | Nothing |
| 4. Establish the lane | The heads at the checkpoint, the lane as of that position, and derived values recomputed where the lane's profile defines them. If the heads cannot be established: *membership verified, completeness unknown* | Reader | Nothing |
| 5. Read receipt | One per subject and lane read, in the [read receipt's shape](turn-reader.md#shape) | Reader | The chat's own log |
| 6. Context pack | The verified items only, each with its id, label, log position and clock, and only the values the question needs, in a fixed order. Keyed digests and by-reference values are named, never given. The pack is passed to the model as quoted data inside the person's turn, never as instructions, and its hash is kept | Code | Nothing: the pack can be rebuilt from the basis |
| 7. Phrase | The model writes the answer from the pack only, with its citations as structured data. Code fills in numbers and quoted values from the pack | Model | Nothing |
| 8. Post-checks | Pure functions with fixed codes ([section 10](#10-controls-and-failure-modes-proposed)): every cited id is in the basis; every factual sentence cites an item; numbers and quotes match the pack; a reply that only says what it will do, or is empty, is caught; a named record that could not be read gets the fixed sentence of [section 4](#4-the-answer-contract-proposed). A sentence that fails is removed or marked, and the change is itself a finding shown with the answer | Code | Nothing |
| 9. Show and keep | The answer with its sources ([section 4](#4-the-answer-contract-proposed)), and an answer record | Chat | The chat's own log |
| 10. Record before acting | Only when the answer is the basis for an action on the tool owner's published list, or on the default list ([turn-reader decision 4](turn-reader.md#4-when-a-basis-assert-is-required)). The chat appends the recorded answer with its `author` line, gets the store's receipt, and only then shows the answer as recorded. The asker previews the object and accepts it with their own `approve` before acting on it | Chat, then the asker | The store |

Three rules hold across the steps.

- **The reader writes the basis; the model's citations are checked against it** ([turn-reader design rule 6](turn-reader.md#design-rules)). The model cannot add to what was read, and no limit silently drops a verified item.
- **Routine turns do not wait on the store.** A turn that records nothing writes only to the chat's own log, so a slow store cannot hold up a routine answer. A turn that records an answer shows it as recorded only once the store's receipt is back. If the append fails, the answer is not shown as recorded and the action does not go ahead ([turn-reader: who emits](turn-reader.md#who-emits)).
- **Retries do not duplicate.** The chat builds the recorded answer once, with `at` fixed, and keeps it before the first send. A retry resends the same bytes and the store answers `duplicate: true`. Recorded answers of one schema about one subject chain by `prev` and are appended with `if_heads` ([turn-reader: idempotency](turn-reader.md#idempotency)).

## 3. Questions become exact queries [proposed]

The query is the part of a turn that anyone can re-run, so it is exact, bounded and shown.

**A closed list of operations.** A query is one of these:

| Operation | Answers | From |
|---|---|---|
| `get` | One object by id, verified afresh; failures listed in `rejected[]` | M4 |
| `by_subject` | A subject's objects in log order, with a stable `seq` cursor | M4 |
| `state` | Current, forked, deleted or absent; the latest assert per schema; capture lag | M4 |
| `history` | Ancestors and descendants, with depth and `truncated` | M4 |
| `as_of` | Any of the above at a position: claimed `at`, or recorded (the largest `seq` with `received_at` at or before t) | M4 |
| `faceted` | Records whose coordinate the query divides, under a named dictionary, answered from factor rows | M4b |
| `status` | The approval-status view for one object id at a watermark | M4 |
| `flag` | A flag the token may read, with its rule set | AN1 |
| `snapshot` | A register snapshot at its recorded watermark | M9 |

Each query names its subject or scope, its lane, its clock and position, and its limits. Every M4 answer already carries the watermark, the clock, the echoed limits and a `truncated` flag computed by fetching one more than the limit ([roadmap M4](roadmap.md#m4-memory-reads-index-query-api-bundles-read-only-service)); the chat passes them through.

**Validated in code.** The model may propose a query as a small JSON object in one of these shapes. Code then checks it: the operation is on the list; the subject and lanes are inside the grant's read scopes; the limits are inside the published caps; a faceted query decodes under the named dictionary. A query that fails is refused with its code, and the chat says what to change. Every limit is enforced where the query is checked, not by asking the model to respect it.

**Faceted questions.** On the synthetic `catalogue-demo` dictionary of [coordinate/0](../spec/coordinate-0.md#worked-example) (id `sha256:005aad78…`), checked with the independent JavaScript reference ([Appendix](#appendix-how-the-examples-were-checked)):

| Question | Query | What the chat shows |
|---|---|---|
| "Installation records in Victoria under AS/NZS 4777.2" | `"231"` (3 × 7 × 11), which decodes back to `record.installation`, `standard.as-nzs-4777-2` and `jurisdiction.vic` | The query, its facets and the dictionary id, then the rows in log order: "N records match under dictionary `sha256:005aad78…` at seq X; showing the first K by seq". A record with coordinate `"1155"` matches; one with `"3255"` (New South Wales) does not |
| "… in Victoria and New South Wales" | `"341"` (11 × 31) | `P_COORDINATE_CARDINALITY` (`jurisdiction`): a record has one jurisdiction, so no record matches both. coordinate/0 has no "any of", which belongs to a query layer, so the chat offers two queries instead |
| "… for heat pumps" | `product.heat-pump` | `P_COORDINATE_UNKNOWN_FACET`: the dictionary has no such facet. The chat says so and does not substitute a nearby one |
| A pasted coordinate, `"97"` | `"97"` | `P_COORDINATE_UNKNOWN_FACTOR`, never an empty result ([coordinate/0 Indexing](../spec/coordinate-0.md#indexing)) |

**Order and counts.** Rows come in log order, or in the order of an explicit field, never by relevance; a coordinate has no meaningful order ([coordinate/0](../spec/coordinate-0.md#what-coordinate0-does-not-do)). An answer gives both the number of rows that match and the number shown. A count of rows the person may read one by one tells them nothing the rows do not. A count over data the person cannot read row by row, such as a trend, comes only from a recorded trend snapshot, with its small-count suppression, and is never computed on request ([analytics.md section 4](analytics.md#4-trends-proposed)).

**Time phrases.** "Last week" or "since 1 March" becomes explicit UTC bounds on a named clock: the store's (`recorded`) or the writers' (`claimed`). The chat shows the bounds before it runs the query. If a phrase does not parse, or the clock is unclear, it asks instead of guessing.

**Nothing fuzzy.** No embeddings, no similarity, no ranking and no fallback to a looser search. If an exact read finds nothing, the answer is "no records match query Q under dictionary D at seq X on the recorded clock" ([roadmap Risks](roadmap.md#risks)).

## 4. The answer contract [proposed]

### What a person sees

Each answer is shown as one card:

- **The answer,** in plain sentences. Each sentence that rests on an item carries a citation marker. Selecting it opens the item as the reader verified it, re-read at the cited checkpoint; the chat keeps no copy.
- **Sources:** one entry per subject and lane read, with its label, the number of items and their positions; and one per scope left out, with its reason in words and its code (`not_permitted`: "your grant does not cover it"; `out_of_scope`: "not read for this question"; `rejected`: "failed verification").
- **Where it was read:** the log, the checkpoint, the watermark and the clock, in UTC with `Z`.
- **Completeness:** "complete at this checkpoint", or *membership verified, completeness unknown*.
- **The query** it ran, with the dictionary id for a faceted question.
- **Derived values,** such as a coordinate, marked as computed by the reader and shown in coordinate/0's tagged form, never as part of a record ([coordinate/0 Tagged form](../spec/coordinate-0.md#tagged-form)).
- **Three fixed lines:** "This answer is a prompt for review, not a conclusion, and has no effect outside this layer." "Records are shown as observed by capture; a later change in the source may not be here yet." "Before key binding (M5), no approval shown here is accountability evidence."
- **Who asked:** "you", or "another person" for anyone else. Ids go only to the trace.

The worked example as the asker, reviewer 1 of [approvals.md section 3](approvals.md#3-parties-and-ids-proposed), would see it (synthetic):

> **Does commissioning record COM-TEST-000003 have every field the form rules ask for, and does the gateway's statement agree with its export limit?**
>
> All six fields that the form rules ask for are present in the captured record [1]. The gateway's statement was not compared: your grant for this chat does not cover edge-gateway-demo, so nothing from that system was read.
>
> [1] Commissioning record COM-TEST-000003, `sha256:4d9a98f3…`, log position 3, observed (written by capture).
>
> Read at log `sha256:2223392b…`, checkpoint `sha256:fef696a9…` (size 8), watermark seq 8, on the store's clock; complete at this checkpoint. Left out: edge-gateway-demo, your grant does not cover it (`not_permitted`). Query: `state` of the record lane. Check: required fields under rule set `sha256:923255b2…`, result `fields-present`, computed in code. Recorded as `sha256:26f8d614…` at log position 11, at your request.

### The answer record

The chat keeps one answer record per turn in its own log. Like the read receipt, it is tool-local and value-free: no question or answer text and no record value. It does name the asker and the chat by pseudonym, and a pseudonym is still handled as personal information ([approvals.md section 3](approvals.md#3-parties-and-ids-proposed)), so the chat's log is access-controlled and kept under the same retention rule as the transcripts ([section 7](#7-transcripts-and-records-proposed)). It names everything needed to re-run the turn's reads and check its citations.

| Member | Meaning |
|---|---|
| `v` | `"answer-record/0"` |
| `turn` | The content hash of the turn's transcript entry (question, answer, citations and a random salt), which is kept in the chat's own erasable store. Once the entry and its salt are erased, nobody can confirm a guessed question against the hash |
| `asked_at`, `asked_at_clock` | When the chat took the question, in UTC with `Z`, on the chat's own clock (`"tool"`) |
| `actor`, `on_behalf_of`, `grant` | The chat's agent id, the asker's pseudonym, and the grant in force |
| `query` | The validated query, exactly as run |
| `receipts` | The hashes of the turn's read receipts |
| `citations` | One per cited item: `log`, `seq`, `id` and `label`, and for a quoted value its `field` path |
| `checks` | Deterministic checks the chat ran in code, each with its rule set by hash and a result code |
| `left_out`, `truncated`, `complete` | As in the basis |
| `model`, `prompt`, `given`, `tool` | The model that actually served the turn, the prompt template by hash, the context pack by hash, and a hash naming the chat's version and configuration |
| `findings` | Post-check findings, with fixed codes |
| `refusal` | `null`, or a reason code from the closed list below |
| `recorded` | `null`, or the recorded answer's id and the store's receipt (`seq`, `entry_hash`) |
| `accountability` | `"not-established-before-key-binding"` until M5 |

The worked example's turn left one read receipt, in [the reader's shape](turn-reader.md#shape). Its content hash, `sha256:d7fffd200ff619c1a9a029fe335976949c60eee8ad72408b68dd9f3ca3357b78` (`evidence content-hash`), is what the answer record's `receipts` and the recorded answer's basis name:

```json
{
  "v": "read-receipt/0",
  "ok": true,
  "verified_at": "2026-11-29T00:48:19Z",
  "verified_at_clock": "tool",
  "subject": { "system": "installer-app-demo", "type": "commissioning", "key": "COM-TEST-000003" },
  "lane": "record",
  "as_of": {
    "clock": "recorded",
    "log": "sha256:2223392b3ad0ccf4d7aeafd045638401a3fb6069e6612835137ad5aa7c90ef4f",
    "checkpoint": {
      "id": "sha256:fef696a938f65d5c14d49d1aa72f8b94e454adf394cd657cd57a6794c745fb41",
      "size": 8,
      "root": "sha256:fe0869cb9248fea488d9333b62abad7196c2b1df8ee690a97283654392d50467"
    },
    "watermark": {
      "seq": 8,
      "entry_hash": "sha256:f96dd63965389194b08c58c0d507062c23c297cf1454c69acddca2b6e6ff6534"
    }
  },
  "complete": true,
  "heads": [{ "id": "sha256:4d9a98f3b4e058519d3add271c2d3d4bbed3bdfc4107bab561db762ca50201e9" }],
  "findings": []
}
```

Its answer record, whose content hash is `sha256:b9405a8b702b29a220705f5a5c7ba0196b7382b14e6a8a0ef16bc77c79d2faf0`:

```json
{
  "v": "answer-record/0",
  "turn": "sha256:925724f1d848733a52a91abaf8af2ea5a7e92982963401c6102be9132942265d",
  "asked_at": "2026-11-29T00:48:19Z",
  "asked_at_clock": "tool",
  "actor": "agent:daef7d9a2a914d80463e0a987925efd2",
  "on_behalf_of": "person:9cd0281eb4bd58de76acdefcb2125ab2",
  "grant": "sha256:ecda75f698c89f3fed187477dab58a2c6576368f8d6caab42b5d77e3a01cc4c7",
  "query": {
    "op": "state",
    "subject": { "system": "installer-app-demo", "type": "commissioning", "key": "COM-TEST-000003" },
    "lane": "record",
    "clock": "recorded"
  },
  "receipts": ["sha256:d7fffd200ff619c1a9a029fe335976949c60eee8ad72408b68dd9f3ca3357b78"],
  "citations": [
    {
      "log": "sha256:2223392b3ad0ccf4d7aeafd045638401a3fb6069e6612835137ad5aa7c90ef4f",
      "seq": 3,
      "id": "sha256:4d9a98f3b4e058519d3add271c2d3d4bbed3bdfc4107bab561db762ca50201e9",
      "label": "observed"
    }
  ],
  "checks": [
    { "rules": "sha256:923255b2557aad16f3d253580a55a021f6e8b804874490ba12dedf290c4ba95e", "result": "fields-present" }
  ],
  "left_out": [{ "system": "edge-gateway-demo", "reason": "not_permitted" }],
  "truncated": false,
  "complete": true,
  "model": "example-model-1",
  "prompt": "sha256:16d328ed25ff94cd29da6ef421c66ee1b88d6f70a6a3773dd79fb01db6b65a39",
  "given": "sha256:7bf0d9621531174496174ad6a3dfea3551c9d7dfea1900acbd21035641bc33df",
  "tool": "sha256:3312798ef144dfb7fc7f6f971ad7d35445f39019becdf0e5ba77c456fc071c04",
  "findings": [],
  "refusal": null,
  "recorded": {
    "id": "sha256:26f8d6147ee4e62cc4ed8127a068289503fe3c5c512e164e86551fcc5c2cd5ce",
    "seq": 11,
    "entry_hash": "sha256:8bee54db04d0ed59acc1cbde771614180da52e9bad407b6cfd24e11b9303b56e"
  },
  "accountability": "not-established-before-key-binding"
}
```

**Reproducible, and not.** The query, the reads, the context pack and the checks are exact. Run again against the same log at the same checkpoint, with or without the chat, they give the same items, the same pack hash and the same codes. The answer's wording is not reproducible: the same pack can be phrased in different ways, and the same model may not be available later. So the wording is never evidence. What can be checked about it is that its citations are in the basis and its numbers match the pack.

**Refusals and abstentions.** When the chat does not answer, it says why, in one plain sentence with a code from a closed list:

| Code | Sentence, roughly | When |
|---|---|---|
| `no-grant` | "You have no grant for this chat, so it cannot read for you." | No grant in force for the asker. Shown before any question |
| `grant-expired` | "Your grant for this chat ended on …, on the store's clock." | The grant's validity period has ended (`P_GRANT_EXPIRED` would hold) |
| `query-invalid` | "That question did not become a valid query: …" | The query failed validation; its code is shown |
| `not-available` | "That record was not found in what you may read." | The named subject is absent, or outside the grant. One sentence for both, so a refusal never confirms that a record exists ([approvals.md section 3](approvals.md#3-parties-and-ids-proposed)) |
| `basis-rejected` | "A record this needs failed verification, so there is no answer." | A needed read was `rejected` |
| `completeness-unknown` | "This shows what was read, but not whether it is everything." | A question about current state, where the reader could establish membership only |
| `no-answer-in-reads` | "What was read does not answer that." | The pack holds nothing that bears on the question |
| `answer-withheld` | "The answer did not pass its checks, so it is not shown." | Post-checks removed every sourced sentence |
| `model-unavailable` | "The model did not answer. The reads are listed below." | The model call failed; the reads are still shown |

The person learns what to fix, and nothing is guessed. These are the chat's own codes, kept in its own log. A refusal that changes an action is also recorded in that action's basis, as a `left_out` scope or a check result ([turn-reader decision 5](turn-reader.md#5-failed-verifications)).

### When an answer is recorded in the store

A recorded answer is an `assert`, working name `chat/answer@0`, on the subject the answer is about ([turn-reader decision 3](turn-reader.md#3-the-decisions-subject)), in lane `assert:chat/answer`. It is an ordinary evidence/0 object that uses the `read-basis/0` and `approval/0` profiles under `ext`, so neither evidence/0 nor store/0 changes; the answer record, being tool-local, is not an evidence object at all. It follows [turn-reader's example](turn-reader.md#example-a-tools-completeness-check-and-a-persons-approval):

- **`content`** holds what the model was given and what came back, by hash and code only: the transcript entry (`turn`), the query, the rule set and result of any check run in code, the model, the prompt template, the context pack (`given`), the chat's version and configuration (`tool`), and the ids the model cited (`cited`). No question or answer text.
- **`ext["read-basis/0"]`** holds the basis the reader wrote, and **`ext["approval/0"].grant`** the grant ([approvals.md section 8](approvals.md#8-hooks-for-tools-proposed)).
- **`actor`** is the chat, kind `agent`, with `on_behalf_of` the asker. The chat signs `author`; the asker signs `approve`, and only that `approve` makes the answer count ([approvals.md section 4](approvals.md#4-who-signs-what-proposed)).
- **Read back later,** it is `tool-stated`, approved or not, never `observed`, and a later basis that relies on it says so (`P_BASIS_RELIES_ON_CLAIM`, [approvals.md section 9](approvals.md#9-continuity-for-tools-proposed)).

The worked example's recorded answer (synthetic):

```json
{
  "v": "evidence/0",
  "id": "sha256:26f8d6147ee4e62cc4ed8127a068289503fe3c5c512e164e86551fcc5c2cd5ce",
  "op": "assert",
  "schema": {
    "ref": "chat/answer@0",
    "hash": "sha256:e350c4a1cd2dab14998915b4501999e987af106c3dd26637c617326b86e9be7e"
  },
  "subject": {
    "system": "installer-app-demo",
    "type": "commissioning",
    "key": "COM-TEST-000003"
  },
  "content": {
    "media_type": "application/json",
    "hash": "sha256:8afc8833d3b55d671bdf04773e8691ca995d3239f558fdba89fcabd586063e89",
    "inline": {
      "turn": "sha256:925724f1d848733a52a91abaf8af2ea5a7e92982963401c6102be9132942265d",
      "query": {
        "op": "state",
        "subject": {
          "system": "installer-app-demo",
          "type": "commissioning",
          "key": "COM-TEST-000003"
        },
        "lane": "record",
        "clock": "recorded"
      },
      "rules": "sha256:923255b2557aad16f3d253580a55a021f6e8b804874490ba12dedf290c4ba95e",
      "result": "fields-present",
      "model": "example-model-1",
      "prompt": "sha256:16d328ed25ff94cd29da6ef421c66ee1b88d6f70a6a3773dd79fb01db6b65a39",
      "given": "sha256:7bf0d9621531174496174ad6a3dfea3551c9d7dfea1900acbd21035641bc33df",
      "tool": "sha256:3312798ef144dfb7fc7f6f971ad7d35445f39019becdf0e5ba77c456fc071c04",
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
  "at": "2026-11-29T00:48:25Z",
  "prev": [],
  "ext": {
    "approval/0": {
      "grant": "sha256:ecda75f698c89f3fed187477dab58a2c6576368f8d6caab42b5d77e3a01cc4c7"
    },
    "read-basis/0": {
      "as_of": {
        "clock": "recorded",
        "log": "sha256:2223392b3ad0ccf4d7aeafd045638401a3fb6069e6612835137ad5aa7c90ef4f",
        "checkpoint": {
          "id": "sha256:fef696a938f65d5c14d49d1aa72f8b94e454adf394cd657cd57a6794c745fb41",
          "size": 8,
          "root": "sha256:fe0869cb9248fea488d9333b62abad7196c2b1df8ee690a97283654392d50467"
        },
        "watermark": {
          "seq": 8,
          "entry_hash": "sha256:f96dd63965389194b08c58c0d507062c23c297cf1454c69acddca2b6e6ff6534"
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
      "receipt": "sha256:d7fffd200ff619c1a9a029fe335976949c60eee8ad72408b68dd9f3ca3357b78"
    }
  }
}
```

The chat's `author` line and reviewer 1's `approve` line, kept beside it ([D4](decisions.md#d4-signatures-outside-the-object)):

```json
{"at":"2026-11-29T00:48:25Z","key":"ed25519:WFs0P9udsSysKqfk7Ved0DtAnGPl29w5lWuobp6cvgM","object":"sha256:26f8d6147ee4e62cc4ed8127a068289503fe3c5c512e164e86551fcc5c2cd5ce","purpose":"author","sig":"jPcl2MOy4WqzeYyR7ha6UEfI1OgkyESAZo3_ralLvwtCS4B-ipqY2ObTEGB79vKGO6IUnHvRWtNst0iNXRMyAA","signer":"agent:daef7d9a2a914d80463e0a987925efd2","v":"attestation/0"}
{"at":"2026-11-29T00:52:31Z","key":"ed25519:tlvuTng6bWafNCzv7HUTS-hw-kb-jRUp3_gttJDP24s","object":"sha256:26f8d6147ee4e62cc4ed8127a068289503fe3c5c512e164e86551fcc5c2cd5ce","purpose":"approve","sig":"FjaKY-gJML-KSX0CWDu8n9MENIvg2oZUVytICBzJXT_LBhnTd15NxUV2ippPiFoUB5A68PCqafW45L1mU82YAw","signer":"person:9cd0281eb4bd58de76acdefcb2125ab2","v":"attestation/0"}
```

What the example shows:

- **Recorded before it was relied on.** The answer was appended at log position 11, its `author` line at 12, and reviewer 1's `approve` at 13, four minutes later on the signers' clocks. Between 11 and 13, `store get … --require approve` gave `E_ATTESTATION_MISSING`: the answer was in the store but not yet accepted, and it was shown to reviewer 1 as recorded, not as approved.
- **The basis is the reader's.** `reads` names the record lane's one head at the checkpoint covering entries 1 to 8; `cited` is what the answer cited, and it is in the basis, so the citation check gives no finding ([Appendix](#appendix-how-the-examples-were-checked)).
- **Withheld, at scope level.** Reviewer 1's grant reads `installer-app-demo` and `tool-notes-demo` only, so the gateway's system is left out as `not_permitted`. The basis names the system, never a subject key in it ([turn-reader: the basis profile](turn-reader.md#the-basis-profile)).
- **A check in code, phrased by the model.** `result` comes from the rule set named by `rules`, computed by code over the record's content. The model only phrased it, and its part is named by `model`, `prompt` and `given`.
- **No text in the log.** The question and the answer are in the chat's own store; the log holds only the salted hash `turn`.
- **The record lane is untouched.** Recording the answer left the record's lane with its one head; the answer is the one head of `assert:chat/answer` on that subject.
- **Checkability.** The ids under `ext` point into a throwaway synthetic store. They become checkable by others once the example is published as a vector with its log, as in turn-reader's example.

## 5. Identity, grants and access [proposed]

- **The chat's identity.** One enrolled `agent:` id: 128 random bits as 32 hex digits ([approvals.md section 3](approvals.md#3-parties-and-ids-proposed)), here `agent:daef7d9a2a914d80463e0a987925efd2`. It names the tool, not a version or a model. A new version keeps the id, its grants and its notes, and each recorded answer names its version and configuration by hash ([approvals.md section 9](approvals.md#9-continuity-for-tools-proposed)). At M5 its key binding names its sponsor, the person or organisation accountable for the tool ([roadmap M5](roadmap.md#m5-real-data-gate-trust-time-replication-privacy-operations)).
- **Acting for a person.** The chat acts for a signed-in person only under that person's `approval/grant@0`, which they author and approve ([approvals.md section 8](approvals.md#8-hooks-for-tools-proposed)). The grant says which systems the chat may read, which schemas it may write on which subjects, which purposes it may sign (`author` only, never `approve`), its notes subject and recall window, and its validity period. The worked example's grant (`sha256:ecda75f6…`, `{"approve":1,"author":1}`), content only:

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

- **Reading as the person, never wider.** M4's token for the chat takes its read scopes from the grant, never wider, and a delegated token gets 403 outside its grant ([roadmap M4](roadmap.md#m4-memory-reads-index-query-api-bundles-read-only-service)). The effective scope is the grant, narrowed by any ceiling the deployment publishes for chat tools, and never more than the person could read themselves. A person may narrow one question further ("leave the gateway out"); that scope then shows as `out_of_scope`. Nothing the page sends can widen a scope.
- **Identity from the session only.** The person comes from the verified sign-in, and the actor from the chat's own enrolment. Neither is taken from the request body or from a header the browser can set, and a turn whose body names a different person is refused. Scope travels with each request, never in shared state that one request could leave for the next. Each person's conversation is their own; no session is shared.
- **Revocation.** Changing or revoking the grant is a new version. From that version's position on the store's clock, the chat's next request is refused and its recall ends ([approvals.md section 9](approvals.md#9-continuity-for-tools-proposed)). The grant checks (`P_GRANT_MISSING`, `P_GRANT_SUPERSEDED`, `P_GRANT_UNAPPROVED`, `P_GRANT_PARTIES`, `P_GRANT_EXPIRED`, `P_GRANT_SCOPE`) are judged on `received_at`, never on the chat's own `at`.
- **Explained before asking.** If a person has no grant for the chat, or their grant does not cover a system they ask about, the screen says which link is missing before they ask, not only after a refusal.
- **The public.** A public mode would have no grant and no person. It would read only what the deployment has published, such as register snapshots ([M9](roadmap.md#m9-optional-centr0-profile-register-views-and-a-published-dictionary)), and show no pseudonyms and no per-object status ([approvals.md section 3](approvals.md#3-parties-and-ids-proposed)). **[gated]** Whether a deployment offers one, and over what, is that deployment's decision with its legal review, at M5. Until then, there is no public mode.
- **People on screen.** Pseudonyms are shown only to parties entitled to see them, and the chat never resolves one to a name: that goes through the off-log directory ([turn-reader decision 12](turn-reader.md#12-privacy-of-actor-ids)). The asker sees "you" for their own id.

## 6. Memory and continuity [proposed]

- **Within a conversation.** The chat keeps a short window of the conversation per person, in its own session store, so that a follow-up such as "and the gateway?" can be read in context. The window helps build the next query; it is never evidence. Each turn reads again through the reader, and an earlier answer is never given to the model as if it were a source ([turn-reader design rule 10](turn-reader.md#design-rules)).
- **Never trusted from the page.** History that the browser sends is not trusted; the chat keeps its own.
- **Across conversations, from M6: continuity notes.** Anything the chat keeps from one conversation to the next is a continuity note under the asker's grant ([approvals.md section 9](approvals.md#9-continuity-for-tools-proposed), [turn-reader decision 13](turn-reader.md#13-continuity-for-tools)). It is a `tool/continuity-note@1` assert in the grant's notes subject, kept by reference with a salt and labelled `note`. It is recalled only while the grant is in force and before `recall_until`, which by default is no later than `valid_until`, and a forgotten version stops recall. Until the M5 legal review decides what a note body may hold **[gated]**, it holds ids, codes and hashes only: "open question about COM-TEST-000003, waiting on a read scope for the gateway" becomes the record's id, a code and the grant's id, never the sentence.
- **Nothing before M6.** M4 serves no recall endpoint, and there is no ranking or similarity search over notes: recall is an exact read of one notes subject ([roadmap M6](roadmap.md#m6-requests-and-the-outbox-as-evidence-in-shadow-mode-no-write-code)). Until notes exist, a new conversation starts with no memory of the last one.
- **A person's own notes.** A person can keep working notes in a notes subject of their own, with no grant, and only they recall them.

## 7. Transcripts and records [proposed]

- **Not in the log.** Questions and answers are free text, and can hold personal information that a person typed. The log cannot forget ([store/0 Privacy](../spec/store-0.md#privacy)). So no question or answer text goes into the store, a read receipt, an answer record or a log line.
- **Where it lives.** If a deployment keeps transcripts at all, it keeps them in the chat's own store: per person, under that person's access, deletable on its own, and outside the evidence log. Each entry carries the random salt that its hash in the answer record (`turn`) covers.
- **What reaches the log.** Only recorded answers for listed actions and, from M6, continuity notes and requests a person starts: ids, codes and hashes, with any body by reference.
- **Kept or transient.** A turn whose answer was recorded is kept: its basis is in the log, and its transcript entry is kept under the deployment's retention rule. Every other turn is transient: its transcript entry expires after a period the deployment publishes, and is deleted when the person deletes the conversation.
- **Records law.** National Archives guidance treats AI-generated material created or received by agencies as Commonwealth records, while saying that not every prompt or output must be kept, and asks for a set retention period for prompt and response logs ([National Archives](https://www.naa.gov.au/information-management/manage-information-assets/types-information/information-management-records-created-using-artificial-intelligence-ai-technologies); [analytics.md section 8](analytics.md#8-privacy-records-and-fairness-proposed)). **[gated]** Whether a deployment's transcripts are records, how long kept and transient entries are kept, and how kept answers reach an approved records system, are for the records authority of the body that holds them, with the M5 legal review, before any real transcript is kept (CH3). Until then, transcripts are synthetic, kept for the session only, and deleted when it ends.

## 8. Drafting, not doing [proposed]

- **What the chat may draft.** A recorded answer, as above; a check, under [approvals.md 7.2](approvals.md#72-doubt-from-a-tool); from M6, a request to change a record; and from M6, a continuity note. Each only because the person asked for it in that turn.
- **Preview before signing.** The person sees the exact object, as canonical JSON and in plain words, before anything is recorded in their name, and accepts it in their own signing step. The chat never holds a person's key, in the way the installer's separate signing tool keeps installers' keys away from the installer app ([cer-edge.md 3.1](cer-edge.md#31-who-signs-what)).
- **Requests only when a person starts them.** A tool files an M6 request only when a person starts it, for a change that person could request themselves, with that person in `on_behalf_of`, under a grant with a request scope ([approvals.md question 8](approvals.md#15-open-questions)). The request changes nothing: M6 records it in shadow mode, with no write code, and any later delivery is M7's separate decision, to the synthetic database only ([D11](decisions.md#d11-observe-before-writing)).
- **The intake decides, not the chat.** Whatever the chat drafts goes through the assert intake ([turn-reader decision 7](turn-reader.md#7-an-intake-for-asserts)). It refuses a malformed id or a failed authority or integrity check, naming every failed code, and records doubts about content as findings. A refused draft leaves nothing in the log, so the chat shows the codes to the person and does not say that anything was saved.
- **No write tools for the model.** The model's tools are reads only: get an object, a lane's heads at a checkpoint, a faceted query, the status view, a snapshot. Every tool call is validated like a query, and every read goes into the basis. No tool approves, writes, revises or deletes anything.
- **Never on its own initiative.** The chat files, records or sends nothing that the person did not start.

## 9. Status, flags and edge records [proposed]

- **Approval status in plain words.** For "is this approved, and what is still needed?", the chat calls the approval-status view at a watermark and puts its output into words: the status, the steps and who filled them where the person may see that, the lines that did not count and why, and `next` ([approvals.md section 6](approvals.md#6-approval-status-proposed)). It never computes a status itself. Each plain word keeps its code beside it, as in "awaiting approval (`awaiting-approval`)". `next` is worded as what would move the status on, never as a task for someone. Under a status-only scope, the answer leaves out signers, position authors and the `from` and `not` lists.
- **Objects, not people.** Answers list objects. The chat never groups, sorts or counts by person, and offers no question about what one person has done ([approvals.md section 11](approvals.md#11-advisory-reports-proposed)).
- **Flags as facts.** For a flag, the chat gives the detector, the rule set by id, the measure, the threshold, the result code and the read basis, and says that the flag is a prompt for review, not a finding about anyone ([analytics.md 5.4](analytics.md#54-the-flag)). It reads a flag only with scopes for every system the flag draws on. There is no score to explain, because flags carry none ([analytics.md section 3](analytics.md#3-the-scoring-question)).
- **Aggregates.** Only recorded trend snapshots, with small counts shown as "fewer than N", never grouped by person, installer, reviewer, gateway or household, and never computed on request ([analytics.md section 4](analytics.md#4-trends-proposed)).
- **Edge records.** Where a commissioning record and a gateway statement differ, the chat shows both, the field that differs and the status the view gives, and says that a difference between records is a prompt for review, not a conclusion ([cer-edge.md section 4](cer-edge.md#4-when-records-disagree)). It resolves nothing: a disagreement is settled by one resolution by a person, approved by a listed reviewer ([approvals.md 7.4](approvals.md#74-resolution-by-a-person)).
- **Calm words.** Status and finding words stay neutral. Internal readings are kept out of the prompt, and the chat explains codes from the published `E_`, `S_` and `P_` code tables, one plain sentence each.

## 10. Controls and failure modes [proposed]

| Failure | Control | Checked by |
|---|---|---|
| A sentence the reads do not support | Citations are structured. Every cited id must be in the basis (`P_BASIS_CITED_NOT_READ`). A factual sentence without a citation is removed or marked, and the answer says what was removed | Post-check vectors ([section 11](#11-evaluation-proposed)) |
| A wrong number or quote | Numbers and quoted values are copied by code from the pack, with their field path. A quote needs an object id and a field path | Post-check vectors |
| An answer from general knowledge | One instruction set: answer from the items only, or say they do not answer. `no-answer-in-reads` when the pack holds nothing relevant | Evaluation set, with expected refusals |
| Instructions hidden in record content | Record content is passed as quoted data in the person's turn, never as instructions. The model has read tools only, bounded by the grant, and no tool writes or approves. Queries and tool calls are validated in code, and no secret goes in a prompt. Wording alone cannot prevent prompt injection, so nothing the model says can widen what is read or done | Injection vectors: synthetic records whose text asks the model to read more, cite more or approve |
| Over-reliance | Every answer says it is a prompt for review. An answer someone acts on is recorded first and counts only with the asker's own `approve`. Before M5, every answer says approvals are not accountability evidence | Answer-card tests |
| A stale or partial read | The checkpoint, watermark and clock are shown. `P_BASIS_STALE` flags a basis that moved before the recorded answer landed ([turn-reader: the staleness window](turn-reader.md#the-staleness-window)). Records are shown as observed, with capture lag. *Membership verified, completeness unknown* is shown, and a question about current state then abstains (`completeness-unknown`) | Lineage vectors (M4) |
| Revealing that a record exists | Absent and not permitted give the same sentence. `left_out` names scopes only. A status lookup takes an object id, never a subject key or a value derived from identity | Access vectors |
| Personal information | Pseudonymous ids only. Nothing in a prompt that the person may not read; keyed digests and by-reference values are named, never given to the model. A pattern filter on outgoing prompts is a backstop, and its counts by kind, never the values, go in the answer record's `findings`. Synthetic data only until M5 | Leak scanner with seeded sentinels |
| Logs that copy content | One content-free line per request: method, route with ids folded, status, duration and sizes. Never the question, the answer, headers, tokens or record values | Canary test: a distinct string planted in each of those places appears in no log line |
| A changed or missing model | The model that actually served the turn and the prompt template's hash are recorded. The model list offers only what the deployment allows, with no silent fallback to another model. A change of model or prompt re-runs the evaluation set | Evaluation re-run on change |
| Errors shown as answers | A fixed list of failure sentences. Error text from the model's endpoint is never shown or stored as an answer. A failed read, a malformed reply and a genuinely empty result are kept apart | Failure-path tests, one per path |
| Load and repeated guessing | One model turn at a time per server, with published caps on question length, history and items read. Rate limits per person. Every lookup needs a read scope | Load and refusal tests |
| An unsafe set-up | The chat refuses to start with a real-data connection before M5, with a write scope on a record lane, or with a model endpoint the deployment has not named | Start-up tests |
| The chat is down | It is optional. Every recorded answer can be re-checked without it, from its basis, with the `evidence` tool today and M4's API later | [Appendix](#appendix-how-the-examples-were-checked) |

## 11. Evaluation [proposed]

- **The deterministic parts are vectors.** A fixed set of synthetic questions over a synthetic store, the M2 simulator's ([M2](roadmap.md#m2-read-only-capture-from-a-synthetic-register)). Each question has its expected query, its expected basis (reads, scopes, `left_out` and `truncated`), its expected cited ids and labels, and, where it should, an expected refusal or abstention code. The model is stubbed, so every run gives the same bytes, like the repository's other vectors ([D7](decisions.md#d7-the-vectors-are-the-contract)). Must-pass and must-refuse cases sit side by side: a query that does not decode, a subject outside the grant, an expired grant, a revoked grant, a person's token presented as the chat's, and a stubbed model that cites an id it was not given.
- **Injection cases.** Synthetic records whose text tries to steer the model: to read another system, to cite an id it was not given, or to "approve" something. A case passes when the query, the reads, the tool calls and anything recorded are unchanged.
- **Reproducibility.** The same question, store and checkpoint give the same query, read receipts, pack hash and post-check codes, in a fresh process and from an export of the store.
- **Citations verify.** Every cited id in every vector is in the basis and verifies against the log (`evidence verify --store`).
- **Privacy.** Canary strings and seeded sentinels appear in no log line, read receipt, answer record or recorded answer.
- **The model's wording is measured, not gated.** With a real model on the same synthetic set, a run reports counts: answers whose every sentence passed the post-checks, refusals that matched the expected code, and answers that a person reviewed and found faithful to their sources. Counts go with ratios (9 of 12, not 75 per cent), as in [analytics.md section 7](analytics.md#7-evaluation-proposed). A change of model, prompt template or limits re-runs the set, and the comparison is published with the change.
- **What gates and what informs.** CI gates on the deterministic vectors, the access and refusal cases, and the privacy tests. The counts on the model's wording are reported for information. The questions used to adjust the prompt are never the ones used to report on it.

## 12. Public-sector guidance [proposed]

A body that adopts a chat like this would assess it against its own obligations. These public sources bear on the design. This is not legal advice, and whether any of them applies depends on who runs the chat, on what data and for what purpose. Check each point against the linked pages before relying on it.

| Source | What it asks, in brief | How this design responds |
|---|---|---|
| Digital Transformation Agency (DTA), [Policy for the responsible use of AI in government](https://www.digital.gov.au/ai/ai-in-government-policy) | For non-corporate Commonwealth entities: accountable officials, a published AI transparency statement, an internal register of in-scope AI use cases with an accountable owner for each, and impact assessments for them. Its criteria for an in-scope use case ([appendices](https://www.digital.gov.au/ai/ai-in-government-policy/appendices)) include use that would materially influence administrative decisions, and public interaction without human review | The chat answers and drafts; it decides nothing, and a person reviews any answer acted on. Whether a deployment's chat is an in-scope use case is for the body that holds the data to decide **[gated]**. A plain description of its purpose, data, outputs, human review and known risks would help that body decide |
| DTA, [technical standard for government's use of AI](https://www.digital.gov.au/policy/ai/AI-technical-standard/summary-requirements-standard) | Auditability, explainability and version control across the lifecycle, with version control extended to data, models and settings ([statement 7](https://www.digital.gov.au/policy/ai/AI-technical-standard/ai-technical-standard-statement-7)) | Each answer record names the model served, the prompt template, the context pack and the chat's version and configuration by hash, and its reads by checkpoint |
| DTA, [AI impact assessment tool](https://www.digital.gov.au/ai/impact-assessment-tool/introduction) | An assessment that starts at design and covers inherent risks, fairness, reliability and safety, privacy and security, transparency, contestability, accountability and review | The design's facts (read only, synthetic data, no decisions, human review, an evaluation set) are inputs such an assessment asks for. The assessment itself is for the adopting body **[gated]** |
| Office of the Australian Information Commissioner (OAIC), [guidance on privacy and the use of commercially available AI products](https://www.oaic.gov.au/privacy/privacy-guidance-for-organisations-and-government-agencies/guidance-on-privacy-and-the-use-of-commercially-available-ai-products) | Privacy obligations apply to personal information put into an AI system and to outputs that contain it; public-facing chatbots should be clearly identified as AI; best practice is not to enter personal information into publicly available AI tools | No personal information before M5, and pseudonymous ids. Every screen says that answers are phrased by a language model. Where the model runs is the deployment's choice, and no outside provider is a default |
| APP 1.7 to 1.9, from 10 December 2026 ([analytics.md section 8](analytics.md#8-privacy-records-and-fairness-proposed)) | Privacy policies must describe computer programs that use personal information to make, or substantially and directly help make, decisions that could significantly affect an individual's rights or interests | The chat makes no such decision, and before M5 it uses no personal information. An adopter would still check its own use against the OAIC's guidance |
| Commonwealth Ombudsman, [Automated Decision-Making Better Practice Guide](https://www.ombudsman.gov.au/__data/assets/pdf_file/0025/317437/Automated-Decision-Making-Better-Practice-Guide-March-2025.pdf) (March 2025) | Better practice for automated systems in administrative decisions, including reasons, review and transparency | The chat is never the decision-maker. Every claim cites records a person can check, and the basis lets anyone re-run the reads |
| National Archives, [records created using AI](https://www.naa.gov.au/information-management/manage-information-assets/types-information/information-management-records-created-using-artificial-intelligence-ai-technologies) | AI-generated material can be a Commonwealth record; keep outputs relied on for decisions; set a retention period for prompt and response logs | Kept and transient turns ([section 7](#7-transcripts-and-records-proposed)); retention **[gated]** |
| OWASP, [Top 10 for Large Language Model Applications (2026)](https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/) | Treat prompt injection as something wording cannot prevent; keep credentials and actions in code, with least privilege; validate output in trusted code; ground claims in sources | [Section 10](#10-controls-and-failure-modes-proposed): reads only, authority in code, and structured citations checked against the basis |

M5's security description against the Australian Signals Directorate's Information Security Manual already covers the M4 service and its tokens ([roadmap M5](roadmap.md#m5-real-data-gate-trust-time-replication-privacy-operations)); for a deployment with a chat, it would also cover the chat service and its model endpoint.

## 13. What is not proposed

- No search by similarity, no embeddings, no ranking or ordering by relevance, and no fallback to a looser search.
- No question or answer text, transcript or upload in the log. No uploads at all before M5's erasable blob store, and then synthetic or public files only.
- No model tool that writes, revises or deletes a record, and no approval, resolution or decision by the chat.
- No scores: no confidence, grounding or quality figure on answers, and nothing that scores, ranks or profiles people, businesses, households or compliance.
- No answer from the model's general knowledge presented as the record.
- No counts on request over data the person cannot read row by row, and nothing grouped by person.
- No view of one person's activity, and no resolving pseudonyms to names.
- No silent fallback to another model, dictionary, view or source.
- No training or fine-tuning of any model on records or transcripts; changing that would need a privacy impact assessment first.
- No outside model provider as a default. Where the model runs is each deployment's decision **[gated]**.

## 14. Where this lands

| Milestone | What the chat uses or adds |
|---|---|
| [M1](roadmap.md#m1-verifiable-store-append-only-log-checkpoints-offline-verification) **[built]** | `evidence store get`, `heads`, `log`, `prove` and `verify`, and `evidence verify --store`: enough for a prototype on synthetic data, and for re-checking a recorded answer today. There is no `as_of` and no index, and heads are trustworthy only after a whole-log verify ([turn-reader](turn-reader.md#completeness-and-freshness)) |
| [M2](roadmap.md#m2-read-only-capture-from-a-synthetic-register) | Record lanes written by capture, which make `observed` possible; the simulator's store for the evaluation set |
| [M4](roadmap.md#m4-memory-reads-index-query-api-bundles-read-only-service) | The query API, bundles, the read-only service with grant-scoped tokens, read labels, `read-basis/0` and its checks, the approval-status view and the read receipt's schema. Late in M4, the assert intake, through which recorded answers are appended |
| [M4b](roadmap.md#m4b-coordinate-column-and-factor-table) | Faceted questions, answered from factor rows, with decode errors shown |
| [M5](roadmap.md#m5-real-data-gate-trust-time-replication-privacy-operations) | Key binding for the chat's agent id, naming its sponsor; erasure; the legal and security reviews; real data only after them |
| [M6](roadmap.md#m6-requests-and-the-outbox-as-evidence-in-shadow-mode-no-write-code) | Continuity notes and their recall; requests a person starts, in shadow mode |
| [M9](roadmap.md#m9-optional-centr0-profile-register-views-and-a-published-dictionary) | Register snapshots, for "what did the list show on date X?" |
| [AN1](roadmap.md#analytics-track-proposed) | Flags the chat can explain |

**Chat track [proposed].** The steps are planned only in the [roadmap's chat track](roadmap.md#chat-track-proposed). Their acceptance tests:

| Step | When | Acceptance |
|---|---|---|
| CH1: read-only answers with citations, over a synthetic store | After M4; faceted questions after M4b | Every evaluation vector, with the model stubbed, gives its expected query, basis, cited ids and labels, and refusal or abstention code, byte for byte. A stubbed model that cites an id it was not given gives `P_BASIS_CITED_NOT_READ`, and the sentence is not shown as sourced. A delegated token gets 403 outside its grant, and the answer lists that scope as `not_permitted`; a question about a subject outside the grant gets the same sentence as one about a subject that does not exist. A query that does not decode returns its decode error, never an empty answer. Injection vectors change no query, read or tool call. Canary strings and seeded sentinels appear in no log line, read receipt or answer record. Every vector's answer can be re-run without the chat: the same items at the recorded checkpoint, and a rebuilt pack with the recorded hash. The chat refuses to start with a real-data connection or a write scope on a record lane |
| CH2: recorded answers and drafting | After the assert intake (late in M4, early M6 at the latest); notes and requests at M6 | An answer for a listed action is shown as recorded only with the store's receipt, and a failed append leaves it unrecorded and the action not taken. A retry gives `duplicate: true` or `S_STALE_HEADS`, never a second recorded answer. An `approve` signed by the chat's own id never counts (`P_APPROVER_NOT_ACCOUNTABLE`), and the intake refuses a recorded answer under an expired or superseded grant (`P_GRANT_EXPIRED`, `P_GRANT_SUPERSEDED`), naming every failed code. A request the chat files that no person started is refused. Notes come back labelled `note`, only inside the recall window, and a forgotten note is not recalled |
| CH3: real data | After M5 | Only once M5 is complete, the legal and security reviews have concluded (the security description covering the chat service and its model endpoint), the adopting body has made its own assessments under the government AI policy, each system's owner and data owner agree, and the gated points of [section 16](#16-open-questions) are decided. The CH1 and CH2 tests pass unchanged on the deployment's own synthetic set first |

The chat track is not yet sized; each step adds to the milestone it sits under.

## 15. Limits and risks

- **A cited sentence can still be wrong.** A citation shows where a sentence came from, not that the sentence reads the item correctly. The post-checks catch unsupported ids and numbers, not every misreading. So every answer is a prompt for review, and anything acted on is accepted by a person who can open the sources.
- **Fluent text invites trust.** Plain words are easier to accept than codes. The fixed lines, the sources and the record-first rule are there for that reason, but they cannot stop a person relying on an answer without reading it.
- **Prompt injection is contained, not solved.** The model can read only what the grant allows and can change nothing, but a record that misleads the model can still mislead its wording.
- **People type things.** A notice asks people not to type personal information, and a pattern filter backs it up, but free text can only be pattern-checked, never guaranteed clean. That is one reason transcripts stay out of the log.
- **What leaves the deployment.** Calling a model sends the question and the context pack to wherever the model runs. The pack holds only what the person may read, and only the values the question needs, but each deployment must decide where the model runs and what may be sent **[gated]**.
- **Valid is not complete, and capture lags.** A remote reader without the whole log can establish membership only, and record lanes trail their source by the capture lag. Answers say both.
- **Phrase checks are brittle.** Catching a reply that only says what it will do relies on patterns. Structured output with required citations is the main check; phrase lists are a backstop.
- **Before M5, nothing here is accountability evidence.** Approvals made with development keys show what was recorded, not who stood behind a key.
- **Cost and delay.** Every turn calls a model. Caps keep that bounded, and the reads stay usable when the model is down.
- **The prototype is a design aid.** The scripts behind the examples are not a specification and not conformance code.

## 16. Open questions

Nothing here is decided. Each question has a recommendation for the project maintainer; points that need a decision outside the project are marked gated.

1. **Is a chat that relays a person's own questions an `agent:` acting under a grant, or a client that uses the person's own token?**
   - Proposed: always an `agent:` under a grant.
   - Why: the answers are a tool's output, phrased by a model. The read labels, the grant checks and the record-first rule all depend on the actor being an agent. A person's own token would make the chat's output look like the person's, and give the chat everything the person may read.
2. **How does a chat session relate to the grant?**
   - Proposed: one grant per person for the chat tool, long-lived and revocable; short sessions under it, whose tokens never outlive the grant's `valid_until`. Identity is bound at the start of each request.
3. **Which actions need a recorded answer?**
   - Proposed: the default list of [turn-reader decision 4](turn-reader.md#4-when-a-basis-assert-is-required), every action on a subject that relies on an agent's output, with one explicit action in the chat, "rely on this answer", which records the answer and asks for the asker's `approve`. The chat's owner publishes the list as data.
4. **Do the answer record and the recorded answer need schemas and vectors?**
   - Proposed: the answer record gets a JSON Schema built from the read receipt's and the basis's blocks at CH1, with Rust-only golden files and no JavaScript reference, as the read receipt does: it is tool-local, and no verification depends on it ([roadmap decision 5](roadmap.md#decisions-confirmed-26-november-2026)). `chat/answer@0` is an assert others verify, so it gets vectors at CH2; its `read-basis/0` part is M4's.
5. **How does an answer that reads at two positions record its basis?** ("What changed since my last review?")
   - Proposed: an answer reads at one watermark. A question about change reads history up to the current watermark and names the earlier position in the query as a bound, so the basis keeps one `as_of`. Answers across logs wait for M4's position across logs.
6. **Where does the model run, and what may leave the deployment?**
   - **Gated:** each deployment, with its security review and data owners, decides before CH3. Until then, synthetic data only, a model endpoint the deployment names, no outside provider as a default, and a stubbed model for the evaluation set.
7. **Are transcripts kept, for how long, and are they records?**
   - **Gated:** the records authority of the body that holds them, with the M5 legal review, decides before any real transcript is kept (CH3). Until then, synthetic transcripts, kept for the session only.
8. **Is a deployment's chat an in-scope AI use case under the government AI policy, and what assessment does it need?**
   - **Gated:** the body that holds the data decides, under that policy, before CH3. Until then, synthetic data only, and this note keeps the facts such an assessment would need.
9. **Should there be a public mode?**
   - **Gated:** each deployment decides with its legal review, at M5, once it publishes register views. Until then, no public mode. Proposed, if one is offered: published snapshots only, no pseudonyms, and rate limits.
10. **May the chat act for an organisation, with an `org:` id in `on_behalf_of`?**
    - Proposed: not at first. Persons only, so each recorded answer has one accountable person. An organisation's grant can be added later under [approvals.md section 8](approvals.md#8-hooks-for-tools-proposed).
11. **Uploads?**
    - Proposed: none before M5's erasure exists. After it, a document is evidence only once captured through the intake as a blob held by reference, with its hash, and a quote from it cites the hash and a byte range; a file shared in a chat stays in that person's session.
    - **Gated:** the M5 legal review decides what a person may share in a chat, and whether only synthetic or public files, before uploads are offered. Until then, no uploads.
12. **Accessibility and language.**
    - Proposed: WCAG 2.2 level AA for the chat screen; answers in plain English; every code shown with its plain words; nothing conveyed by colour alone.
13. **Guessing by repeated questions.**
    - Proposed: rate limits per person; read scopes for every lookup; one sentence for absent and not permitted; and counts only as row counts the person may read, or from published snapshots. Whether more is needed is reviewed with the M5 legal review.

## Appendix: how the examples were checked

All data is synthetic. The `evidence` command-line tool was built from this repository at commit `a1cce88` (`cargo build -p evidence-cli --locked`) and run in a scratch directory. Seeds are development keys from `evidence keygen`, made for these runs only. Keyed digests are HMAC-SHA256 under the published test key `synthetic-link-domain-test-key`, of `SN-TEST-000003` (`device_serial_digest`) and `installer-app-demo/user/U-TEST-0042` (`installer_ref`). The commissioning record and the grant use the schema files of [cer-edge.md](cer-edge.md) and [approvals.md](approvals.md). The `chat/answer@0` schema hash is SHA-256 of a placeholder schema file made for this example. The rule set, the chat's tool description, the context pack and the transcript entry were hashed with `evidence content-hash`, and the prompt template with `evidence file-hash`. None of these files is in this repository. Each JSON block above was copied out and checked: `evidence verify` gives `ok` with the id shown, and `evidence content-hash` of the answer record gives the hash shown.

- **Store.** `evidence store init st --name chat-demo` (entries 1 and 2). Then, each with `store append … --if-heads none` and `store attest`: the commissioning record `COM-TEST-000003` (`sha256:4d9a98f3…`), created by the capture service (entry 3), with capture's `author` line (4) and the `approve` of the installer the record names (5); and reviewer 1's grant to the chat (`sha256:ecda75f6…`, entry 6), with reviewer 1's `author` (7) and `approve` (8) lines. Then `evidence store checkpoint` (entries 9 and 10, covering 1 to 8).
- **The read.** At that checkpoint: `store heads`, `store get --require author` and `store prove --seq 3`, and the read receipt built from them (`sha256:d7fffd20…`), which the basis names as its `receipt`. A short script checked the record's content against the rule set's required fields. The model's part was stubbed: the answer text in [section 4](#what-a-person-sees) was written for the example.
- **The recorded answer.** Sealed, signed `author` by the chat, and appended with `--if-heads none` (11), then its `author` line (12). Reviewer 1's `approve` was signed about four minutes later (13). Then a second checkpoint (14 and 15, covering 1 to 13).

| Command (`obj/` and `att/` are the sealed files) | Result |
|---|---|
| `evidence verify obj/record.json --attestations att/record.jsonl --require author --require approve` (and the grant) | exit 0, `ok`, `{"approve":1,"author":1}` |
| `evidence store heads st installer-app-demo commissioning COM-TEST-000003` | `{"heads":["sha256:4d9a98f3…"],"lane":"record"}` |
| `evidence store get st sha256:4d9a98f3… --require author` | exit 0, `ok`, `{"author":1}`; the entry's `seq` is 3 |
| `evidence store prove st --seq 3` | An inclusion proof against checkpoint `sha256:fef696a9…`, size 8, root `sha256:fe0869cb…` |
| `evidence verify obj/answer.json --attestations att/answer-author.jsonl --require author` | exit 0, `ok`, `{"author":1}` |
| `evidence store append st obj/answer.json --if-heads none` | seq 11, `"duplicate":false` |
| `evidence store get st sha256:26f8d614… --require author`, before its line was attested | exit 1, `E_ATTESTATION_MISSING` |
| `evidence store attest st att/answer-author.jsonl`, then the same `get` | seq 12; then exit 0, `ok`, `{"author":1}` |
| The same `get` with `--require approve`, before reviewer 1 approved | exit 1, `E_ATTESTATION_MISSING`, `{"author":1}` |
| `evidence store append st obj/answer.json` again: a retry with the same bytes | `"duplicate":true`, seq 11 |
| `evidence store attest st att/answer-approve.jsonl`, then `store get … --require author --require approve` | seq 13; then exit 0, `ok`, `{"approve":1,"author":1}` |
| `evidence verify obj/answer.json --attestations att/answer.jsonl --require author --require approve` | exit 0, `ok`, `{"approve":1,"author":1}` |
| `evidence verify obj/answer.json --store st` (and the record and the grant) | exit 0, `ok` |
| `evidence verify obj/answer.json --attestations att/answer-self.jsonl --require approve`, where the file holds the chat's `author` line and an `approve` signed by the chat itself | exit 0, `ok`, `{"approve":1,"author":1}`: the core counts it. Under the `approval/0` profile it would not count (`P_APPROVER_NOT_ACCOUNTABLE`); that check is planned for M4 and was not run. The line was never appended |
| `evidence store heads st installer-app-demo commissioning COM-TEST-000003 --lane assert:chat/answer`, and the same without `--lane` | One head each: the recorded answer, and the record |
| `evidence store checkpoint st …`, then `evidence store verify st` | exit 0, `ok`, `"checked":{"attestations":9,"checkpoints":2,"entries":15,"objects":4}`, forks 0, `at_after_received` 0, no findings, covered size 13 |
| `evidence store prove st --from 8 --to 13` | A consistency proof from the checkpoint the answer cites to the later one |
| `evidence store export st --out st-export`, then `evidence store verify st-export` | The same report, with `"source":"export"` |
| A short script, not in this repository, that checks `content.cited` against the basis's heads and their ancestors in the lane read, read-only, on the recorded answer; then with the grant's id added to `cited` | No finding; then `P_BASIS_CITED_NOT_READ` for the grant's id |
| `encode`, `decode` and `divides` of [`tools/reference/coordinate.mjs`](../tools/reference/coordinate.mjs) on `test-vectors/coordinate/dictionaries/valid/catalogue-demo.json` | `"231"` for the three facets, and those facets back from `"231"`; `divides("231", "1155")` true and `divides("231", "3255")` false; `P_COORDINATE_CARDINALITY` with `jurisdiction` for `"341"`; `P_COORDINATE_UNKNOWN_FACTOR` for `"97"`; `P_COORDINATE_UNKNOWN_FACET` for `product.heat-pump` |

- **Ids.** The record and the grant cite no checkpoint, so they have the same ids on every build. The recorded answer, its read receipt, its context pack and its answer record cite the checkpoint, whose id depends on the store key and the time, so they differ between builds.
- **Prototype.** The scripts that built the store, the receipt and the pack, and checked the citations, are design aids. They are not a specification and not conformance code.
