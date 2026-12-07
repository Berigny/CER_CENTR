import { createHash } from "node:crypto";
import { createServer } from "node:http";

const fields = ["contact_ref", "consent_ref", "site_ref"];
const applications = [
    { case_id: "SYN-001", contact_ref: "C-01", consent_ref: "Y-01", site_ref: "S-01" },
    { case_id: "SYN-002", contact_ref: "C-02", site_ref: "S-02" },
    { case_id: "SYN-003", consent_ref: "", site_ref: "S-03" },
];
const prompt = [
    "For each invented application, list the required fields whose value is absent or empty.",
    "Return a JSON object with a cases array containing one result per application.",
    "Required fields: " + fields.join(", "),
    "Applications: " + JSON.stringify(applications),
].join("\n");
const outputSchema = {
    type: "object",
    properties: {
        cases: {
            type: "array",
            items: {
                type: "object",
                properties: {
                    case_id: { type: "string", enum: applications.map(application => application.case_id) },
                    missing_fields: { type: "array", items: { type: "string", enum: fields } },
                },
                required: ["case_id", "missing_fields"],
                additionalProperties: false,
            },
        },
    },
    required: ["cases"],
    additionalProperties: false,
};

const mode = process.env.PILOT_MODE ?? "fixture";
const model = process.env.CLAUDE_MODEL ?? "claude-sonnet-4-6";

async function complete() {
    if (mode === "fixture") {
        return {
            model: "fixture",
            text: JSON.stringify({ cases: [
                { case_id: "SYN-001", missing_fields: [] },
                { case_id: "SYN-002", missing_fields: ["consent_ref"] },
                { case_id: "SYN-003", missing_fields: ["contact_ref", "consent_ref"] },
            ] }),
        };
    }
    if (mode !== "anthropic") throw new Error("invalid_mode");
    const key = process.env.ANTHROPIC_API_KEY;
    if (!key) throw new Error("credential_unavailable");

    const result = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
            "content-type": "application/json",
            "anthropic-version": "2023-06-01",
            "x-api-key": key,
        },
        body: JSON.stringify({
            model,
            max_tokens: 512,
            messages: [{ role: "user", content: prompt }],
            output_config: { format: { type: "json_schema", schema: outputSchema } },
        }),
        signal: AbortSignal.timeout(45000),
        redirect: "error",
    }).catch(() => { throw new Error("provider_connection_failed"); });
    if (!result.ok) throw new Error("provider_http_" + result.status);
    const body = await result.json().catch(() => { throw new Error("provider_response_invalid"); });
    return {
        model: typeof body?.model === "string" && /^claude-[a-z0-9.-]+$/.test(body.model) ? body.model : null,
        text: Array.isArray(body?.content)
            ? body.content.filter(item => item?.type === "text").map(item => item.text).join("")
            : "",
    };
}

function score(text) {
    const entries = JSON.parse(text)?.cases;
    if (!Array.isArray(entries) || entries.length !== applications.length) throw new Error();
    const results = new Map();
    for (const entry of entries) {
        const missing = entry?.missing_fields;
        if (!applications.some(application => application.case_id === entry?.case_id)
            || results.has(entry.case_id) || !Array.isArray(missing)
            || new Set(missing).size !== missing.length || !missing.every(field => fields.includes(field))) {
            throw new Error();
        }
        results.set(entry.case_id, [...missing].sort());
    }
    return applications.map(application => {
        const expected = fields.filter(field => !application[field]).sort();
        const observed = results.get(application.case_id);
        return {
            case_id: application.case_id,
            expected,
            observed,
            passed: JSON.stringify(expected) === JSON.stringify(observed),
        };
    });
}

async function evaluate() {
    const report = {
        data_classification: "synthetic",
        mode,
        requested_model: mode === "anthropic" ? model : "fixture",
        observed_model: null,
        prompt_hash: "sha256:" + createHash("sha256").update(prompt).digest("hex"),
        evaluated_at: new Date().toISOString(),
        status: "incomplete",
        finding: null,
        cases: [],
    };
    try {
        const answer = await complete();
        report.observed_model = answer.model;
        if (!answer.model) throw new Error("provider_model_unavailable");
        try {
            report.cases = score(answer.text);
        } catch {
            throw new Error("invalid_output_shape");
        }
        report.status = report.cases.every(test => test.passed) ? "pass" : "fail";
    } catch (error) {
        // Only emit the adapter's safe reason codes. Provider output is never logged.
        report.finding = /^(invalid_mode|credential_unavailable|provider_(connection_failed|http_[0-9]{3}|response_invalid|model_unavailable)|invalid_output_shape)$/
            .test(error.message) ? error.message : "evaluation_error";
    }
    return report;
}

if (process.argv[2] === "serve") {
    createServer(async (request, response) => {
        response.setHeader("content-type", "application/json");
        if (request.method === "GET" && request.url === "/health") {
            response.end(JSON.stringify({ status: "ready", mode }));
        } else if (request.method === "POST" && request.url === "/evaluate") {
            response.end(JSON.stringify(await evaluate()));
        } else {
            response.writeHead(404).end("{}");
        }
    }).listen(8080, "0.0.0.0");
} else {
    console.log(JSON.stringify(await evaluate()));
}
