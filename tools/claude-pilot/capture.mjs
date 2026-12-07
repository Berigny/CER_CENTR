import { execFileSync } from "node:child_process";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const [directory, executable, commit, runURL, attempt] = process.argv.slice(2);
if (!directory || !executable || !/^[0-9a-f]{40}$/.test(commit ?? "") || !runURL || !attempt) {
    throw new Error("Usage: node capture.mjs <run-directory> <evidence-exe> <commit> <run-url> <attempt>");
}
const run = resolve(directory);
const cli = resolve(executable);
const path = name => join(run, name);
const evidence = (...args) => execFileSync(cli, args, { encoding: "utf8" }).trim();
const read = name => JSON.parse(readFileSync(path(name), "utf8"));
const digest = /^sha256:[0-9a-f]{64}$/;
const source = { commit, run_url: runURL, attempt };
const evaluation = read("evaluation.json");
const runtime = read("runtime.json");
if (evaluation.data_classification !== "synthetic" || !["fixture", "anthropic"].includes(evaluation.mode)
    || !digest.test(runtime.candidate_image ?? "") || !digest.test(runtime.evaluated_image ?? "")
    || (runtime.test_image !== null && !digest.test(runtime.test_image))) {
    throw new Error("Expected synthetic evaluation and Docker image observations");
}

const schemaPath = fileURLToPath(new URL("./capture-schema.json", import.meta.url));
const schema = { ref: "claude-evidence-pilot/stage@1", hash: evidence("file-hash", schemaPath) };
const seed = path("checkpoint.seed");
const store = path("store");
const exported = path("export");
const subjectKey = runURL + "#" + attempt;
let lineage = "incomplete";
if (runtime.candidate_image !== runtime.evaluated_image
    || (runtime.test_image && runtime.candidate_image !== runtime.test_image)) {
    lineage = "mismatch";
} else if (evaluation.status === "fail") {
    lineage = "evaluation-failed";
} else if (evaluation.status === "pass" && runtime.test_image && runtime.ready === true) {
    lineage = "match";
}

function appendStage(stage, name, body) {
    const inline = {
        stage,
        data_classification: "synthetic",
        source,
        mode: evaluation.mode,
        report_hash: evidence("file-hash", path(name)),
        report: read(name),
        ...body,
    };
    const inlinePath = path("inline.json");
    writeFileSync(inlinePath, JSON.stringify(inline));
    const unsignedPath = path("unsigned.json");
    writeFileSync(unsignedPath, JSON.stringify({
        v: "evidence/0",
        op: "assert",
        schema,
        subject: { system: "claude-evidence-pilot", type: stage, key: subjectKey },
        content: { media_type: "application/json", hash: evidence("content-hash", inlinePath), inline },
        actor: { id: "service:claude-evidence-capture", kind: "service" },
        at: new Date().toISOString(),
        prev: [],
    }));
    const sealedPath = path(stage + ".evidence.json");
    const sealed = evidence("seal", unsignedPath);
    writeFileSync(sealedPath, sealed + "\n");
    evidence("store", "append", store, sealedPath);
    return JSON.parse(sealed).id;
}

try {
    evidence("keygen", seed);
    evidence("store", "init", store, "--name", "claude-evidence-pilot", "--seed", seed);
    const evaluationObject = appendStage("evaluation", "evaluation.json", {
        evaluated_image: runtime.evaluated_image,
    });
    const runtimeObject = appendStage("runtime", "runtime.json", {
        evaluation_object: evaluationObject,
        lineage,
    });
    const checkpoint = JSON.parse(evidence("store", "checkpoint", store, "--seed", seed));
    evidence("store", "export", store, "--out", exported);
    const verification = evidence("store", "verify", exported);
    writeFileSync(path("verification.json"), verification + "\n");
    const summary = {
        ...source,
        data_classification: "synthetic",
        mode: evaluation.mode,
        model: evaluation.observed_model,
        evaluation: evaluation.status,
        lineage,
        evaluation_object: evaluationObject,
        runtime_object: runtimeObject,
        checkpoint: checkpoint.checkpoint,
    };
    writeFileSync(path("lineage.json"), JSON.stringify(summary, null, 2) + "\n");
    console.log(JSON.stringify(summary));
} finally {
    rmSync(seed, { force: true });
}
