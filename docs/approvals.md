# Approvals, disagreement and tool hooks (design note)

**Status:** draft for discussion, 27 November 2026. Design input for [M4](roadmap.md#m4-memory-reads-index-query-api-bundles-read-only-service) (reads and views), [M5](roadmap.md#m5-real-data-gate-trust-time-replication-privacy-operations) (key binding), [M6](roadmap.md#m6-requests-and-the-outbox-as-evidence-in-shadow-mode-no-write-code) (requests) and the proposed edge track, whose profile is in [cer-edge.md](cer-edge.md). The points decided on 27 November 2026 are listed in the [roadmap](roadmap.md#decisions-confirmed-27-november-2026). The open questions were settled on 28 November 2026 ([section 15](#15-open-questions)); those that need a decision outside the project are marked gated. The rules on how tools act, how authority stays with people, and what continuity notes are, confirmed by the project maintainer on 29 November 2026 ([roadmap](roadmap.md#decisions-confirmed-29-november-2026)), are marked as decided where they appear. Everything else is proposed unless it is labelled **[built]**. All data is synthetic, and every evidence object in the examples verifies with the `evidence` command-line tool ([Appendix](#appendix-how-the-examples-were-checked)). Not an official publication of any agency; it describes no agency's process (see the [README](../README.md) notice).

**Labels.** **[built]** is in the code today. **[proposed]** is a design for a later milestone. **[gated]** is a default that waits for a decision outside the project; nothing real proceeds on it until that decision is made.

## In short

- **Tools inform; people decide.** On an object already approved, a tool's check changes nothing by itself: it is routed to the person the tool acts for, and changes the status only once that person accepts it. Only a listed person fills a review step, in their own name or for an organisation they are listed as acting for, and only a person, with a listed reviewer's approval, settles a disagreement. Nothing is decided by counting positions, and no score decides anything.
- **Whether something is approved is a view, not a field.** Anyone holding the log can recompute it and get the same answer. The answer is one of five words: approved, awaiting approval, contested, superseded, unknown. It is a review status, not a finding about anyone, and has no effect outside this layer.
- **Who may approve is published data.** An approver list says who holds which role. Approval rules say, for each kind of record, which approvals are enough. Changing either needs approvals from two named administrators ([5.3](#53-changing-a-list-or-a-rule-set)).
- **Any party can record doubt; only accountable parties settle it.** A listed reviewer who disagrees records a position, and the object shows as contested until a person resolves it. Anyone else's position or check is shown as noted and changes nothing.
- **The view says what would move a status on.** Each status lists the approvals or the resolution still needed, and who can still give them. The layer enables a decision without making one.
- **One set of hooks for every kind of tool.** The core and the hooks do not know what a tool is. A person at a case screen, a batch job and an AI agent use the same objects: a grant to act for someone, a verified read, a recorded statement, an approval by the accountable person, and, from M6, continuity notes kept between sessions. An AI agent may read, record checks, raise doubt, witness and keep continuity notes; under this profile it never fills an approval step or settles a disagreement. It acts only within a grant that a person approved, and only while a published gate that anyone can recompute lets it: with that person's approval of the one action, or, for a kind of action they approved in advance, with the whole gate passing; it records what it means to do before it acts and what happened after, and never confers authority on itself ([section 8](#8-hooks-for-tools-proposed), [8.1](#81-standing-approval-and-the-action-gate)).
- **Ids are pseudonyms.** An actor id names nobody. Linking it to a person needs the directory, which is kept off the log, or, for an installer whose approver-list entry carries `record_refs`, the link-domain key together with the system of record, both held by the data owner. A pseudonym is still handled as personal information, because the records linked to it can help identify someone. An id is never a key.
- **Before key binding (M5), none of this is accountability evidence.** It shows what was recorded and in what order, not who stood behind a key.
- **No format change.** evidence/0 stays frozen and store/0's format is unchanged; its Privacy section gains one informative bullet on actor ids, with no new check, code or vector. Everything here is one of three things: data published as `assert` objects, profile checks that report `P_` codes, or views computed from the log at a stated position.

## Terms

Each term in one line; [evidence/0](../spec/evidence-0.md) and [store/0](../spec/store-0.md) give the detail.

- **Object:** an evidence/0 record whose id is the hash of its content, so it never changes ([evidence/0](../spec/evidence-0.md#the-object)).
- **Assert:** an object that states something (`op: assert`), such as a gateway's settings, a check result or an approver list.
- **Attestation:** a signed line kept beside an object. Its purpose is `author` (I made this), `approve` (I accept this as the accountable person or body) or `witness` (I saw this at this time) ([evidence/0](../spec/evidence-0.md#attestations)).
- **Log:** a store/0 store. One writer appends objects and attestations in order and never changes or removes them.
- **Lane:** the objects about one subject are kept in lanes: `record` for record changes, and one lane for each kind of assert ([store/0](../spec/store-0.md#lanes-and-heads)).
- **Head:** a current version: an object in a lane that no later object in that lane replaces. Two heads in one lane are two unchained versions.
- **Watermark:** a log position. Every status here is computed from the log up to a stated watermark.
- **Checkpoint:** the store's signed summary of the log up to a position, which a reader can cite and check ([store/0](../spec/store-0.md#checkpoint-and-tree)).
- **Capture service:** the service that observes changes in another system and records them in the record lane.
- **Intake:** the step where a store accepts or refuses an item before appending it. store/0 has its own; this note proposes an assert intake above it.
- **`on_behalf_of`:** the person or organisation accountable for an object that a tool made.
- **Grant:** a published object by which a person lets a named tool act for them, within stated limits.
- **Governance schema:** a schema whose objects, once accepted, confer or limit authority, such as a grant or an approver list. Its objects are recorded by people, never under a grant ([section 8](#8-hooks-for-tools-proposed)).
- **Outcome record:** an assert by which a tool records what became of an action it meant to take on a recorded basis, including one it did not start ([turn-reader](turn-reader.md#acting-on-a-basis)).
- **Action gate:** the published test, pass or fail and recomputable from the log, of whether a tool's action is inside what a person approved in advance ([8.1](#81-standing-approval-and-the-action-gate)).
- **Profile finding (`P_` code):** a code a profile check reports about the log, such as an approval line that does not count. It is not a judgement about any person.

## 1. What the core shows today [built]

evidence/0 deliberately leaves trust policy and status to profiles and views ([evidence/0, Not in v0](../spec/evidence-0.md#not-in-v0)). These results, from the tool at commit a6bbb94, show what a profile has to add:

| Case | Core result | Why a profile is needed |
|---|---|---|
| The same `approve` line twice in one file | `ok`, `approve: 2` | Counts are lines, not people |
| One key signs `approve` under two names | `ok`, `approve: 2` | Two names are not two people |
| `--require approve=2` | usage error, exit 2 | `--require` checks presence only |
| An agent signs `approve` on its own output | `ok`, `approve: 1` | Nothing ties an approval to the accountable person |
| `on_behalf_of` names another agent | `ok` | The accountable party can be another tool |
| An `author` line signed under a name other than `actor.id` | `ok` | The signer is free text |
| An actor id that is an email address | `ok` | Nothing in the core checks an actor id's form |
| A second first version of a rule set appended without `if_heads` | appended; `store verify` gives `ok`, forks 0 | store/0 counts forks only in record lanes ([store/0](../spec/store-0.md#lanes-and-heads)) |
| A person's `update` in a record lane | appended; it replaces the captured record as the lane's head | The record lane is reserved for capture by policy ([D11](decisions.md#d11-observe-before-writing)), not by store/0 intake |

None of these is a defect of the core. They are the gaps this note fills, without changing the core.

## 2. Principles

1. **No format change.** New things are published `assert` objects, profile checks and views.
2. **The writer orders the log; signers decide.** The store appends and checkpoints but approves nothing.
3. **Rules are data.** Approver lists and approval rules are versioned objects, approved before use. An object is judged under the rules in force when it was recorded.
4. **Every status comes from a fixed list.** Unknown is never read as approved or as refused.
5. **Missing or ambiguous inputs fail closed.** No rule, a list with two current versions, or an unapproved rule set gives `unknown`.
6. **Any party can record doubt; only accountable parties settle it.** Doubt adds a review step, never a score, and only when it comes from a listed party or from a named, recorded fact. Anyone else's doubt is shown as noted.
7. **Disagreement informs and never blocks.** It changes a status to contested and waits for a person. It never removes an approval, and it has no effect of its own outside this layer.
8. **Only accountable parties approve.** An approval that counts comes from a person on a list, or from the accountable person named on a tool's output. An organisation approves through a person listed as acting for it. Tools sign `author` and `witness`.
9. **The same objects for every actor.** The core knows only `actor.kind` and `on_behalf_of`, and so do the hooks.
10. **The layer enables decisions and makes none.** A view says what is missing and who can supply it. A person decides. Tool output that no person has accepted never changes an approved object's status, and never makes a person's approval stop counting.
11. **Checks are pure.** They read the log and write nothing. Reads never write.
12. **Nothing here is accountability evidence before M5.** Every status output says so.
13. **An id is not a key, and a pseudonym is not derived from personal information.**
14. **An agent cannot make itself legitimate,** nor can any other tool (decided 29 November 2026). A tool's authority to act for someone comes only from a grant that person approves, and the authority to approve only from published approver lists. Nothing a tool records can widen its own scope, approve its own output or settle its own disagreement ([section 8](#8-hooks-for-tools-proposed)).

## 3. Parties and ids [proposed]

**Form.** Every `actor.id`, `on_behalf_of` value and attestation signer is `<kind>:<id>`:

- `person:` and `agent:` ids are 128 random bits written as 32 lowercase hex digits, assigned at enrolment by the body that keeps the directory. A deployment's configuration names that body; this note names no such body. Example: `person:9cd0281eb4bd58de76acdefcb2125ab2`. **[gated]** This form is the default; the M5 privacy and legal review confirms it, and the deployment names the directory's keeper with that review, before any real enrolment ([question 6](#15-open-questions)).
- `service:` and `org:` ids may be public names (`service:capture-installer-app-test`), except a service located at someone's premises, such as a gateway, which gets an opaque id like a person. An `org:` id is a public name only for a body whose name does not identify an individual. A sole trader, or any organisation named after a person, gets an opaque id like a person.
- An id is never derived from a name, email address, phone number, licence number or business number, and never an unkeyed hash of one: anyone could hash candidates and compare ([evidence/0 Privacy](../spec/evidence-0.md#privacy)).
- The prefix matches `actor.kind`: `person:` for `human`, `agent:` for `agent`, `service:` or `org:` for `service`.

**One pseudonym per party per directory,** so a check can count each party once and an authorised audit can confirm whose approvals counted. Linking across directories goes only through the directories, except that an installer's `record_refs` ([5.1](#51-the-approver-list)) let the holder of the link-domain key and the system of record link that installer's pseudonym.

**The id is not the key.** M5 key-binding objects bind keys to ids, with validity and revocation, so a key can be rotated or revoked without the id changing. **[gated]** The deployment's identity owner and the M5 security review decide how keys are bound, before M5. Until then, the default is the roadmap's M5 plan: in-log binding objects that an administrator approves, with revocation judged on the store's clock.

**Who sees what, and who can resolve an id:**

| Access | Sees |
|---|---|
| Public | Nothing by default. A deployment may publish the roles on an approver list, the content of its approval rules, and aggregate reports ([section 11](#11-advisory-reports-proposed)). Per-object status views, the pseudonyms on approver lists and `record_refs` are not public |
| Parties with a status-only scope for a system | Status views for that system's objects, leaving out signers, position authors and the `from` and `not` lists |
| Parties entitled to see approval history | Logs and exports that hold approval lines, under M4's closed-by-default read scopes ([roadmap](roadmap.md#m4-memory-reads-index-query-api-bundles-read-only-service)): who approved what, and whether the signatures verify. Also approver lists, including their `record_refs` |
| The data owner of a system of record, given an approver list that carries `record_refs` | Which of its own users a listed pseudonym is, by recomputing `record_refs` with its link-domain key |
| Auditor | Also key bindings and grants |
| Only the body that keeps the directory | The directory that maps pseudonyms to people. It is access-controlled, keeps its own access log, and is never appended to the store |

Every lookup, an existence check included, needs a read scope. A status lookup takes an object id, never a subject key or a value derived from identity, so it cannot be used to find a record or confirm a guess.

This table is the default boundary: nothing is public unless the deployment publishes it, and never per-object status views, the pseudonyms on approver lists or `record_refs`. **[gated]** What a real deployment publishes within it is decided by that deployment with its legal review, at M5. Until then, nothing real is published, no aggregate leaves the deployment, and afterwards each published aggregate needs its own explicit decision.

**Never coordinates.** Actor ids and approval status are never facets of a derived index. A coordinate is decodable by design, and approvals arrive after the object they approve.

**Where the rule is enforced.** The assert intake ([turn-reader decision 7](turn-reader.md#7-an-intake-for-asserts), [section 13](#13-proposed-codes)) refuses an object whose actor id breaks the form (`P_ACTOR_ID_FORM`), because the log cannot forget. Verification repeats the check, because a verifier never relies on intake. [store/0's Privacy section](../spec/store-0.md#privacy) carries the same rule as one informative bullet, with no check, code or vector of its own, so it reaches every store implementer whatever profile they run. In the checks for this note, the core accepted an email-style actor id, and store/0 keeps whatever is appended in every later export and copy ([store/0 Privacy](../spec/store-0.md#privacy)).

**The core's own examples.** The frozen evidence/0 example, the object vectors and the README quick start use readable synthetic ids such as `person:assessor-01` and `agent:photo-check`. They test the core, which has no id rule, and they stay as they are. This profile's check would report `P_ACTOR_ID_FORM` on them, so the profile's own vectors (EG1) use the opaque form.

**The examples use these synthetic parties:**

| Id | Role in the examples |
|---|---|
| `person:be38edba8ffe69d727480c01fb563a27` | Administrator A |
| `person:4411e8ec9efece29df272d7a3ffd5f7a` | Administrator B |
| `person:b0323effae5bd18bd0e5632e2b6cf284` | Installer |
| `person:9cd0281eb4bd58de76acdefcb2125ab2` | Reviewer 1 |
| `person:722113fd222cf1277ef6c48ba08790cc` | Reviewer 2 |
| `agent:689db15aeff6b2425b9b1e2e249f7934` | A form-checking tool acting for reviewer 1 |
| `service:4275021583e8e644a10f5e5565e09600` | A gateway |
| `service:capture-installer-app-test` | The capture service |

## 4. Who signs what [proposed]

| Who | Records | Signs |
|---|---|---|
| Capture | Record changes it observed, in the record lane | `author` |
| A gateway | Its own settings or measurements, as an `assert` | `author` |
| An automated check or an AI agent | Its output, as an `assert` with `on_behalf_of` | `author` |
| The installer | Nothing new: accepts the captured record | `approve` |
| A listed reviewer | Accepts an object, or records a position or a resolution | `approve`, or `author` on their own assert |
| An administrator | Approver lists and approval rules | `author`, `approve` |
| Anyone | That they saw an object at a time | `witness` |

Profile rules, all checked from the log. They are this profile's rules, not the core's (decided 28 November 2026); keys are bound to ids at M5.

- `P_AUTHOR_NOT_ACTOR`: an `author` line's signer must equal `actor.id`.
- `P_SPONSOR_NOT_ACCOUNTABLE`: `on_behalf_of` must be a `person:` or `org:` id. An `org:` one counts only under a grant approved by a person listed as acting for that organisation (`P_GRANT_UNAPPROVED` otherwise).
- `P_APPROVER_NOT_ACCOUNTABLE`: an `approve` signed as an `agent:`, `service:` or `org:` id never counts toward a rule. An organisation approves through a person listed as acting for it, who signs under their own id ([question 9](#15-open-questions)).
- `P_SELF_APPROVAL`: an approval by the object's own actor or author does not count, unless the step or the policy-change rule ([5.3](#53-changing-a-list-or-a-rule-set)) says so (a person signing their own resolution, as in M3).
- `P_KEY_SHARED`: a key that appears under more than one signer name in the log up to the watermark; none of its lines count. Before M5 this is the only check of keys against names. It does not detect a new key signing under someone else's name; only M5 key binding does.
- `P_DUPLICATE_SIGNER` (informational): one signer counts once, toward one step.

## 5. Approver lists and approval rules [proposed]

### 5.1 The approver list

The approver list is data, published in the log, saying who may approve in which role; who may read it is set in [section 3](#3-parties-and-ids-proposed). It is an `assert` with schema `approval/approver-list@0`, in lane `assert:approval/approver-list` of its own subject. Entries carry no keys; keys are bound at M5. An entry for a person who approves for an organisation names it (`for`, the organisation's `org:` id), so an organisation's approval shows which listed person gave it and counts as that one person; EG1's shape adds `for`, and the example list predates it. An entry's `id` is always a `person:` id; an `org:` id appears only in `for`. A person counts as acting for an organisation only on a list that the rule set in force names for that role (`lists`, below), judged at the position of the line or the grant concerned (decided 29 November 2026, [section 8](#8-hooks-for-tools-proposed)). An entry may carry keyed references to the person as the system of record knows them (`record_refs`), so a check can confirm that the installer who approved is the one the record names, without the system of record's id appearing in the log. `record_refs` tie the pseudonym to every record that names that person, including records they did not approve, and whoever holds the link-domain key and the system of record can use them to link the pseudonym to the person. So a list whose entries carry them is shared only with parties entitled to see approval history, never in a public form.

```json
{
  "v": "evidence/0",
  "id": "sha256:0cdc21d0d8fabb8e52f27f3918f75076e8dfee5a1364ec7a373a6a074b6d3464",
  "op": "assert",
  "schema": { "ref": "approval/approver-list@0", "hash": "sha256:de59f3e09082863b6e5a4485e7de00949efe777e0f199b7d8b565e076ca3db8e" },
  "subject": { "system": "edge-demo-policy", "type": "approver-list", "key": "commissioning-review" },
  "content": {
    "media_type": "application/json",
    "hash": "sha256:63fcc3bcfe8d6757ae0b06c3dfba79e0c37d775a103f7b2ce9b8a644c79083fb",
    "inline": {
      "publisher": "org:publisher-test-01",
      "administrators": ["person:be38edba8ffe69d727480c01fb563a27", "person:4411e8ec9efece29df272d7a3ffd5f7a"],
      "changes_need": 2,
      "valid_from": "2026-11-26T00:00:00Z",
      "valid_until": "2027-11-26T00:00:00Z",
      "entries": [
        { "id": "person:b0323effae5bd18bd0e5632e2b6cf284", "role": "installer",
          "record_refs": ["hmac-sha256:04d42d217df7830a613ded2960b601d244f8690c1772793fd0ff49d4a02f884d"] },
        { "id": "person:9cd0281eb4bd58de76acdefcb2125ab2", "role": "reviewer" },
        { "id": "person:722113fd222cf1277ef6c48ba08790cc", "role": "reviewer" }
      ],
      "keys": "unbound"
    }
  },
  "actor": { "id": "person:be38edba8ffe69d727480c01fb563a27", "kind": "human" },
  "at": "2026-11-26T09:00:00Z",
  "prev": []
}
```

Administrator A signs `author`; administrators A and B sign `approve`. `evidence verify --require author --require approve` gives `ok` with `{"approve":2,"author":1}`.

Different bodies can publish their own lists for their own roles, for example installers and reviewers. The rule set says which list supplies which role, in an explicit role-to-list member (`lists`) that EG1's rules shape adds; the example rule set predates it and takes every role from the one example list. Who publishes each list, and who its first administrators are, is a deployment parameter named in configuration. **[gated]** The deployment's publishing bodies decide both before any real deployment (M5); until then the examples and vectors keep the synthetic `org:publisher-test-01` and two test administrators.

### 5.2 Approval rules

The rule set is an `assert` with schema `approval/rules@0`, one per deployment, versioned and approved like the list. For each kind of object it says:

- `steps`: which roles must approve, and how many distinct people in each;
- `escalate`: which recorded facts add a step ([7.1](#71-recorded-facts-that-add-a-review-step)); for a check, which kinds of check, which results and whose checks count; for a reconciliation report, which classes;
- `compare`: which fields to compare with a statement of another type or, for the optional `record-differs` condition, with another captured record, and on which keyed link;
- `positions_from`: whose recorded disagreement makes the object contested.

The rule for commissioning records in the examples (rule set id `sha256:6c36f811…`, `{"approve":2,"author":1}`):

```json
{
  "applies_to": { "schema": "installer-app-demo/commissioning", "lane": "record" },
  "steps": [ { "name": "installer-sign-off", "role": "installer", "count": 1, "named_in_record": "installer_ref" } ],
  "escalate": [
    { "when": "record-fork",          "add": { "name": "review", "role": "reviewer", "count": 1 } },
    { "when": "statement-differs",    "add": { "name": "review", "role": "reviewer", "count": 1 } },
    { "when": "open-position",        "add": { "name": "review", "role": "reviewer", "count": 1 } },
    { "when": "reconcile-difference", "add": { "name": "review", "role": "reviewer", "count": 1 },
      "classes": ["untracked_edit", "differs", "missing", "sor_regressed", "resurrected"] },
    { "when": "check-flagged",        "add": { "name": "review", "role": "reviewer", "count": 1 },
      "checks": ["edge-demo/form-check"], "flag_results": ["fields-missing", "unable-to-check"],
      "checks_from": ["reviewer"] }
  ],
  "compare": [ { "field": "export_limit_kw", "link": "device_serial_digest",
                 "with": { "schema": "edge-demo/gateway-settings", "field": "export_limit_kw" } } ],
  "positions_from": ["installer", "reviewer"]
}
```

The same rule set also says that a resolution needs one listed reviewer, who may be its author; that a grant needs its grantor's approval; and that any agent's output needs the approval of its `on_behalf_of` (for a tool's basis of a standing kind whose gate passes, given in advance by their approval of the grant, [8.1](#81-standing-approval-and-the-action-gate)). The reason codes a position may give are listed in the rule set too, so positions carry codes, not free text. M6's rules (`P_APPROVAL_REQUIRED`, and two people for an overwrite on a stale base, [roadmap](roadmap.md#m6-requests-and-the-outbox-as-evidence-in-shadow-mode-no-write-code)) can be written as rules of this kind.

**The default rule for EG1** (decided 28 November 2026, [question 2](#15-open-questions)) is the example rule with one change: its escalations also name `follow-up-pending` ([7.1](#71-recorded-facts-that-add-a-review-step)). The installer's approval stays the only step unless a named recorded fact adds a reviewer. `check-flagged` counts the check kind, results and role shown; a record-level analytics flag counts only where a deployment names its detector, and the default names none. `reconcile-difference` counts the five classes shown. The default names neither `basis-stale` nor `record-differs`; a deployment may. The example rule set predates the change, so EG1's rule set gets a new id, and EG1 needs example cases for `follow-up-pending`. Each deployment publishes its own rules and may tighten or widen the default.

**Connection records are compared, not approved.** EG1's example rule set gives captured network connection records an explicit rule, written `"approval": "none"`, with no steps and no escalations. Its `compare` entries feed the disagreement view ([cer-edge.md section 4](cer-edge.md#4-when-records-disagree)) and add no review step. They compare it with statements of another type, as for `statement-differs`. Comparing it with another captured record, such as the commissioning record, is `record-differs`, which the view shows only where a rule names it (off by default). The network portal's own workflow stays authoritative for the connection itself; this layer records and compares. The view gives such an object `unknown` with `P_COMPARED_NOT_APPROVED` ([section 6](#6-approval-status-proposed)), never `P_RULE_MISSING`. No organisation signing is needed for EG1 as a result.

### 5.3 Changing a list or a rule set

- **Two administrators.** A version counts only with `approve` lines from `changes_need` (at least 2) distinct administrators named in the version it replaces. The author line itself never counts. The author's own `approve` line counts toward `changes_need`: `P_SELF_APPROVAL` does not apply to approver lists and rule sets. So a change needs approvals from two distinct administrators, who may include its author. Two is the profile's minimum; a deployment may set `changes_need` higher in its own lists and rule sets. Each new version carries a reason code saying why it was made (`reason`), a member EG1's shapes add; the example versions predate it.
- **The first version** is anchored by deployment configuration, which names its administrators. Until M5 binds keys, whoever controls that configuration controls the policy; the status output says so. This anchor is accepted until M5, and M5's security review revisits it ([question 1](#15-open-questions)).
- **One current version.** A new version lists the old one in `prev` and is appended with `if_heads`. If the rule set in force at an object's own position has two current versions, the object's status is `unknown` (`P_POLICY_AMBIGUOUS`). So is the status of an object with an approval line recorded while the approver list in force at that line's position has two current versions; that line is not reported as `P_APPROVER_NOT_LISTED`. A competing version that lands after the object leaves the object's rule set in force, and the view reports it for information (`P_POLICY_AMBIGUOUS`, marked informational). In the checks, a competing first version appended with `--if-heads none` was refused with `S_STALE_HEADS`; appended without `if_heads` to a copy of the store, it landed, `store verify` still reported forks 0, and only the profile check caught it.
- **Judged by the rules in force when the object was recorded.** The rule set that governs an object is the approved, single current version at the object's own log position. A later version does not change past statuses; if it would give a different answer, the view reports `P_RULES_CHANGED` for information. That rule set also says which list supplies each role, and list membership is judged at each approval line's own log position. Removing someone from a list stops their later approvals counting and leaves their earlier ones in place.

## 6. Approval status [proposed]

For one object at a watermark (a log position), the view:

1. finds the rule set in force at the object's position, and the rule for its kind (none: `unknown`, `P_RULE_MISSING`; a rule that says the kind is compared, not approved: `unknown`, `P_COMPARED_NOT_APPROVED`);
2. adds a step for each escalation condition that holds at the watermark;
3. fills the steps from the object's `approve` lines in log order, applying the rules of [section 4](#4-who-signs-what-proposed) and the lists in force at each line;
4. gives one status, in this order of precedence;
5. says what would move the status on (`next`).

| Status | When |
|---|---|
| `unknown` | The rule set or a list is missing, unapproved or has two current versions; a record-lane object was not written by a capture actor (`P_RECORD_LANE_WRITER`); or the rule for the object's kind says it is compared, not approved (`P_COMPARED_NOT_APPROVED`) |
| `superseded` | The object is no longer a head of its lane (in a record lane, heads are worked out from objects written by a capture actor only; a tool's object that its `on_behalf_of` has not approved supersedes nothing another actor recorded or a person approved, [section 8](#8-hooks-for-tools-proposed)) |
| `contested` | An open disagreement from a listed party (including a position that has two current resolutions, [7.4](#74-resolution-by-a-person)); two unchained heads in the object's own assert lane, for a schema that keeps one current version per subject (in the examples: grants), counting only heads with no form or grant finding; or, for a resolution, another current resolution of a position it names |
| `approved` | Every step is met |
| `awaiting-approval` | Otherwise |

Prose writes `awaiting-approval` as "awaiting approval". Positions and checks are independent statements, so two of them on one object never make each other contested.

A tool's basis for an action outside this layer ([8.1](#81-standing-approval-and-the-action-gate)): where it is on standing approval and its gate passes, as recorded and at the basis's own position, its grantor's `approve` on the grant fills its `on_behalf_of` step, shown as `standing`. Where its gate failed, the view lists `gate-failed` among the escalations, with the condition and its codes, and likewise where an outcome for the basis is reported `P_OUTCOME_UNAUTHORISED`; `gate-failed` is not a condition of [7.1](#71-recorded-facts-that-add-a-review-step) and adds no step, whatever the rule names. Where its gate failed on trail or destination, no `approve` fills its `on_behalf_of` step: the basis stays awaiting approval, and such a line is listed as not counted, with the failed condition's code.

Approver lists and rule sets are not judged by a rule in the rule set. A version counts under [5.3](#53-changing-a-list-or-a-rule-set), and two current versions give `unknown` (`P_POLICY_AMBIGUOUS`) for the objects judged under them, never `contested`. No rule in the examples covers gateway statements or positions, so the view gives both kinds `unknown` with `P_RULE_MISSING`, which means only that no rule asks for their approval. A gateway statement is compared with the record, not approved ([section 10](#10-edge-records-proposed)), and two current gateway statements are shown by the disagreement view ([cer-edge.md section 4](cer-edge.md#4-when-records-disagree)). A connection record has an explicit rule instead ([5.2](#52-approval-rules)): its `unknown`, with `P_COMPARED_NOT_APPROVED`, says only that this layer does not judge it, and its `next` is empty, because nothing in this layer would move it on.

The output always names the rule set, each step with who filled it, each line that did not count and why, the escalations, the positions, the checks it considered, what would move the status on, and `"accountability": "not-established-before-key-binding"` until M5. Here is the commissioning record at log position 19 of the examples (ids shortened, some fields left out):

```json
{
  "status": "contested",
  "watermark": 19,
  "rules": "sha256:6c36f811…",
  "escalations": ["open-position", "statement-differs"],
  "disagreement": "open",
  "steps": [
    { "name": "installer-sign-off", "role": "installer", "needed": 1, "counted": [ { "seq": 13, "signer": "person:b0323eff…" } ] },
    { "name": "review", "role": "reviewer", "needed": 1, "after": 17, "counted": [] }
  ],
  "positions": [
    { "id": "sha256:ffe43ac8…", "by": "person:722113fd…", "position": "disagree", "reason": "device-setting-differs", "counts": true, "settled": false },
    { "id": "sha256:a5204340…", "by": "person:9cd0281e…", "position": "unable-to-assess", "reason": "cannot-inspect", "counts": true, "settled": false }
  ],
  "next": [
    { "need": "approve", "step": "review", "role": "reviewer", "count": 1, "from": ["person:722113fd…"], "not": ["person:9cd0281e…"] },
    { "need": "resolution", "positions": ["sha256:ffe43ac8…"] }
  ],
  "not_counted": [],
  "findings": [],
  "accountability": "not-established-before-key-binding"
}
```

The status is a review status. It is not a finding about the device, the installer or anyone else, and it has no effect outside this layer. Any follow-up happens in the system of record or on the device. The status `approved` means only that the approvals this deployment's published rules ask for are present. An `approve` line records that a key holder accepted an object in this layer. Neither is an approval, declaration, certificate or signature under any scheme, licence or law, before or after M5.

### What would move a status on

`next` is derived from the same log position as the status. It lists what is still needed and who can still supply it. It routes the question; it never decides, gates or assigns anything.

| `need` | When | It names |
|---|---|---|
| `approve` | A step is not yet met | The step, its role, how many approvals are still needed, `from` (who can still fill it) and `not` (listed parties whose latest act on the object is unable to assess) |
| `resolution` | A listed party's disagreement is open, including a position that has two current resolutions | Every open position a resolution must name and, for a position with two current resolutions, both resolutions, to list in `prev` |
| `new-version` | The object's own assert lane has two unchained heads, for a schema that keeps one current version | The heads a new version would list in `prev` |
| `review-prompt` | A tool's flagged check on an object that was approved when the check was recorded, not yet accepted by the tool's `on_behalf_of` ([7.2](#72-doubt-from-a-tool)) | The check, and `from`: the `on_behalf_of` who can accept it |
| `gate-review` | A tool's basis whose action gate failed ([8.1](#81-standing-approval-and-the-action-gate)), until the basis has an outcome, a later basis lists it in `prev`, or, after a failure on source alone, its `on_behalf_of`'s `approve` counts | The condition and its codes, and `from`: the grant's grantor and the persons listed in the gate rule set's operator role, on the approver list it names for that role, who can deal with the cause. For a failure on source alone, `next` also lists `approve` from the basis's `on_behalf_of`, which authorises that one action; for a trail or destination failure it lists no `approve`, since none would authorise the action |
| `review-findings` | The status is `unknown`, except for an object compared, not approved | The codes that made it unknown |

`from` holds the parties listed for the step's role at the watermark (or the `on_behalf_of` or grantor the step names), leaving out anyone already counted, the object's own actor and authors unless the step allows them, and anyone whose latest act on the object is unable to assess. Those last are listed under `not`. An approved object's `next` is empty apart from any `review-prompt`, and a superseded object's `next` is empty.

### The examples, step by step

A prototype of the view (a short script, not in this repository), run read-only over the example store, gave these results. Each depends only on the log up to the position shown. They are worked examples, not test results: the evidence objects can be checked today with the `evidence` tool, and the statuses become checkable once EG1 and M4 publish them as vectors.

| Position | What was added | Status | Escalations | Disagreement | Next |
|---|---|---|---|---|---|
| 12 | Commissioning record observed by capture, with capture's `author` line | awaiting approval | none | none | approve: installer, 1, from the installer the record names |
| 13 | Installer's `approve` | approved | none | none | nothing |
| 15 | Gateway statement: export limit 10 kW, against 5 kW in the record | awaiting approval (a review step was added) | statement-differs | none | approve: reviewer, 1, from reviewer 1 or 2 |
| 19 | Reviewer 2 disagrees; reviewer 1 records unable to assess | contested | open-position, statement-differs | open | approve: reviewer, 1, from reviewer 2, not reviewer 1; a resolution of reviewer 2's position |
| 32 | Reviewer 1's resolution, approved by reviewer 1 | awaiting approval (the review step is still unmet) | statement-differs | settled | approve: reviewer, 1, from reviewer 2, not reviewer 1 |
| 33 | Reviewer 1's `approve` on the record | approved | statement-differs | settled | nothing |
| 35 | Gateway statement corrected to 5 kW | approved; reviewer 1's approval reported as not needed | none | settled | nothing |

At position 32, reviewer 1 is still listed under `not`: their latest act on the record is unable to assess, and the resolution is a separate object. The hint routes and never gates. Reviewer 1's approval at 33 counts, and it replaces their earlier unable-to-assess.

## 7. Doubt, disagreement and uncertainty [proposed]

Nothing is settled by counting positions. Uncertainty is spread by recording each party's own view separately and passing the question to a named person. The log's one writer orders these records and settles nothing. Any party can record doubt. Doubt adds a review step only when it comes from a listed party or from a recorded fact the rules name, and only accountable parties settle it.

| Who | Records | What it changes |
|---|---|---|
| A person listed in a role the rule names in `checks_from`, or a tool under a valid grant from one | A check whose result the rule lists as needing review | Adds a review step ([7.2](#72-doubt-from-a-tool)). On an object already approved, a tool's check goes first to its `on_behalf_of`, and adds the step only once they accept it |
| A party listed in a role the rule names in `positions_from` | A `disagree` position | The object is contested until a person resolves it, and the review step is added |
| A listed party | An `unable-to-assess` position | No count changes; the question is routed to others |
| A source the deployment names for a kind of statement the rule compares, such as a gateway | A statement that differs from the record on a field the rule compares | Adds a review step ([7.1](#71-recorded-facts-that-add-a-review-step)) |
| Anyone else | A position, a check, or a statement of a kind the rule compares | Shown as noted (`P_POSITION_NOTED`, `P_CHECK_NOTED`, `P_STATEMENT_NOTED`); changes nothing |
| A listed reviewer | An `approve` | Fills a review step |
| A person, approved by a listed reviewer | A resolution | Settles the positions it names |

### 7.1 Recorded facts that add a review step

Each condition is a fixed, named test over the log at the watermark. When it holds, the rule adds the step it names; when it stops holding, the step goes away and approvals already given are reported as not needed.

| Condition | Holds when | Available |
|---|---|---|
| `record-fork` | The subject's record lane has more than one head, counting only objects written by a capture actor | M4 |
| `statement-differs` | A current statement of a declared kind, linked by an equal keyed digest, has a different value for a declared field. The statement carries its `author` line signed as `actor.id`, with no `P_ACTOR_ID_FORM` or `P_AUTHOR_NOT_ACTOR` finding. Its actor is a source the deployment configuration names for that kind of statement (in the examples, the gateway), and it has no `on_behalf_of`. A statement by any other actor is listed with `P_STATEMENT_NOTED` and adds no step | M4 |
| `record-differs` | Another current captured record, of a record type the rule names in `compare`, linked by an equal keyed digest, has a different value for a declared field. Both systems must key the link under the same link-domain key. The rule for each record type names the condition separately, so each record whose rule names it gets the step. Off by default: the default rule does not name it | M4 |
| `check-flagged` | A current check (a head of its lane, worked out as [section 8](#8-hooks-for-tools-proposed) says for tool output) of a kind the rule names (`checks`) has a result the rule lists as needing review (`flag_results`). The check names the object it checked, is on that object's subject, and carries its `author` line. Its actor, or for a tool its `on_behalf_of`, is listed in a role the rule names in `checks_from` (otherwise `P_CHECK_NOTED`, which a check on another subject also gets). It has no `P_ACTOR_ID_FORM`, `P_AUTHOR_NOT_ACTOR`, `P_SPONSOR_NOT_ACCOUNTABLE` or `P_GRANT_*` finding, so a tool must act under a valid grant, and the object it names must be within the grant's read scope. A tool's check also names an object in its own basis, with no `P_BASIS_CITED_NOT_READ` for it; a tool's check with no `read-basis/0` gets that code and adds no step (decided 29 November 2026, [section 8](#8-hooks-for-tools-proposed)). A tool's check on an object that was approved when the check was recorded counts only once its `on_behalf_of` has accepted it ([7.2](#72-doubt-from-a-tool)) | M4 |
| `open-position` | A listed party's `disagree` position, carrying its `author` line signed as `actor.id` and with no `P_ACTOR_ID_FORM` or `P_AUTHOR_NOT_ACTOR` finding, is not yet settled ([7.4](#74-resolution-by-a-person)) | M4 |
| `follow-up-pending` | A position about the object is settled by a resolution whose disposition is `referred`, or whose disposition says the object itself should be looked at: `check-at-source` for a record-lane object, `check-on-device` for a device's own statement. Its `after` is the line that approved the resolution. It stops holding when the object is superseded | M4 |
| `reconcile-difference` | The latest reconciliation report covering the subject lists it with a class the rule names in `classes` | M3 reports, M4 view |
| `basis-stale` | `P_BASIS_STALE` from the read-basis profile ([turn-reader](turn-reader.md#the-basis-profile)) | M4 |

The example rule names the classes `untracked_edit`, `differs`, `missing`, `sor_regressed` and `resurrected`, and these are the default ([question 2](#15-open-questions)). It leaves out `match`, the informational `coalesced`, and the classes that reflect a capture pause or a system that cannot be reached rather than a difference between records: `lagging`, `unobserved`, `unchecked` and `unreachable`. A record review cannot fix a capture pause, so those belong in capture-health reports, and a status is only as fresh as capture. The default rule also names `follow-up-pending`, so a resolution that refers the object, or says it should be looked at, keeps the review step until a listed reviewer approves after it; the example rule set predates that decision and does not name it. Neither the example rule nor the default names `basis-stale` or `record-differs`.

Conditions about a device itself, such as its firmware, battery capacity or feeder, are not escalation conditions. They are analytics detectors with published rules, never scores ([analytics.md section 6](analytics.md#6-routing-to-people-proposed)). A record-level flag (`analysis/flag`) adds a step only through `check-flagged`, where a deployment's rule names `analysis/flag` in `checks`, opts in each detector and its result codes one by one, and lists the detector owner's role in `checks_from`; the default rule opts in no detector.

Several conditions that add the same step add it once. An approval fills an added step only if it was recorded after the latest fact that added it. The step's `after` is the log position at which that fact was recorded: for a statement, a position or a check, its `author` line, even for a tool's check that adds the step only once its `on_behalf_of` has accepted it; for any other fact, its own position. So an approval that counts was given after the doubt was recorded. An object was approved when a check was recorded if its status at the position just before the check's `author` line is `approved`. An earlier approval stays in the log and is reported as `P_APPROVAL_PREDATES_STEP` ([question 5](#15-open-questions)). A tool's check that its `on_behalf_of` has not accepted never sets `after`, so unaccepted tool output never makes a person's earlier approval stop counting.

### 7.2 Doubt from a tool

This is how an automated tool, including an AI agent, passes uncertainty to a person:

1. The tool records a check under a grant from a listed party: an `assert` on the subject of the object it checked, naming that object and a result code, with a `read-basis/0` whose reads include it ([7.1](#71-recorded-facts-that-add-a-review-step)).
2. If the rule lists that result as needing review and the object was not approved when the check was recorded, `check-flagged` holds and the review step is added.
3. If the object was already approved, the check changes nothing by itself. The view lists it under `next` as `review-prompt`, routed to the tool's `on_behalf_of`. The status changes only once that person accepts the check with `approve`, which adds the review step, or a listed party records a `disagree` position ([7.3](#73-positions)).
4. The view's `next` names the listed reviewers who can fill the step.
5. A listed reviewer looks at the object and accepts it with `approve`, or records a position.

A passing check adds nothing. No check ever counts as an approval, whatever its result. On an object not yet approved, the flag adds the review step at once, so doubt reaches a person without anyone first accepting the tool's output. On an object already approved, a tool's check never changes the status by itself. A check by a listed person is that person's own act and needs no further acceptance. A current check with a finding, or by a party not listed in `checks_from`, is listed in the view with its codes, and adds no step.

In the examples, in a copy of the store, a flagged check by the tool on the approved record left it approved and was listed as a review prompt for reviewer 1. Once reviewer 1 accepted the check, the review step was added, and reviewer 2's later approval met it. In another copy, holding the record before the installer approved it, the same kind of check added the review step at once ([Appendix](#appendix-how-the-examples-were-checked)).

### 7.3 Positions

A position is a party's own recorded view of an object. Attestation purposes are frozen, so it is an `assert`, schema `approval/position@0`, on the object's subject. A position counts only if it carries its `author` line signed as `actor.id`, with no `P_ACTOR_ID_FORM` or `P_AUTHOR_NOT_ACTOR` finding; otherwise it is listed with its codes and changes nothing.

- `disagree`: makes the object contested, if the author is listed in a role named in `positions_from`. Anyone else's position is shown as noted (`P_POSITION_NOTED`) and changes nothing. Only listed parties can make an object contested, and a check adds a step only when a listed party, or a tool acting for one, made it ([7.1](#71-recorded-facts-that-add-a-review-step)). This avoids letting anyone at all hold up a record.
- `unable-to-assess`: routes the question on. It changes no count, but `next` lists this party under `not` and the other listed reviewers under `from`. A party's later `approve` or position replaces their earlier unable-to-assess, and the view marks it `replaced`.
- `withdraw`: names one of the author's own `approve` lines, which then stops counting. The line stays in the log.

A position never deletes or alters an approval. Reasons are codes from the rule set's published list.

```json
{
  "v": "evidence/0",
  "id": "sha256:ffe43ac8ef4fde36dff97c96206cae9f3e27040200921b0ed7215a984aeb6008",
  "op": "assert",
  "schema": { "ref": "approval/position@0", "hash": "sha256:fd30d4aa010456140891e31d42456e02cf877761f53bc03fa89406a2bb36d76b" },
  "subject": { "system": "installer-app-demo", "type": "commissioning", "key": "COM-TEST-000001" },
  "content": {
    "media_type": "application/json",
    "hash": "sha256:2646bee27173d9417f316498e3637ea0394553841be022ad25305b3dc4fa9c39",
    "inline": {
      "object": "sha256:1b58519d6e2ea7b9dc42f2429f1f2d29a703b7c1bd3c4fcba85c5a6893f38455",
      "position": "disagree",
      "reason": "device-setting-differs",
      "cites": ["sha256:a37fb277a40307c5bfe642c7a145c5c8ff0f9ae3a9cb2968a6565f5f93cf06b3"]
    }
  },
  "actor": { "id": "person:722113fd222cf1277ef6c48ba08790cc", "kind": "human" },
  "at": "2026-11-26T10:30:00Z",
  "prev": []
}
```

Reviewer 2 signs `author`; `evidence verify --require author` gives `ok` with `{"author":1}`.

### 7.4 Resolution by a person

A person settles a disagreement with an `assert`, schema `approval/resolution@0`, by a human actor, carrying its `author` line signed as `actor.id` with no `P_ACTOR_ID_FORM` or `P_AUTHOR_NOT_ACTOR` finding, and approved by a listed reviewer: the pattern of M3 resolutions ([roadmap](roadmap.md#m3-two-way-reconciliation-report-only-recorded-as-evidence)). Its content names the object, the positions it settles and a disposition: `record-stands`, `check-at-source`, `check-on-device` or `referred`. These codes are this profile's own; M3 keeps its own dispositions. Its `read-basis/0` names the checkpoint and the heads it relied on.

- A disposition records the reviewer's view of where the difference should be looked at. It is not an instruction to anyone and has no effect outside this layer; any change to a record or a device is made, or not, by whoever is responsible for it under their own process.
- A resolution must name every open position from a listed party at its basis (`P_RESOLUTION_INCOMPLETE` otherwise), so a disagreement is never settled by being left out.
- A position recorded after the basis stays open and is reported (`P_POSITION_AFTER_RESOLUTION`).
- A resolution never changes record-lane heads. Any change happens in the system of record or on the device, and reaches the log only through capture or a new statement.
- A position's current resolutions are the approved resolutions that name it and that no later resolution naming it lists in `prev`. A position is settled while it has exactly one. A position with two current resolutions counts as open again: the object it concerns shows as `contested`, both resolutions show as `contested`, and `next` asks for a resolution that names the position and lists both in `prev`. Resolutions that name different positions do not conflict, even when they are on one subject. Conflicting resolutions are always shown, never settled by the system.
- Settling a position ends `open-position` for it, so the review step it added goes away unless another condition still holds; the disposition does not change the status by itself. A rule that names `follow-up-pending` ([7.1](#71-recorded-facts-that-add-a-review-step)) keeps a review step after a resolution whose disposition is `referred`, or that says the object itself should be looked at, until a listed reviewer approves the object after the resolution or the object is superseded. The view shows each settled position's resolution and disposition.
- A resolution by an agent or a service settles nothing, and the profile check flags it (`P_RESOLVER_NOT_HUMAN`, as in M3). store/0 does not refuse it. The assert intake refuses any resolution recorded under a grant, because a resolution is never within a grant's write scope, and so refuses every agent's, since an agent's object always has `on_behalf_of` (`P_GRANT_SCOPE` under a grant, `P_GRANT_MISSING` without one; decided 29 November 2026, [section 8](#8-hooks-for-tools-proposed)). A service's resolution in its own name lands, flagged, and settles nothing.
- One resolution, approved by one listed reviewer, settles the positions it names; nothing is settled by counting positions, and nothing automatically. A deployment that wants a panel can, after M5, let the rule set's resolution requirement take a count, as approval steps already do, so that several listed reviewers each approve the one resolution. No view ever tallies positions.

### 7.5 Re-checking later

Anyone holding the log, or an export, can recompute the status of any object at any earlier position and compare it with what was recorded. A resolution is re-checked at the checkpoint it cites: the cited heads must be the heads at that checkpoint, and the open positions it had to name must be the ones it named. A remote reader holding only a bundle can check membership, not completeness, and reports "membership verified, completeness unknown". How to prove completeness to such a reader is deliberately left to M4's bundle design ([turn-reader decision 10](turn-reader.md#10-proving-completeness-to-a-remote-reader)); until then M4 bundles and EG2 exports carry no completeness proof, and the log prefix up to a checkpoint, or a local store, is the way to re-check a resolution's open positions in full.

### 7.6 What is not proposed

- No outcome computed by counting positions or objections.
- No deadline that decides anything. A report can list objects that have awaited approval for longer than a waiting time the deployment publishes, naming steps and roles rather than people; a person acts on it. The action gate's waiting time for outcomes decides nothing about an object or a person: it only stops that tool's own actions of that kind until the missing outcome is recorded ([8.1](#81-standing-approval-and-the-action-gate)).
- No scores, weights or rankings of people, records or households.
- No scores in analytics either (decided 28 November 2026). A flag states facts only: a measure, the published rule or threshold that fired, and a result code. `analysis/flag@0` has no score member ([analytics.md](analytics.md)). Advisory scores about devices, product models or data quality are not adopted and not planned; reopening them would need a reasoned amendment to this section, and could come only after M5 and a legal review. Nothing scores, ranks or profiles people or households.
- No assignment of work. `next` says who can act; it assigns nothing.
- No status that changes anything outside this layer.

## 8. Hooks for tools [proposed]

The core and the hooks do not know what a tool is. They see an `actor.kind`, an `on_behalf_of` and a grant, nothing more. The same hooks serve an AI agent, a case-management screen and a batch job; the actor's kind changes only which rules apply. A proposed chat that would answer people's questions from verified reads would be one such tool ([chat.md](chat.md)).

| Hook | When | Contract |
|---|---|---|
| grant | Before any tool acts for someone else | An `approval/grant@0` assert by the accountable person, approved by them. It sets what the tool may write, which systems it may read, which purposes it may sign, whether it may file M6 requests that a person starts, which kinds of action outside this layer it may take (`act`, each `standing` or `each`, [8.1](#81-standing-approval-and-the-action-gate)), a notes subject and recall window, the log it is for (`log`), and a validity period. EG1's shape adds `act` and `log`; the example grant predates them and allows no action. Changing or revoking it is a new version. |
| read | Before a tool relies on evidence | The [turn-by-turn reader](turn-reader.md): verify, establish heads at a checkpoint, keep a value-free read receipt locally. Every item gets the first label that fits: `observed` (record lane, written by capture), `note` (a continuity note), `tool-stated` (any other assert made for someone else, that is, one with `on_behalf_of`, whatever the actor's kind; every agent's assert has one) or `stated` (anything else, including a record-lane object not written by capture). Nothing is returned as observed unless capture wrote it. Writes nothing. What a read guarantees, and when each guarantee is checked: [turn-reader: completeness and freshness](turn-reader.md#completeness-and-freshness). |
| record | When a tool states something: a check, a recommendation, a note; and before and after it acts | One batch: the assert and its `author` line, signed as `actor.id`. A delegated assert cites its grant in `ext["approval/0"].grant`. A check names the object it checked and gives a result code. If recording fails, the tool does not act. A tool that acts records its basis with the action gate's result, and with its `on_behalf_of`'s `approve` only for an `each` kind or after a failure on source alone; it re-evaluates the gate just before acting, and records the outcome after, with that re-read's position and result unless the action did not start (decided 29 November 2026, [8.1](#81-standing-approval-and-the-action-gate), [turn-reader: acting on a basis](turn-reader.md#acting-on-a-basis)). |
| approve | When the accountable party accepts an object | An `approve` line that counts only under the published rules ([section 6](#6-approval-status-proposed)). |
| position | When a listed party disagrees, cannot assess, or withdraws an approval | [7.3](#73-positions) |
| resolve | When a person settles a disagreement | [7.4](#74-resolution-by-a-person) |
| notes | When a tool needs continuity between sessions | [Section 9](#9-continuity-for-tools-proposed) |
| witness | When any actor records that it saw an object at a time | A `witness` line. Never counts toward a rule. |
| status | Whenever anyone asks whether an object is approved, or what is still needed | The view of [section 6](#6-approval-status-proposed), with `next`, at a stated watermark. |

Every check behind these hooks is a pure function of the log: no side effects, a failure to record is a refusal, and every failed check is named, not just the first.

**An AI agent is one kind of actor, not only a reader or a contributor.** Under this profile, an agent cannot make itself legitimate (decided 29 November 2026). It may observe (read, labelled), interpret and recommend (record checks and recommendations), raise doubt (a check that adds a review step only as the rule set allows) and act within delegated authority (only what a grant allows, recorded before and after, and approved by the person it acts for, action by action or in advance for a standing kind, and only while the action gate lets it). It never confers authority on itself ([principle 14](#2-principles)). The tables give the detail.

| An AI agent may | Within |
|---|---|
| Read and re-read evidence, labelled | Its grant's read scope |
| Record checks and recommendations | Its grant's write scope, with its own `author` line |
| Raise doubt: a check whose result the rule lists as needing review adds a review step | A valid grant from a listed party ([7.2](#72-doubt-from-a-tool)). On an object not yet approved, at once; on an approved object, only once its accountable person accepts the check |
| Witness an object | Its grant's `sign` list (the example grant lists `author` only) |
| Keep continuity notes | Its grant's notes subject and recall window ([section 9](#9-continuity-for-tools-proposed)) |
| File a request to change a record (M6) | Only a request a person starts, for a change that person could request themselves, with that person in `on_behalf_of`, under a grant that allows requests ([question 8](#15-open-questions)). A request changes nothing by itself: M6 records requests in shadow mode, with no write code. Any later delivery needs approval under the published rules and the agreement of the system's owner ([M7](roadmap.md#m7-write-through-to-the-synthetic-database-only-writes-opt-in)) |
| Act on evidence | Only a kind of action its grant names in `act`, on a recorded basis, with its outcome recorded after. For a standing kind, only while the action gate passes, before the basis is recorded and again just before acting. For an `each` kind, or for a standing kind after a failure on source alone, only where the basis's gate failed on nothing but source, if at all, once its `on_behalf_of` has approved that basis, and while the gate's trail and destination conditions pass ([8.1](#81-standing-approval-and-the-action-gate), [turn-reader: acting on a basis](turn-reader.md#acting-on-a-basis)). Never an approval, a resolution or a decision about a person ([principle 10](#2-principles)) |

| An AI agent may not | Because |
|---|---|
| Fill an approval step | An `approve` signed as an `agent:` or `service:` id never counts (`P_APPROVER_NOT_ACCOUNTABLE`) |
| Settle a disagreement | A resolution settles positions only when a person records it and a listed reviewer approves it (`P_RESOLVER_NOT_HUMAN` otherwise) |
| Change an approved object's status by itself | Its check on an approved object is only routed to the person it acts for until that person accepts it ([7.2](#72-doubt-from-a-tool)) |
| Confer authority on itself | A grant, approver list, rule set, resolution or other governance object is never within a grant's write scope, and the object a check names, what its basis reads and its `prev` must lie within its grant's read scope (`P_GRANT_SCOPE`, below) |
| Make its own action gate pass | The intake and verification recompute the result its basis records, verification recomputes the re-read its outcome records (`P_GATE_MISMATCH`, `P_OUTCOME_UNAUTHORISED`), and its rule set, halts, allow-lists, evaluation runs and review periods are recorded by people ([8.1](#81-standing-approval-and-the-action-gate)) |

These limits are rules of this profile, not of the core. The core counts an agent's `approve` like any other line ([section 1](#1-what-the-core-shows-today-built)). The same limits apply to every service; they were confirmed on 28 November 2026 ([question 4](#15-open-questions)). The rule on requests applies to every tool, not only to agents.

**A tool's authority comes from grants only.** A person delegates within their own reach and approves the grant; M4 holds a delegated token to that reach (below). A deployment that needs organisational control of tools may later publish a ceiling per tool or kind of tool, which narrows a grant and never widens it; that would be an additive shape, and none is part of EG1.

**Authority cannot be escalated through grants** (decided 29 November 2026).

- **Already blocked.** A tool cannot act for another tool: `on_behalf_of` is a person or an organisation (`P_SPONSOR_NOT_ACCOUNTABLE`). A grant counts only once its grantor approves it (`P_GRANT_UNAPPROVED`). An agent's or a service's `approve` never counts (`P_APPROVER_NOT_ACCOUNTABLE`). Before M5 these rest on signer names only: a tool holding any key can sign under its person's name, and only M5 key binding detects it ([section 14](#14-limits-and-risks)). So a tool never holds a key bound to a person: a person's `author` and `approve` lines on a grant or on a tool's output are made in a signing tool that is not the grantee.
- **Within the grantor's own reach.** A delegated token reads only where both its grant's `read` list and the grantor's own read scopes reach when the token is issued (for an organisation, those of the person who approved the grant). A grant entry beyond them never applies ([roadmap M4](roadmap.md#m4-memory-reads-index-query-api-bundles-read-only-service)).
- **Governance objects are never written under a grant.** A governance schema is one whose objects, once accepted, confer or limit authority: grants, approver lists, rule sets and resolutions; from M5, key bindings and redaction records; a tool owner's published list of the actions that need a basis ([turn-reader decision 4](turn-reader.md#4-when-a-basis-assert-is-required)) and a detector owner's published rule set (`analysis/detectors@0`, [analytics.md 5.3](analytics.md#53-who-owns-a-detector)); M6's `register/0` allow-list, and a destination system's allow-list for tools' actions (`approval/destination@0`); a deployment's gate rule set (`approval/gate@0`) and halts (`approval/halt@0`), and a tool owner's evaluation runs (`tool/evaluation@0`) and review periods (`tool/review-period@0`) ([8.1](#81-standing-approval-and-the-action-gate)); and any ceiling a deployment publishes for tools. A schema is matched by its lane (`schema.ref` without its version), so every version of it is one. None is ever within a grant's write scope: a delegated object of one fails `P_GRANT_SCOPE`, and the intake refuses it, whatever the grant's write list says. A write-list entry that names one never applies, and nor does a `sign` entry that names `approve`, so a tool's `approve` is always refused (`P_GRANT_SCOPE`). Verification reports such an entry for information (`P_SCOPE_ENTRY_IGNORED`); the rest of the grant applies. A tool may prepare such an object for a person to record and approve in their own signing step; it never authors one.
- **Governance objects are recorded by people.** An object of a governance schema is accepted only from a `person:` actor of kind `human` with no `on_behalf_of`; an organisation records one through a person listed as acting for it. A new version of an approver list or a rule set is accepted only from an administrator named in the version it replaces, and a first version only from one named in deployment configuration; a halt or a lift only from an administrator named in the gate rule set in force or a person listed in its operator role. Otherwise the intake refuses it (`P_GOVERNANCE_ACTOR`). Two kinds keep their own rules: a resolution ([7.4](#74-resolution-by-a-person)), and M5's key bindings and redaction records, whose recording M5's design settles.
- **A grant is recorded by its grantor, and its lane has one grantor.** A grant's actor is its grantor (for an organisation, a person listed as acting for it), its grantor is a `person:` or `org:` id, and it has no `on_behalf_of`. A version that lists a grant in `prev` keeps that version's grantor, grantee and notes subject, and every version has the grantor of its lane's first version. An object that breaks any of these is not a grant: the intake refuses it (`P_GRANT_PARTIES`), and an object that cites it has none (`P_GRANT_MISSING`). A grant counts only while it is the only head of its lane, counting only heads with no `P_GRANT_*` finding; an object that cites a head of a lane with two such heads fails `P_GRANT_SUPERSEDED`, so a revocation that does not chain still ends the grant. A grant names the log it is for (`log`, the store's log id) and counts only there; copied into another log by an export or by hand, it fails `P_GRANT_SCOPE`.
- **Notes stay with their grant.** M4's read scopes are per system, and a grant may read a notes system, as the example grant does. That read reaches only the grant's own notes subject, never another grant's, even one for the same person. Each notes subject has one owner: the grant chain whose first version names it, or, for a person's own notes subject, the person the deployment assigns it to. A grant that names a notes subject another chain owns is refused (`P_GRANT_SCOPE`). The intake accepts a note only from the owning grant's grantee under that grant or from its grantor, or, in a person's own notes subject, from that person (otherwise `P_GRANT_SCOPE` for a delegated note, `P_NOTES_WRITER` for any other), and recall works out current notes from those writers' objects only. For a person, recall reaches their own notes subject and, as grantor, those of their grants ([section 9](#9-continuity-for-tools-proposed)). M4's delegated token enforces this in every answer, `get` by id, `history` and reverse lookups included, and so does recall at M6.
- **References stay within scope.** Three references of a delegated object must be within its grant's read scope at the object's position: the object a check names as checked (in the member its schema's EG1 shape declares for it), the subjects and scopes its basis reads, and its `prev`. In a notes system that scope is the grant's own notes subject only. The grant the object cites, the checkpoint its basis names and the scopes it lists in `left_out` are not references of this kind. A basis's targets are held to that scope too ([8.1](#81-standing-approval-and-the-action-gate)). A reference outside the scope fails `P_GRANT_SCOPE`, and the intake refuses it, so an object outside the grant's read scope gains no review step, no change of status and no noted check through a check that names it. A check must also name an object in its own basis; one that does not, or that has no `read-basis/0`, is recorded with `P_BASIS_CITED_NOT_READ` and adds no step ([turn-reader: the basis profile](turn-reader.md#the-basis-profile)). Ids a delegated object cites in its content are held to its basis by the same code.
- **Tool output supersedes nothing by itself.** In every view, and for every condition of [7.1](#71-recorded-facts-that-add-a-review-step), a delegated object that its `on_behalf_of` has not approved does not end an object it lists in `prev` that another actor recorded, that a person approved, or that is a check that added a review step. The earlier object stays current, with the later one shown beside it, until the `on_behalf_of` approves the later one; for a basis that lists in `prev` an earlier basis by the same tool, standing approval ([8.1](#81-standing-approval-and-the-action-gate)) counts as that approval. So a tool cannot on its own retract doubt that a person accepted, end another party's check or statement, or supersede an approved object.
- **Derived items need every system's scope.** A delegated token gets an item that draws on more than one system only where its grant reads every one of them: the disagreement view, an object whose `read-basis/0` reads another system, and an aggregate flag. An approval-status view served to it keeps the status and steps, and lists an escalation drawn from a system outside its scopes (`statement-differs`, `record-differs`) only as `withheld`, with no id, field or value from that system ([roadmap M4](roadmap.md#m4-memory-reads-index-query-api-bundles-read-only-service)).
- **Organisations act through listed people.** For a tool acting for an organisation, `checks_from` and `positions_from` are judged on the person who approved its grant, in the role that person is listed in for that organisation when the check or the position is recorded ([5.1](#51-the-approver-list)).
- **Authority is checked at set points, never assumed to last:** at the intake, at the recorded object's own position on the store's clock (`received_at`; for an outcome record, its basis's); by the M4 service on every request a delegated token makes, at the log's latest entry, so the token gets 403 once its grant is superseded, unapproved, expired or forked; and by the tool itself, through the action gate, at the store's latest entry, immediately before it starts an action, a check whose position and result its outcome records ([8.1](#81-standing-approval-and-the-action-gate); [turn-reader: acting on a basis](turn-reader.md#acting-on-a-basis), step 6). A tool holds no standing read token: a token serves one task, one run of the tool under one grant, is dropped at its end, and lapses in any case after a maximum lifetime the deployment publishes as data, as the proposed chat's tokens serve one turn ([chat.md section 7](chat.md#7-identity-grants-and-access-proposed)). What a tool read or recalled under one grant is never used, kept or written under another, except through the log, where the other grant's scope applies again.
- **A broad grant is still bounded.** A grant's `valid_until` is at most a maximum the deployment publishes as data after its `valid_from`, and a longer grant counts only up to it. Each write entry names a schema and a subject system and type. A new version that widens any list or extends the validity period is shown to its grantor as the difference from the current version before they sign; changing an `act` entry from `each` to `standing` is such a widening. A kind is standing only where a published gate rule set covers it, and each standing action still passes the gate, within its limits and halts. An `act` entry authorises an action only where the destination system's allow-list lets its grantor grant that kind (`P_GATE_NOT_ALLOWED`, a destination failure, recorded), and only on targets inside the grant's read scope (`P_GRANT_SCOPE`, refused) ([8.1](#81-standing-approval-and-the-action-gate)).
- **No replay.** One basis authorises one action, with one outcome. A resent basis that returns `duplicate: true` authorises nothing new, and a superseded grant cannot be cited (`P_GRANT_SUPERSEDED`), except by the outcome record of a basis recorded while that grant was current.

**Grant checks**, judged at the delegated object's own log position and on the store's clock (`received_at`), never on the object's own `at`. An outcome record is the one exception: it is judged against the grant as it stood at its basis assert's position (decided 29 November 2026, [turn-reader: acting on a basis](turn-reader.md#acting-on-a-basis)).

| Code | Meaning |
|---|---|
| `P_GRANT_MISSING` | The object has `on_behalf_of` but cites no grant, or the grant was not held before it, or what it cites is not a grant (`P_GRANT_PARTIES` on the grant itself) |
| `P_GRANT_SUPERSEDED` | The cited grant was not the current version at the object's position, or its lane had two heads with no `P_GRANT_*` finding |
| `P_GRANT_UNAPPROVED` | The grantor had not approved the grant; for an organisation, no person listed as acting for it had |
| `P_GRANT_PARTIES` | The grantee is not `actor.id`, or the grantor is not `on_behalf_of`. On a grant itself: its actor is not its grantor (for an organisation, a person listed as acting for it), its grantor is not a `person:` or `org:` id, it has `on_behalf_of`, or it has a grantor, grantee or notes subject other than those of the version it replaces, or a grantor other than that of its lane's first version |
| `P_GRANT_EXPIRED` | The object was received outside the grant's validity period, or later than the deployment's maximum period after `valid_from` |
| `P_GRANT_SCOPE` | The schema or subject is outside the grant, the object is in a record lane, or a line the tool signed under the grant has a purpose outside its `sign` list. An outcome record is within the scope of the grant its basis was recorded under, on the basis's subject, whatever the write list says ([turn-reader: acting on a basis](turn-reader.md#acting-on-a-basis)). Also: a governance schema, whatever the write list says; a basis for a kind of action the grant's `act` does not name, or for a target outside the system and record type its `act` entry names or outside the grant's read scope; a grant used in a log other than the one it names; a notes subject another grant chain owns, or a delegated note in one; and the object a check names, what its basis reads or its `prev`, where outside the grant's read scope |
| `P_GRANT_OUTCOME` | An outcome record that breaks the outcome rules of [turn-reader: acting on a basis](turn-reader.md#acting-on-a-basis): in short, one that does not name an accepted basis for the tool's own action, by the same actor, for the same `on_behalf_of`, citing the same grant version and on the same subject; that carries more than the outcome; or that would be a second current outcome for its basis (a correction lists the current one in `prev`). Also a new basis for an action whose earlier basis, by the same tool for the same kind of action and any of the same targets, still has an `unknown` outcome |

The grant in the examples (id `sha256:8ff1dd42…`, `{"approve":1,"author":1}`), content only:

```json
{
  "grantee": "agent:689db15aeff6b2425b9b1e2e249f7934",
  "for": "person:9cd0281eb4bd58de76acdefcb2125ab2",
  "write": [
    { "schema": "edge-demo/form-check", "subject": { "system": "installer-app-demo", "type": "commissioning" } },
    { "schema": "tool/continuity-note", "subject": { "system": "tool-notes-demo", "type": "notes", "key": "GRANT-TEST-0001" } }
  ],
  "sign": ["author"],
  "read": [ { "system": "installer-app-demo" }, { "system": "edge-gateway-demo" }, { "system": "tool-notes-demo" } ],
  "notes": { "subject": { "system": "tool-notes-demo", "type": "notes", "key": "GRANT-TEST-0001" }, "recall_until": "2026-12-26T00:00:00Z" },
  "valid_from": "2026-11-26T11:00:00Z",
  "valid_until": "2026-12-26T00:00:00Z"
}
```

The tool's form check cites this grant and a `read-basis/0` naming the checkpoint it read. Its content names the record it checked, the hash of the check's rule set, a hash naming the tool and its configuration, and the result. That hash names a description of the tool, its version and its configuration, which the deployment keeps and makes available to the reviewers and auditors who see the check. Reviewer 1's `approve` on it counts; the tool's own `approve` on its own output does not (`P_APPROVER_NOT_ACCOUNTABLE`), although the core counts it.

### 8.1 Standing approval and the action gate

**Decided (29 November 2026):** approving every action of every tool one by one would make people the bottleneck. So a person may approve a kind of action in advance, in a grant, and a published gate that anyone holding the log can recompute checks that each action is inside what they approved. Standing approval covers only the tool actions section 8 allows a tool ("Act on evidence"), each recorded before it is taken and after; never an approval, a resolution, a decision about a person or any other scheme decision, which stay with people ([principle 10](#2-principles)). The gate approves nothing itself, so a tool still never fills an approval step ([question 4](#15-open-questions)).

**Standing or each.** Each entry of a grant's `act` names a kind of action (`type`), the system and record type its targets are in (`to`), and `approve`:

- `standing`: the grantor's `approve` on the grant is the accountable approval for every action of that kind whose gate passes.
- `each`: every action also needs its `on_behalf_of`'s own `approve` on its basis, sent with the basis or later.

Here and in turn-reader.md, a *standing kind* is one whose `act` entry says `standing`, that the gate rule set in force covers, and for which that rule set publishes an automatic halt (below); every other kind is an *`each` kind*, whatever the grant says. With no gate rule set in force, no tool acts outside this layer, because no allow-list counts and no destination is approved for personal information (below). A basis is *on standing approval* when its kind is a standing kind at the position its gate result names.

**The gate.** Three conditions, each pass or fail, each passing only when every check listed for it holds, and each check with a fixed code. The gate passes only when all three pass, so a pass on one never makes up for a failure on another. It is a pure function of the log up to a stated position, the basis, and the gate rule set in force at that position, with the deployment configuration every view uses (such as who owns each tool), so anyone holding the log gets the same result. Its times (a grant's validity period, the age of an evaluation run, windows and permitted times) are taken on the store's clock, as the `received_at` of the entry at that position. The tool runs it as published code, never through a model's judgement, on a read of the log's last committed entry, from the service that holds the lease, before it records the basis and again immediately before executing ([turn-reader: acting on a basis](turn-reader.md#acting-on-a-basis)); the checks on the basis's own record apply at the second evaluation only. A tool's token may not read everything the gate depends on, so the M4 service evaluates it for the token at the latest entry and answers with that position, the id of the gate rule set in force there (none where none is) and `pass` or the failed codes by condition, with no id, field or value from a system the token does not read; the request writes nothing. For a kind that the gate rule set in force does not cover, the source condition and the limits are left out.

| Condition | Passes when every check holds (code on failure) |
|---|---|
| **Source:** what the action relies on, and whether the tool has a current recorded evaluation and review | Every read in the basis is complete and not truncated, no scope is left out as `rejected`, and the basis reads every lane the kind relies on (`relies_on`, below), none of them left out for any reason. Each target the log holds is a head named in the basis; a target named by keyed reference, or one the log does not hold, passes only for a kind the rule set marks as acting on records that capture does not observe (`P_GATE_INCOMPLETE`). Every head in a lane the kind relies on is labelled `observed`, and no head the basis reads is labelled `tool-stated` or `note` (`P_GATE_NOT_OBSERVED`; a basis with `P_BASIS_RELIES_ON_CLAIM` always fails here, under this code alone). Its heads are the heads at its watermark, and no lane it read has moved since (`P_BASIS_HEADS_MISMATCH`, `P_BASIS_STALE`). No target the log holds, and no head the basis reads, is `contested`, or lists an escalation while it is not `approved`, and no target the log holds, and no head in a lane the kind relies on, is `unknown`, other than with `P_COMPARED_NOT_APPROVED` (`P_GATE_UNDER_REVIEW`). The latest approved `tool/evaluation@0` run that names the basis's actor and the tool hash the basis names, on the evaluation set the rule set names, is within its published age and has no gating case off its expected result (`P_GATE_EVALUATION`). The tool's review periods for the kind meet the review check below (`P_GATE_REVIEW`) |
| **Trail:** whether authority and the record path are intact | The grant is in force: the only head of its lane, approved by its grantor, inside its validity period, for this log (`P_GRANT_MISSING`, `P_GRANT_SUPERSEDED`, `P_GRANT_UNAPPROVED`, `P_GRANT_PARTIES`, `P_GRANT_EXPIRED`, and `P_GRANT_SCOPE` for a grant from another log). For a basis on standing approval, its kind is still a standing kind at the position evaluated (`P_GATE_NOT_STANDING`). The checkpoint the basis names is one of this log's (`P_BASIS_CHECKPOINT_UNKNOWN`). At the second evaluation, the basis was accepted with its `author` line; a checkpoint covers it and, where a person's `approve` on it authorises the action, that `approve`; and it is still a head of its own lane, with no `disagree` position on it from its `on_behalf_of`, and no outcome (`P_GATE_BASIS`). The tool has no basis for the same kind and any of the same targets whose current outcome is `unknown` (`P_GRANT_OUTCOME`), and none of the kind still without an outcome, or with a current outcome of `unknown`, after the published waiting time (`P_OUTCOME_MISSING`) |
| **Destination:** whether the action may land where it is going | The kind is in the grant's `act`, and each target is in that entry's `to` and inside the grant's read scope (`P_GRANT_SCOPE`). The destination system's allow-list (below) names this kind for this record type, and the grantor (for an organisation, the person who approved the grant) is listed in the role it names as able to grant that kind (`P_GATE_NOT_ALLOWED`). The action is within the rule set's limits for the kind (`P_GATE_LIMIT`). A kind the rule set marks as carrying personal information goes only to a destination it approves for that kind, and a kind it does not cover only to a destination it approves for personal information (`P_GATE_PERSONAL`). No halt is in force for the kind, the tool, the tool and kind together, or the destination, and, for a basis on standing approval, no automatic halt for the tool and kind (`P_GATE_HALTED`) |

A failed condition is reported as `P_GATE_SOURCE`, `P_GATE_TRAIL` or `P_GATE_DESTINATION`, with the codes of its failed checks ([section 13](#13-proposed-codes)). Every threshold is a published value compared with counts or facts in the log, never a model's confidence: that is a model's claim about itself, which nobody holding the log can recompute, and it does not show that the evidence supports the action ([chat.md: why no confidence score](chat.md#4-checks-that-must-all-hold-proposed), [analytics.md section 3](analytics.md#3-the-scoring-question)).

**Limits** count, in log order of when each was authorised, the authorised bases of the kind by the tool, across all its grants, in a window of the published length on the store's clock that ends at the position evaluated, and add the basis evaluated unless it is already among them: actions, records touched (the sum of their targets) and actions on any one target; each check fails when its total exceeds a published maximum; the limits also set the times at which the kind may act. Actions authorised after a source failure count too. The rule set may also limit every tool's actions at one destination system.

**Recorded and recomputed.** A basis for a tool's own action carries the gate's result in `ext["approval/0"].gate`: the id of the gate rule set in force at the position evaluated (none where none is in force), that position (at or after the basis's watermark, and before its own), and `pass` or the failed codes by condition. Beside it, `ext["approval/0"].tool` names the tool's version and configuration by hash, as for notes ([section 9](#9-continuity-for-tools-proposed)). The intake recomputes the result at that position and refuses a basis without one, or whose result differs (`P_GATE_MISMATCH`); verification repeats the check. Verification and the view also evaluate the gate at the basis's own position, leaving out the checks of the second evaluation. The basis's gate counts as passed only where it passes at both positions; otherwise its failed codes are those found at either. So a new gate rule set, or another basis that uses up a limit, landing after the recorded position, stops standing approval for the basis; a halt that covers the basis, landing there, makes the intake refuse it (`P_GATE_HALTED`); and a tool gains nothing by naming an old position. The evaluation at the basis's own position refuses nothing at the append, so [turn-reader decision 6](turn-reader.md#6-a-basis-that-moved-on) is unchanged. The tool's own checks at the service's current time ([turn-reader: acting on a basis](turn-reader.md#acting-on-a-basis), steps 1, 3 and 6) are made as well, and it does not act if either fails.

**Authorised, and the re-read recorded.** An action is authorised at a position when, on standing approval, the basis's gate passed and the gate passes there. Otherwise it is authorised there only when the basis's gate failed on nothing but source, if at all; its `on_behalf_of`'s `approve` on it counts and was recorded before that position; trail and destination pass there; no lane the basis read has moved since its watermark (where its gate failed on source, since that `approve`); and no target the log holds has become `contested` or gained an escalation since that `approve`. So a lane that moves after the watermark stops any such action, which then needs a new basis, unless its `on_behalf_of` approved the basis after a failure on source, so taking responsibility for the evidence as it stood at that `approve`. The tool acts only on an action authorised at the store's latest entry (turn-reader, step 6). An outcome other than `not-started` carries, in its own `ext["approval/0"].gate`, the position of that re-read and its result. Verification recomputes it there, and reports a result that differs (`P_GATE_MISMATCH`, never refused, so the outcome lands) and an action that was not authorised at that position, or that names no such position (`P_OUTCOME_UNAUTHORISED`). The view lists `gate-failed` with that code on the basis.

**A failure goes to people; the tool does not act.** When the basis's gate fails, the tool does not act. It still records the basis with the failed codes, unless the intake refuses it: a `P_GRANT_*` failure, or a halt that covers it (`P_GATE_HALTED`), leaves nothing in the log. That basis is a review prompt, not an authorised action: the view shows it as awaiting approval with the escalation `gate-failed`, and `next` routes it to people (`gate-review`, [section 6](#what-would-move-a-status-on)). An outcome the tool records for it is `not-started`, with reason `gate-failed`. Recording that outcome closes the basis: a later `approve` on it authorises nothing (`P_GATE_BASIS`), and acting needs a new basis. So after a failure on source alone, a tool records that outcome only when it records a new basis that lists the failed one in `prev`, or once the basis's grant has ended.

- **A failure on source alone is reviewable.** The basis's `on_behalf_of` may take responsibility for the evidence by signing `approve` on that one basis, and the tool may then act once, if the action is authorised at the re-read (above). Or a person deals with the cause (a disagreement resolved, complete heads, a new evaluation run), and the tool records a new basis that lists the old one in `prev`.
- **A trail or destination failure is a hard stop,** whatever else failed. No `approve` on the basis fills its `on_behalf_of` step or authorises the action, so the basis stays awaiting approval with `gate-failed`. The cause is dealt with (a new grant, a destination allow-list, a halt lifted, the missing outcome recorded), and the tool records a new basis that lists the old one in `prev`.

A person's `approve` never makes the gate pass: whatever it authorises, trail and destination must still pass. This keeps principles 7 and 10 ([section 2](#2-principles)). A disagreement or a failed check blocks and decides nothing by itself: it only means that the person's advance approval does not reach that one action, which goes to the person, who may still approve it. The hard stops come from the grant, the gate rule set, the destination's allow-list and halts, all recorded by people, and from the tool's own missing outcomes.

**Halts.** An `approval/halt@0` record names its scope (a kind of action; a tool, by agent id, or by tool hash, which covers every basis that names that hash; a destination; or a tool and a kind of action together), `halted` or `lifted`, and a reason code. It is a governance object, recorded by an administrator named in the gate rule set in force or a person listed in its operator role (`P_GOVERNANCE_ACTOR` otherwise). A halt counts once one such person, who may be its author, approves it. A lift counts only once two distinct such persons, who may include its author, approve it; for a lift whose scope names a tool, a lift of the automatic halt included, neither may be that tool's owner or a grantor of a current grant to it. From the position of the line that makes a halt count until the position of the line that makes a lift for the same scope count, every gate evaluation it covers fails on destination, and the intake refuses every new basis it covers (`P_GATE_HALTED`), so a halted tool cannot flood people with review prompts. A scope with two current halt records is halted. The automatic halt for a standing kind is a halt of one tool for that kind that covers only its bases on standing approval: it holds once the tool's outcome records for the kind in the current review period for the tool and kind, corrections included, hold more than a published number of `failed` or `unknown` results, once its bases for the kind recorded with a failed gate in that period exceed a published number, or once one of its outcomes is reported `P_OUTCOME_UNAUTHORISED`, each counted from the later of the period's start and the last lift for that tool and kind, and it ends when a lift for that tool and kind counts. Halts and their counts are about tools and actions, never about people.

**Review of standing actions.** Each review period for a tool and kind has a `tool/review-period@0` record; the period starts at the `received_at` of the record's first version and lasts the length the rule set publishes, on the store's clock. At its start, a person listed in the reviewer role who is not the tool's owner records the hash of a seed. At its end, the tool's owner records a new version with the seed, the head of the log the sample is drawn from, and, for each drawn basis, the result the listed reviewer who reviewed it gave, `accepted` or `not-accepted`, with that reviewer's id; it counts only once a listed reviewer other than the tool's owner approves it. The sample is drawn from every basis of the kind that the tool's grants authorised from the end of the tool's previous period for the kind (or from its first basis of the kind) to the end of this one, standing or `each`, whatever its outcome, so no action falls between periods: the published number of them with the lowest SHA-256 of the seed's bytes followed by the basis id's UTF-8 bytes, plus every gate failure, every `failed` or `unknown` outcome and every `P_OUTCOME_UNAUTHORISED`. People listed in the reviewer role review them. A reviewer who finds an action that its basis does not support records a `disagree` position on that basis ([7.3](#73-positions)), which counts as not accepted, and a reviewer's result on an action taken for them does not count. Results are counted for the tool and kind, never by reviewer. The review check passes only where the tool's last period for the kind that ended at least the published grace time before the position evaluated is closed (its first version recorded by a listed reviewer who is not the tool's owner, and its closing version counted), reviewed at least the published minimum number of actions, and has no more results not accepted than the published limit, counting each drawn item with no result at its close as not accepted; and that period ended no more than one published period length plus the grace time before the position evaluated. So if nobody opens the next period, standing approval lapses rather than running on an old review. So a new tool or kind acts only with a person's `approve` on each action until a period closes within the limits, and a period flooded beyond what reviewers can review closes outside them: standing approval stops, rather than review. People's judgement moves from approving every action to reviewing a sample and every exception.

**The gate rule set** is `approval/gate@0`, published by the deployment's administrators, versioned and approved under [5.3](#53-changing-a-list-or-a-rule-set) like other rule sets; while it has two current versions, none is in force (`P_POLICY_AMBIGUOUS`). It names its operator role (the people who run the deployment's tools, who record halts and lifts), its reviewer role, for each destination system the role whose listed persons own it, and every role a destination's allow-list names for granting a kind, each on the approver list it names for that role (`lists`); the destinations approved for personal information; and an outcome waiting time for kinds it does not cover. For each kind of action it covers, it gives: the lanes an action relies on (`relies_on`: on the target's own subject, and on subjects linked to it by a keyed digest it names), and whether the kind acts on records that capture does not observe; the evaluation set by hash and the maximum age of a run; the review period's length and grace time, the sample's size, the minimum number reviewed and the limit on results not accepted, as a count for the period (for example at most 1 not accepted, with at least 20 reviewed); the outcome waiting time; the limits on actions; whether the kind carries personal information and, if it does, which of those destinations it may use; and the automatic halt's numbers, without which the kind is not a standing kind.

**Records people make for the gate.** Each is a governance object ([section 8](#8-hooks-for-tools-proposed)), recorded by a person, never by a tool:

- a `tool/evaluation@0` run: the agent id and the tool hash, the evaluation set by hash, the counts by result code, and the number of gating cases (the cases the evaluation set marks as gating) off their expected result, as [chat.md section 15](chat.md#15-evaluation-proposed) records them for the chat. It counts only once the tool's owner, as deployment configuration names them, approves it, and only for a basis whose actor and tool hash are its own;
- a `tool/review-period@0` record (above);
- a destination system's allow-list for tools' actions, `approval/destination@0`: for each kind and record type, the role whose listed persons may grant it, and the operations the system accepts for it. It counts only once a person listed in that system's owner role approves it, with one current version per system; a missing, unapproved or ambiguous allow-list fails `P_GATE_NOT_ALLOWED`. The deployment gives each tool credentials at the destination for those operations only.

`P_SELF_APPROVAL` does not apply to these records, as for lists and rule sets ([5.3](#53-changing-a-list-or-a-rule-set)): their author's own `approve` counts toward the approval each needs, except where this section requires someone other than the tool's owner.

EG1's shapes add these three schemas, `approval/gate@0` and `approval/halt@0`, the grant's `act` entries and `log`, the basis's `action`, `gate` and `tool` members, and the outcome's `gate` member; the examples predate them.

## 9. Continuity for tools [proposed]

Some tools need to pick up where they left off, between sessions or between versions of the tool. Here a tool's continuity has two parts, and both come from the log:

1. **What it can re-read.** Under its grant, the tool re-reads the evidence it may see, through the verified reader. Each item comes back labelled `observed`, `stated`, `tool-stated` or `note`, as in the read hook.
2. **Its own continuity notes.** Small governed asserts the tool records under its grant: what is open, what it has done, what it expects next.

Recall is a verified read. A tool cannot recall something the log does not hold, and what it recalls carries its provenance: who recorded it, when, under which grant, with which tool version and configuration, and with which label. It lives in the same verified log that people read, not in a tool's private cache, and it works the same for a person's saved working notes.

**Continuity, not general memory** (decided 29 November 2026). Notes carry the operational continuity of item 2 above under a grant, not a general memory of what a tool read, said or inferred. Nothing in a note becomes a source (**Recall** and **No loop back**, below), and recall is an exact read of one notes subject.

- **Under a grant.** A note is an `assert`, schema `tool/continuity-note@1`, in the notes subject the grant names. The subject's system is a dedicated one, so M4's closed-by-default read scopes ([roadmap](roadmap.md#m4-memory-reads-index-query-api-bundles-read-only-service)) keep notes private unless a scope allows them. A grant's read over that system reaches only its own notes subject, and only its grantee and grantor write in it ([section 8](#8-hooks-for-tools-proposed)).
- **One notes subject per grant.** Each grant names its own notes subject, later versions of that grant keep it, and no other grant may name it ([section 8](#8-hooks-for-tools-proposed)). A tool acting for two people holds two grants and two notes subjects, and recall never returns one grant's notes under the other.
- **By reference.** `content.hash` is in the log; the body, with a random salt, is in the erasable blob store (M2). The body holds ids, codes and hashes only (the default, **[gated]** on the M5 legal review, [question 8](#15-open-questions)): no names, contact details, record values or free text copied from records. Its ids can still lead back to people ([section 3](#3-parties-and-ids-proposed)), so the body is handled as personal information: it is kept by reference in erasable storage, under closed read scopes, and recalled only under the grant. The salt stops anyone confirming a guessed body against the hash. In the example, `evidence verify` reports `content_checked: false`, and `evidence content-hash` of the stored body equals the note's `content.hash`.
- **Recall.** The reader returns current, unforgotten notes to the grantee only while the grant's current version at the read's watermark is in force and its recall window is open on the store's clock, and to the grantor at any time; it declines otherwise. Revoking or changing a grant is a new version, so a revocation ends the grantee's recall from that version's position on. By default a grant's `recall_until` is no later than its `valid_until`, as in the example. Notes are labelled `note`, never `observed`, and never count as approvals. An approved note is still a note.
- **Across tool versions.** An agent id names the enrolled tool, not one version of it, so a new version of the tool keeps its id, its grant and its notes. Each note, like each check, cites a hash naming the tool version and configuration that wrote it. The hash goes in `ext["approval/0"]` beside the grant, so it stays in the log after the body is erased, and recall returns it with the note. The example notes do not carry it yet.
- **A person's own notes.** A person's saved working notes use the same schema in a notes subject of their own, with no grant, and only that person writes and recalls them.
- **No loop back.** A read basis that relies on `tool-stated` items or notes says so, and a check can flag reliance on ones that their `on_behalf_of` has not approved (`P_BASIS_RELIES_ON_CLAIM`).
- **Forgetting.** A new version with `"state": "forgotten"`, recorded by the grantee or by the grantor, stops recall. The grantor needs no grant to record it, including after revoking the grant. At M5, erasure deletes the body and appends a redaction record; verification then reports the body as erased. The log keeps ids, hashes, times and pseudonyms. Nothing here claims that the log forgot. **[gated]** Who authorises an erasure, and how long a body is kept, are decided by the data owner and each deployment's records authority with the M5 legal review, before erasure or notes are used on real data. Until then, the default is that a redaction record counts only when approved under a published rule by a role the data owner names on an approver list (for example its records manager), citing the data owner's disposal authority by reference, and only after a check that no disposal rule or pending access request stops the deletion.
- **Scope.** M4 serves no ranking or similarity search and no recall endpoint: it is not a general memory service. Continuity notes and their recall are built at M6, on the assert intake, after M5's erasure exists ([question 8](#15-open-questions), [turn-reader decision 13](turn-reader.md#13-continuity-for-tools)). EG1 is not blocked: the grant already carries the notes subject and `recall_until`. Notes stay in scope through the hooks.

In the examples, the tool's re-read under its grant at position 35 returned one `observed` item (the commissioning record), four `stated` (the corrected gateway statement, two positions and the resolution), one `tool-stated` (its form check) and one `note`. After the note was forgotten, the same re-read returned no note. Reviewer 2, who is not a party to the grant, was declined. In a copy of the store holding a person's record-lane update, that update came back labelled `stated` with `P_RECORD_LANE_WRITER`, not `observed`. The prototype as run counted that update as the lane's head, so it also reported the captured record as superseded and returned no `observed` item. The rule in [section 10](#10-edge-records-proposed) works out record-lane heads from capture's objects only, and the prototype has not been re-run with that rule.

## 10. Edge records [proposed]

The edge profile ([cer-edge.md](cer-edge.md)) applies this note to records about consumer energy resources, such as inverters and gateways. By record type, an edge object is either a record change observed by capture or a statement by a gateway:

| Record | In the log | Lane | Approved by |
|---|---|---|---|
| A commissioning record in an installer app | `create`, `update` or `delete` by the capture service | `record`, subject in the installer app | The installer named in the record, by `approve` |
| A connection record in a network portal | The same pattern, under its own subject | `record` | Not approved; compared, under an explicit rule ([5.2](#52-approval-rules)). The portal's own workflow stays authoritative |
| A gateway's settings | `assert` by the gateway, `kind: "service"`, opaque id | `assert:edge-demo/gateway-settings` | Not approved; compared |
| A gateway's measurement summary | The same | The lane of the summary's own schema (`assert:<schema>`), not the settings lane | Not approved; compared |
| An automated check of a record | `assert` with `on_behalf_of`, citing a grant | `assert:edge-demo/form-check` | Its `on_behalf_of` |

The same device held in different systems is linked by an equal keyed digest of its serial number, under a key held by the data owner, one key per link domain. A difference between a gateway statement and a record is a prompt for review, not a conclusion.

Only the capture actors named in the deployment may write a record lane. An object in a record lane by any other writer is flagged (`P_RECORD_LANE_WRITER`): its own status is `unknown`, and the reader returns it as `stated` with that code. The views and the reader work out record-lane heads from objects written by a capture actor only, so such an object never supersedes or hides the captured record. That record keeps its status, lists the code for information, and is still returned as `observed`. Likewise, only the statement sources named in the deployment, such as a gateway, can make `statement-differs` hold; any other statement is noted (`P_STATEMENT_NOTED`). In the checks, store/0's own intake accepted a person's `update` in a record lane, which then replaced the captured record as the lane's head in store/0's own terms. The assert intake, planned for late M4 (early M6 at the latest), refuses such an object ([section 13](#13-proposed-codes)), and verification flags it; making store/0 itself refuse it would need a store/0 version change, which is not proposed now.

## 11. Advisory reports [proposed]

- **Awaiting approval:** objects that have awaited approval or stayed contested for longer than a waiting time the deployment publishes as data, each with the steps, roles and open positions still to be dealt with: its `next` without the `from` and `not` lists. It is a list of objects, not of people. It is never grouped, sorted or counted by party, and it is shared only with parties entitled to see approval history. It decides nothing; who follows up is decided by people, outside this layer. Built at M4, with the approval-status view.
- **Approval spread:** for a period on the store's clock and for each rule, how many distinct listed approvers filled its steps. It is an aggregate that names no one: it shows whether approval rests with too few people without describing any one person's work. Counts below N are shown only as "fewer than N". Advisory only; it gates nothing, and it means little before keys are bound, so it is built after M5.

N is a deployment-wide minimum, published as versioned data, that analytics rule sets may raise but not lower, and the approval-spread report uses the same N. **[gated]** The deployment and its data owners set N with the M5 legal review, before any real counts are released. Until then, synthetic values only.

## 12. Where this lands

| Milestone | Work |
|---|---|
| Now (documents only) | This note; the edge profile ([cer-edge.md](cer-edge.md)); turn-reader decisions 8, 12 and 13 |
| Edge track step EG1 ([roadmap](roadmap.md#edge-track)), alongside M2 | Shapes and vectors for the edge record types and for `approval/0`: approver list (with `for` on entries and a reason code on versions), rules (with the role-to-list member and the default rule set of [5.2](#52-approval-rules), including the explicit rule for connection records), position, resolution, grant (with its request scope, `act` entries with `approve`, and `log`), the `action`, `gate` and `tool` members of a basis's `approval/0`, the outcome record (`tool/action-outcome@0`, with its `gate` member), the gate rule set (`approval/gate@0`), the halt (`approval/halt@0`, whose scope may name a tool and a kind together), a destination system's allow-list (`approval/destination@0`), and a tool's evaluation run and review period (`tool/evaluation@0`, `tool/review-period@0`) |
| M3 | Reconciliation reports feed the `reconcile-difference` condition |
| M4 | The approval-status view with `next`, read labels, the `read-basis/0` checks, and tokens that carry actor kind; a delegated token reads within both its grant and its grantor's own reach, is checked against its grant on every request and, in a notes system, reaches only its grant's own notes subject. Rust implementation, an independent JavaScript reference and vectors ([D7](decisions.md#d7-the-vectors-are-the-contract)). The awaiting-approval report ([section 11](#11-advisory-reports-proposed)). The action gate as a pure function, with halts, the automatic halt and the review sample, and the service's answer to a delegated token asking for the gate's result ([8.1](#81-standing-approval-and-the-action-gate)) |
| Late M4 (early M6 at the latest) | The assert intake: one batch per request, with the pure pre-append checks (id form, authority, lanes, grants, including the outcome exception, the scope rules and the writers of governance objects and notes of [section 8](#8-hooks-for-tools-proposed), and the recorded gate result and halts of [8.1](#81-standing-approval-and-the-action-gate)); it refuses naming every failed code ([section 13](#13-proposed-codes)) |
| M5 | Key binding for people, organisations, services, gateways and agents (an agent's binding names its sponsor; an organisation's approvals are signed by persons listed as acting for it, so approvals need person keys only, [question 9](#15-open-questions)); revocation judged on the store's clock; approver lists bound to keys; the directory; erasure |
| After M5 | The approval-spread report ([section 11](#11-advisory-reports-proposed)) |
| M6 | M6's approval rules written as `approval/rules@0`; continuity notes and their recall, on the assert intake, after M5's erasure ([section 9](#9-continuity-for-tools-proposed)); requests filed by tools only when a person starts them ([section 8](#8-hooks-for-tools-proposed)) |

## 13. Proposed codes

All are profile findings (`P_`), reported by verification and the views. The assert intake refuses an object on the ones marked *intake*, naming every failed code ([question 7](#15-open-questions)): a malformed identity (`P_ACTOR_ID_FORM`), and a write that fails an applicable authority check (`P_AUTHOR_NOT_ACTOR`, `P_SPONSOR_NOT_ACCOUNTABLE`, `P_RECORD_LANE_WRITER`, `P_GRANT_*`, and, from 29 November 2026, `P_GOVERNANCE_ACTOR`, `P_NOTES_WRITER`, `P_GATE_MISMATCH` and `P_GATE_HALTED`). A write that fails an integrity check, such as a signature, hash or link that does not verify, is refused too, with the same `E_` code that store/0's own intake already gives (store/0's intake is **[built]**; the assert intake is planned). Content-quality and semantic doubts, such as a value outside an expected range, an inconsistency between records, a missing optional field or a doubtful reading, are recorded as findings, never refused. Verification repeats every check either way. An outcome record's grant checks use its basis assert's position, not its own (decided 29 November 2026, [section 8](#8-hooks-for-tools-proposed)).

| Code | Meaning |
|---|---|
| `P_ACTOR_ID_FORM` *(intake)* | An actor id or signer breaks the id form or does not match `actor.kind` |
| `P_AUTHOR_NOT_ACTOR` *(intake)* | An `author` line is signed under a name other than `actor.id` |
| `P_SPONSOR_NOT_ACCOUNTABLE` *(intake)* | `on_behalf_of` is not a person or organisation |
| `P_RECORD_LANE_WRITER` *(intake)* | A record-lane object by an actor other than capture |
| `P_GRANT_*` *(intake)* | See [section 8](#8-hooks-for-tools-proposed). `P_GRANT_MISSING`, `P_GRANT_SUPERSEDED`, `P_GRANT_PARTIES`, `P_GRANT_EXPIRED` and `P_GRANT_SCOPE` were widened on 29 November 2026: something cited as a grant that is not one, a forked grant lane, a grant not recorded by its grantor or that changes its lane's parties, a grant past the deployment's maximum period, a governance object under a grant, a kind of action the grant does not name or a target outside its `act` entry or its read scope, a grant used in another log, another grant's notes subject, and a reference outside the grant's read scope |
| `P_GRANT_OUTCOME` *(intake)* | See [section 8](#8-hooks-for-tools-proposed): an outcome record that breaks the outcome rules, or a new basis for an action whose earlier basis still has an `unknown` outcome |
| `P_GOVERNANCE_ACTOR` *(intake)* | An object of a governance schema, other than a resolution or an M5 key binding or redaction record, not recorded by a person with no `on_behalf_of`, or a version of an approver list or rule set not recorded by an administrator named in the version it replaces (for a first version, in deployment configuration), or a halt or lift not recorded by an administrator or a person listed in the gate rule set's operator role ([section 8](#8-hooks-for-tools-proposed), [8.1](#81-standing-approval-and-the-action-gate)) |
| `P_NOTES_WRITER` *(intake)* | A note recorded without a grant in a notes subject by someone other than its owning grant's grantor or, in a person's own notes subject, that person. A delegated note fails `P_GRANT_SCOPE` instead, unless it is by the owning grant's grantee under that grant ([section 8](#8-hooks-for-tools-proposed)) |
| `P_SCOPE_ENTRY_IGNORED` | Informational: a grant's write list names a governance schema, or its `sign` list names `approve`; that entry never applies, and the rest of the grant does ([section 8](#8-hooks-for-tools-proposed)) |
| `P_APPROVER_NOT_ACCOUNTABLE` | An `approve` signed as an agent, a service or an organisation's own `org:` id; not counted |
| `P_SELF_APPROVAL` | An `approve` by the object's own actor or author; not counted, unless the step or the policy-change rule ([5.3](#53-changing-a-list-or-a-rule-set)) says so |
| `P_KEY_SHARED` | A key used under more than one signer name in the log up to the watermark; its lines are not counted |
| `P_APPROVER_NOT_LISTED` | The signer is not listed for any needed role at the line's position |
| `P_APPROVAL_PREDATES_STEP` | An approval recorded before the fact that added the step it would fill; not counted toward that step |
| `P_APPROVAL_PREDATES_OBJECT` | Informational: an `approve` whose `at` is earlier than the object's own `at`. Both times are signers' claims, so the approval still counts ([turn-reader](turn-reader.md#signing)) |
| `P_DUPLICATE_SIGNER` | Informational: a signer already counted |
| `P_APPROVAL_NOT_NEEDED` | Informational: a listed approval that no current step needs |
| `P_POLICY_AMBIGUOUS` | An approver list or rule set has more than one current version. Informational when the competing version landed after the object |
| `P_POLICY_UNAPPROVED` | A list or rule set lacks its administrators' approvals |
| `P_RULE_MISSING` | No rule applies to the object |
| `P_COMPARED_NOT_APPROVED` | Informational: the rule for the object's kind says it is compared, not approved; the status is `unknown` and `next` is empty |
| `P_RULES_CHANGED` | Informational: a later rule set would give a different answer |
| `P_POSITION_NOTED` | Informational: a position by a party not listed for it |
| `P_CHECK_NOTED` | Informational: a check whose actor, or for a tool its `on_behalf_of`, is not listed in a role named in `checks_from`, or (from 29 November 2026) that is not on the subject of the object it names; it adds no step |
| `P_STATEMENT_NOTED` | Informational: a statement of a kind the rule compares, by an actor the deployment does not name as a source of that kind; it adds no step |
| `P_RESOLUTION_INCOMPLETE` | A resolution omits an open position from a listed party at its basis |
| `P_POSITION_AFTER_RESOLUTION` | Informational: a position recorded after a resolution's basis |
| `P_RESOLVER_NOT_HUMAN` | A resolution by an agent or service; it settles nothing (as in M3) |
| `P_BASIS_RELIES_ON_CLAIM` | Informational: a basis relies on `tool-stated` items or notes that their `on_behalf_of` has not approved |
| `P_OUTCOME_MISSING` | A basis for a tool's own action that has no outcome record, or whose current outcome is `unknown`, after a waiting time the deployment publishes, counted from the basis's own position for a basis on standing approval whose gate passed, or from the position of its `on_behalf_of`'s `approve` that counts for any other basis whose gate failed on nothing but source, if at all ([turn-reader](turn-reader.md#acting-on-a-basis)); any other basis is never counted. It also fails the action gate's trail condition for that tool and kind ([8.1](#81-standing-approval-and-the-action-gate)) |
| `P_OUTCOME_UNAUTHORISED` | An outcome other than `not-started` that names no re-read position, or whose action was not authorised at that position ([8.1](#81-standing-approval-and-the-action-gate)). Reported, never refused; the view lists `gate-failed` with it on the basis, the review sample adds it, and it halts the tool's standing actions of the kind |
| `P_GATE_SOURCE` | The action gate's source condition failed ([8.1](#81-standing-approval-and-the-action-gate)). Its own checks: `P_GATE_INCOMPLETE` (a read incomplete or truncated, a scope left out as `rejected`, a lane the kind relies on not read or left out, a target the log holds not a head named in the basis, or, for a kind not marked as acting on records that capture does not observe, a target named by keyed reference or not held), `P_GATE_NOT_OBSERVED` (a head in a lane the kind relies on not labelled `observed`, or a head read labelled `tool-stated` or `note`), `P_GATE_UNDER_REVIEW` (a target the log holds, or a head read, `contested`, or not `approved` while it lists an escalation; or a target the log holds, or a head relied on, `unknown` other than with `P_COMPARED_NOT_APPROVED`), `P_GATE_EVALUATION` (the latest approved evaluation run for the basis's agent id and tool hash, on the evaluation set the rule set names, is missing, older than its published age, or has a gating case off its expected result) and `P_GATE_REVIEW` (the tool's last review period for the kind that ended at least the grace time before the position evaluated is missing, not closed there, reviewed fewer than the minimum, has more results not accepted than the limit, or ended more than one period length plus the grace time before the position evaluated); reused: `P_BASIS_HEADS_MISMATCH` and `P_BASIS_STALE`. A basis with `P_BASIS_RELIES_ON_CLAIM` fails `P_GATE_NOT_OBSERVED`, and that code is not part of the gate's result. Reviewable when it is the only condition failed: the `on_behalf_of` may approve that one basis |
| `P_GATE_TRAIL` | The action gate's trail condition failed. Its own checks: `P_GATE_NOT_STANDING` (a basis on standing approval whose kind is not a standing kind at the position evaluated) and `P_GATE_BASIS` (at the re-read, the basis was not accepted, no checkpoint covers it or the `approve` that authorises it, it is no longer a head of its own lane, its `on_behalf_of` has recorded a `disagree` position on it, or it already has an outcome); reused: `P_GRANT_MISSING`, `P_GRANT_SUPERSEDED`, `P_GRANT_UNAPPROVED`, `P_GRANT_PARTIES`, `P_GRANT_EXPIRED`, `P_GRANT_SCOPE` for a grant from another log, `P_BASIS_CHECKPOINT_UNKNOWN`, `P_GRANT_OUTCOME` and `P_OUTCOME_MISSING`. A hard stop |
| `P_GATE_DESTINATION` | The action gate's destination condition failed. Its own checks: `P_GATE_NOT_ALLOWED` (no single current, approved allow-list for the destination system names the kind for the record type, or the grantor is not listed in the role it names for granting the kind), `P_GATE_LIMIT` (over a published limit), `P_GATE_PERSONAL` (personal information, or a kind the rule set does not cover, to a destination not approved for it) and `P_GATE_HALTED` (a halt in force, recorded or automatic); reused: `P_GRANT_SCOPE` for the kind or a target. A hard stop |
| `P_GATE_HALTED` *(intake)* | A new basis that a halt in force covers: a recorded halt, or the automatic halt for the tool and kind where the basis is on standing approval; it is also a check of the destination condition ([8.1](#81-standing-approval-and-the-action-gate)) |
| `P_GATE_MISMATCH` *(intake)* | A basis for a tool's own action carries no gate result, or one that differs from the recompute at the position it names (its rule set id included), or names a position before its watermark or not before its own. On an outcome, a recorded re-read result that differs from the recompute; reported, never refused, so the outcome lands |

`P_BASIS_CITED_NOT_READ`, a `read-basis/0` code, was widened on 29 November 2026 to a check that names an object outside its own basis, or that has no basis ([turn-reader: the basis profile](turn-reader.md#the-basis-profile)); it is recorded, not refused.

## 14. Limits and risks

- **Before M5, names are free text.** Anyone with any key can sign under a listed name. `P_KEY_SHARED` catches one key used under two names, not a new key used under someone else's. Every status says `accountability: not-established-before-key-binding`, and public text must say the same.
- **The trust anchor before M5 is configuration.** Whoever controls the deployment configuration that names the first administrators controls the policy until keys are bound and checkpoints are published outside the store.
- **The single writer can delay or leave out a position or a check.** The view is only as complete as the log. Authors should keep their append receipts, and M5's replicas and published checkpoints make omission detectable.
- **store/0 does not count heads in assert lanes.** A competing list or rule version is visible only to the profile check, which fails closed.
- **A write to a record lane by anyone but capture blocks capture's compare-and-set.** Until the assert intake exists, such an object also makes capture's next `if_heads` append for that subject fail with `S_STALE_HEADS` (checked on a copy of the example store). That brings the write to light, but the deployment has to handle it, and capture must not list that object in `prev`.
- **Grant windows and list periods use the store's clock,** which is the store's own claim until M5 adds independent time.
- **A revocation can land mid-action.** A tool's re-read just before acting narrows the gap; it cannot close it. An action already started completes or stops as its kind allows, and its outcome record shows what happened ([turn-reader: acting on a basis](turn-reader.md#acting-on-a-basis)).
- **No person looks at each standing action before it is taken.** A gate rule set drawn too wide lets through tool actions a person would have stopped. Its limits, halts and automatic halts bound them, and the review sample finds them afterwards; the gate shows only whether an action was inside what a person approved in advance, not whether it was wise, and it never covers a decision about a person ([8.1](#81-standing-approval-and-the-action-gate)).
- **The gate sees what a tool declares.** A basis's kind, targets and tool hash are the tool's own statements. What it actually did is confirmed by the destination's receipt and capture's read-back, and what actually ran by the review sample; credentials at the destination limited to the operations its allow-list names narrow the rest. A tool that does not record a failed basis leaves no prompt and no count, so the evaluation set includes cases in which a failed basis must be recorded.
- **A refusal leaves nothing in the log.** A refused object is stored nowhere, so a tool whose grant is mis-set, or has run out on the store's clock, cannot record and so cannot act, and the log holds no trace of the attempt. It can still record the outcome of an action whose basis it recorded while the grant was in force ([section 8](#8-hooks-for-tools-proposed)). The refusal names every failed code to the tool. That is the price of refusing failed identity and authority checks; doubts about content are recorded instead.
- **A status can be misread as a conclusion about someone.** Public text must say that statuses are review statuses with no effect outside this layer, and that a difference between records is a prompt for review, not a conclusion.
- **A resolution can be misread as an instruction.** Its disposition says where the reviewer thinks the difference should be looked at; any change is made by whoever is responsible for the record or the device, outside this layer.
- **`next` can be misread as an assignment.** It is derived, it routes, and it gates nothing. Who actually reviews is decided by people, outside this layer.
- **Escalation creates work.** Broad rules, or a tool that flags often, could flood reviewers. The rules name which check kinds and results count, and the reports make the load visible, but nothing here prevents it.
- **Pseudonyms still link one person's approvals,** which audit needs and which is personal information about staff. Anyone holding a log or an export can list every approval under one pseudonym. So logs and exports that hold approval lines are shared only with parties entitled to see that history, under M4's closed-by-default read scopes and subject to M5's legal review, whose scope includes pseudonymous approval history and how erasure fits records disposal rules **[gated]**. No status view is public by default. One offered under a status-only scope leaves out signers, position authors and the `from` and `not` lists. Reports list objects or give aggregates; none describes an individual.
- **Keyed links depend on their key.** If a link-domain key leaks, serial numbers and installer references can be guessed, and an approver list's `record_refs` would then tie an installer's pseudonym to the installer. Even without a leak, whoever holds the key and the system of record can link an installer's pseudonym through `record_refs`, which is why lists that carry them are not public.
- **Scope.** Two profiles (`approval/0`, an edge profile), the read-basis profile and the views each need vectors and a JavaScript reference. Build the shapes first (EG1), the views at M4, and notes last (M6).
- **The prototype is a design aid.** It is not a specification and not conformance code.

## 15. Open questions

1. Who publishes which approver list, and who are the first administrators? Is a deployment-configured anchor acceptable until M5?
   - **Decided (28 November 2026):** a new version of a list or rule set needs `approve` lines from `changes_need` distinct administrators named in the version it replaces: at least 2, and a deployment may set more ([5.3](#53-changing-a-list-or-a-rule-set)). Until M5, the first version is anchored by deployment configuration, every status says so, and M5's security review revisits the anchor. The rule set names which list supplies each role ([5.1](#51-the-approver-list)).
   - **Gated:** the deployment's publishing bodies decide who publishes each list and who its first administrators are, before any real deployment (M5). Until then, the examples and vectors use the synthetic `org:publisher-test-01` and two test administrators, and the repository names no body.
2. The default rule for commissioning records: the installer's approval only, with a reviewer added when a recorded condition holds (as in the examples), or always a reviewer? Which conditions apply (including `follow-up-pending`), which check kinds, results and roles (`checks_from`) count, and which reconciliation classes?
   - **Decided (28 November 2026):** the installer's approval only, with a reviewer added when a named recorded condition holds. The default names the example's five conditions plus `follow-up-pending`, and leaves `basis-stale` and `record-differs` to deployments. `check-flagged` counts `edge-demo/form-check` with results `fields-missing` and `unable-to-check`, from the reviewer role or tools under a reviewer's grant; analytics flags count only where a deployment names a detector, and the default names none. The reconciliation classes are the example's five. Conditions about the device itself are analytics detectors with published rules, never scores. Connection records get an explicit rule: compared, not approved. Each deployment publishes its own rules ([5.2](#52-approval-rules), [7.1](#71-recorded-facts-that-add-a-review-step)).
3. Judge objects under the rule set in force when they were recorded, or under the current one?
   - **Decided (28 November 2026):** under the rule set in force at the object's own log position, with list membership judged at each approval line's own position. A later version changes no past status; the view reports `P_RULES_CHANGED` for information ([5.3](#53-changing-a-list-or-a-rule-set)).
4. Confirm that agents and services never fill an approval step or settle a disagreement, and that a tool's output counts as approved only through its `on_behalf_of`. This would be a rule of the profile, not of the core.
   - **Decided (28 November 2026):** confirmed, as a rule of this profile, not of the core ([section 8](#8-hooks-for-tools-proposed)). A grant's `sign` list never includes `approve`, and a tool signs `author` and `witness` only.
   - **Decided (29 November 2026):** an agent cannot make itself legitimate ([section 2](#2-principles), principle 14). Grants, approver lists, rule sets, resolutions and the other governance objects are never written under a grant, and are recorded by people; a grant is recorded by its grantor, in a lane of its own; the object a check names, what its basis reads and its `prev` stay within its grant's read scope; a tool's unaccepted output supersedes nothing another actor recorded or a person approved; and a tool's action follows the steps of [turn-reader: acting on a basis](turn-reader.md#acting-on-a-basis) ([section 8](#8-hooks-for-tools-proposed)).
5. Should an approval count toward an added review step only when recorded after the fact that added it, or whenever it was recorded? Should a tool's check on an object already approved change nothing until the person it acts for accepts it, or add the review step at once?
   - **Decided (28 November 2026):** an approval counts toward an added step only when recorded after the latest fact that added it; an earlier one stays in the log and is reported as `P_APPROVAL_PREDATES_STEP`. A tool's check on an approved object changes nothing until its `on_behalf_of` accepts it, or a listed party records a `disagree` position ([7.1](#71-recorded-facts-that-add-a-review-step), [7.2](#72-doubt-from-a-tool)).
6. Pseudonyms: random at enrolment or a keyed digest held by the directory? One per party per directory? Which body keeps the directory in a deployment? A one-sentence rule in store/0 Privacy, or the profile only?
   - **Decided (28 November 2026):** one pseudonym per party per directory. store/0's Privacy section gains one informative bullet saying that actor ids are never derived from personal information, and that ids for people and agents are pseudonyms, with no new check, code or vector; this profile enforces the rule (`P_ACTOR_ID_FORM`).
   - **Gated:** the M5 privacy and legal review decides the pseudonym form, and the deployment, with that review, names the body that keeps the directory, before M5. Until then, ids are 128 random bits assigned at enrolment, and this note names no body ([section 3](#3-parties-and-ids-proposed)).
7. Which rules should the assert intake refuse, and which should only be flagged?
   - **Decided (28 November 2026):** the intake refuses malformed identities (`P_ACTOR_ID_FORM`) and writes that fail an applicable authority check (`P_AUTHOR_NOT_ACTOR`, `P_SPONSOR_NOT_ACCOUNTABLE`, `P_RECORD_LANE_WRITER`, `P_GRANT_*`) or integrity check (a signature, hash or link that does not verify), naming every failed `P_` code; a failed integrity check gives the single `E_` code of store/0's intake. Content-quality and semantic doubts, such as a value outside an expected range, an inconsistency between records, a missing optional field or a doubtful reading, are recorded as findings, not refusals. Verification repeats every check either way ([section 13](#13-proposed-codes)).
   - **Decided (29 November 2026):** "applicable" means at the position the rules name. An outcome record is judged against the grant as it stood at its basis assert's position, so it is accepted after a revocation that lands mid-action; a malformed one is refused (`P_GRANT_OUTCOME`). This narrows nothing else. Four checks are added to the refused list: a governance object not recorded by a person, a list or rule-set version not recorded by an administrator, or a halt or lift not recorded by an administrator or a listed operator (`P_GOVERNANCE_ACTOR`); a note written into a notes subject by anyone but its owners (`P_NOTES_WRITER`); a basis for a tool's own action whose recorded action gate result is missing, does not recompute or names a position before its watermark or not before its own (`P_GATE_MISMATCH`); and a basis that a halt covers (`P_GATE_HALTED`) ([section 8](#8-hooks-for-tools-proposed), [8.1](#81-standing-approval-and-the-action-gate)).
8. Continuity notes: are they built at M6, once M5's erasure exists, or sooner? What default recall window and retention? What may a note body hold: ids, codes and hashes only, or text the tool wrote, kept by reference in the erasable blob store? May a tool file M6 requests under a grant?
   - **Decided (28 November 2026):** notes and their recall are built at M6, on the assert intake, after M5's erasure exists. M4 serves no recall endpoint and does not become a general memory service; EG1 is not blocked, because the grant already carries the notes subject and `recall_until`; by default a grant's `recall_until` is no later than its `valid_until`. A tool of any kind files an M6 request only when a person starts it, for a change that person could request themselves, with that person in `on_behalf_of` ([section 8](#8-hooks-for-tools-proposed), [section 9](#9-continuity-for-tools-proposed)).
   - **Decided (29 November 2026):** notes are governed operational continuity, not a general memory of what a tool read, said or inferred, and nothing in a note becomes a source. A grant's read over a notes system reaches only its own notes subject, and each notes subject has one owner ([section 8](#8-hooks-for-tools-proposed), [section 9](#9-continuity-for-tools-proposed)).
   - **Gated:** the M5 legal review decides what a note body may hold, before notes are built at M6; the data owner and each deployment's records authority, with that review, decide how long bodies are kept and who authorises their erasure, before notes hold real data. Until then, a body holds ids, codes and hashes only.
9. When an organisation approves (for example a network operator, if a deployment's rules ever ask one to), who signs: a key bound to the organisation's own `org:` id, or a listed person signing under their own pseudonymous id for the organisation? This decides whether an organisation's approval shows which person accepted the object, whether it counts as one of the distinct people a step needs, and how M5 binds the key. An organisation key used by an automated system must not fill a step that `P_APPROVER_NOT_ACCOUNTABLE` keeps from agents and services.
   - **Decided (28 November 2026):** by default, a listed person signs under their own pseudonymous id, on an approver-list entry that names the organisation they act for (`for`). So an organisation's approval shows which person accepted the object and counts as that one person, an `approve` signed as an `org:` id never counts, and M5 binds person keys for approvals. An `org:` `on_behalf_of` counts only under a grant approved by a person listed as acting for that organisation. EG1 needs no organisation signing, because connection records are compared, not approved ([section 4](#4-who-signs-what-proposed), [5.1](#51-the-approver-list)).
   - **Gated:** each participating organisation decides who acts for it, before M5 binds keys for it. Until then, synthetic lists only.
10. Must every action a tool takes outside this layer carry its `on_behalf_of`'s own `approve`, or may a person approve a kind of action in advance?
   - **Decided (29 November 2026):** in advance, through standing approval and the action gate ([8.1](#81-standing-approval-and-the-action-gate)). Each `act` entry is `standing` or `each`, and a kind is standing only where a published gate rule set covers it. The gate's three conditions, source, trail and destination, each pass or fail on deterministic checks with fixed codes, and the gate passes only when all three pass, so none makes up for another; no confidence score is used. A failure never acts and goes to people: a failure on source alone may be approved by the person for that one action, and a trail or destination failure is a hard stop. Per-action approval stays for `each` kinds and after a failure on source alone. Standing approval never covers a decision about a person. This replaces the approval of every action recorded earlier the same day. The gate approves nothing, so question 4's rule that tools never fill an approval step stands.

## Appendix: how the examples were checked

- **Tool.** The `evidence` command-line tool built from commit a6bbb94, copied to a scratch directory. Seeds are development keys from `evidence keygen`, made for these runs only. Keyed digests are HMAC-SHA256 under the published test key `synthetic-link-domain-test-key`, of `SN-TEST-000001` (the device serial, giving `device_serial_digest`) and `installer-app-demo/user/U-TEST-0042` (the installer reference, giving `installer_ref` and the installer's `record_refs`).
- **Objects.** Twelve objects were sealed, signed and appended to a fresh store: the approver list, the rule set, the commissioning record, two gateway statements (the second appended with `--if-heads` on the first), two positions, the grant, the form check, two continuity notes (the second a forgotten version), and the resolution, with the record's approvals. Each gives `ok` with `evidence verify --store` and its required purposes, and with `evidence store get --require`. With `--require author --require approve`, the approver list and the rule set give `{"approve":2,"author":1}`, the grant, the form check and the resolution give `{"approve":1,"author":1}`, and the commissioning record gives `{"approve":2,"author":1}` (the installer and reviewer 1). The positions, gateway statements and notes give `{"author":1}` with `--require author`. `evidence store verify` gives `ok`, no findings, forks 0.

**Doubt from a tool on an approved record,** appended only to a copy of the store. A second form check by the tool, under the same grant, with result `fields-missing`, was appended with `--if-heads` on the first check (position 40), then its `author` line (41). Reviewer 1, for whom the tool acts, then accepted the check with `approve` (42), and reviewer 2 approved the record (43). The check gives `ok` with `{"author":1}` and `--require author`, and `{"approve":1,"author":1}` with reviewer 1's line and `--require author --require approve`. `store verify` on the copy gives `ok`, no findings, forks 0.

| Position | What was added | Status | Escalations | Next |
|---|---|---|---|---|
| 41 | The flagged check and its `author` line | approved; the record was approved when the check was recorded, so the check adds no step | none | review-prompt: the check, from reviewer 1 |
| 42 | Reviewer 1's `approve` on the check | awaiting approval; reviewer 1's approval at 33 reported as `P_APPROVAL_PREDATES_STEP` | check-flagged | approve: reviewer, 1, from reviewer 1 or 2 |
| 43 | Reviewer 2's `approve` on the record | approved | check-flagged | nothing |

Between 41 and 42 the record's status did not change: the tool's output reached reviewer 1 as a prompt, and it was reviewer 1's acceptance that added the review step.

**Doubt from a tool on a record not yet approved,** in another copy, built from an export taken when the store held only the policy and the captured record (position 12). The grant and its lines (13-15), a checkpoint (16-17), and a flagged check by the tool citing that checkpoint (18) with its `author` line (19) were appended, then the installer's approval (20) and reviewer 2's (21). Nobody accepted this check. It gives `ok` with `{"author":1}` and `--require author`, and `store verify` on the copy gives `ok`, no findings, forks 0.

| Position | What was added | Status | Escalations | Next |
|---|---|---|---|---|
| 19 | The flagged check and its `author` line | awaiting approval; the review step was added at once, with no `after` | check-flagged | approve: installer, 1, from the installer the record names; approve: reviewer, 1, from reviewer 1 or 2 |
| 20 | The installer's `approve` | awaiting approval (the review step is still unmet) | check-flagged | approve: reviewer, 1, from reviewer 1 or 2 |
| 21 | Reviewer 2's `approve` on the record | approved | check-flagged | nothing |

That check itself still awaits its `on_behalf_of` approval; the doubt reached a person without it, because the record was not yet approved.

- **Negative cases,** each accepted by the core and caught by the profile prototype: the tool approving its own output (`P_APPROVER_NOT_ACCOUNTABLE`), one key signing as two people (`P_KEY_SHARED`), the same signer approving twice (in a file the core counts the same line as `approve: 2`; a store keeps one copy of an identical line but stores a re-signed one, which the view reports as `P_DUPLICATE_SIGNER`), an email-style actor id (`P_ACTOR_ID_FORM`), an agent as `on_behalf_of` (`P_SPONSOR_NOT_ACCOUNTABLE`, `P_GRANT_MISSING`, and `P_CHECK_NOTED` because no listed party stands behind it; this check's result is one the rule flags, yet it added no review step and did not make the first check contested), an `author` line under another name (`P_AUTHOR_NOT_ACTOR`; the position carrying it then counted for nothing), a competing rule set (`P_POLICY_AMBIGUOUS`: informational for objects recorded before it, and `unknown` for one recorded after it), and a person's record-lane update (`P_RECORD_LANE_WRITER`). `--require approve=2` is a usage error. The negative cases were appended only to copies of the store.
- **Ids.** Objects that do not cite a checkpoint have the same ids on every build. The form checks and the resolution cite a checkpoint, whose id depends on the store key and the time, so their ids, and those of the notes that refer to the form check, differ between builds.
- **Prototype.** A short script, not in this repository, computes the status view, recall and the labelled re-read from `evidence store log`, read-only. To tell whether an object was approved when a check was recorded, it runs the same computation at the position before the check's `author` line. Two builds of the example store from the same seeds, run through the same script, gave the same statuses, steps, `next` lists and codes at every position in the tables above, once the ids that depend on a checkpoint were matched by name. These results are illustrations until the EG1 and M4 vectors exist. The script does not yet follow three rules stated here: it works out record-lane heads over every writer ([section 10](#10-edge-records-proposed)), it treats any approved resolution as settling the positions it names ([7.4](#74-resolution-by-a-person)), and it accepts a differing statement from any actor ([7.1](#71-recorded-facts-that-add-a-review-step)). Only the negative case of a person's record-lane update is affected in the runs reported here. The examples do not exercise `record-fork`, `record-differs`, `reconcile-difference`, `basis-stale`, `follow-up-pending`, `withdraw`, a check by a person, a statement by an actor the deployment does not name, a competing approver list, two unchained resolutions, `P_SELF_APPROVAL`, `P_APPROVER_NOT_LISTED`, `P_POLICY_UNAPPROVED`, `P_RULES_CHANGED`, `P_COMPARED_NOT_APPROVED`, `P_RESOLUTION_INCOMPLETE`, `P_POSITION_AFTER_RESOLUTION`, `P_RESOLVER_NOT_HUMAN`, `P_BASIS_RELIES_ON_CLAIM`, `P_SCOPE_ENTRY_IGNORED`, `P_GOVERNANCE_ACTOR`, `P_NOTES_WRITER`, `P_OUTCOME_MISSING`, or any grant code other than `P_GRANT_MISSING`. Nor do they exercise the rules of 29 November 2026 ([section 8](#8-hooks-for-tools-proposed)): no tool acts on a basis or records an outcome, no governance object is recorded under a grant or by anyone but a person, no grant lane has a second grantor or head, nothing refers outside a grant's read scope, no tool's object lists another actor's in `prev`, and no tool reads or writes another grant's notes. The example grant predates `act` and `log`, which EG1 adds, and allows no action. Those rules change none of the results above: the approver list and the rule set are recorded by administrators, the resolution by reviewer 1, and the grant by its grantor; each form check is on the record's subject and names the record, which is a head of the record lane its basis reads in a system its grant reads; the second form check is by the same tool under the same grant as the first, whose result adds no step whether or not the first stays current; and the notes are in the grant's own notes subject.
