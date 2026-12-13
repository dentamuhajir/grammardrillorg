import { ProviderError } from "./tutor.js";

const url = "https://api.groq.com/openai/v1/chat/completions";
export const GROQ_FAST_MODEL = "openai/gpt-oss-20b";
export const GROQ_STRONG_MODEL = "openai/gpt-oss-120b";

function strictSchema(field) {
  const schema = { ...field, type: field.type.toLowerCase() };
  if (field.properties) {
    schema.properties = Object.fromEntries(Object.entries(field.properties).map(([key, value]) => [key, strictSchema(value)]));
    schema.additionalProperties = false;
  }
  if (field.items) schema.items = strictSchema(field.items);
  return schema;
}

async function generate(exercise, apiKey, signal) {
  const upstream = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    signal,
    body: JSON.stringify({
      model: exercise.groqModel ?? GROQ_FAST_MODEL,
      messages: [
        { role: "system", content: exercise.instructions },
        { role: "user", content: JSON.stringify(exercise.context) },
      ],
      max_completion_tokens: exercise.maxOutputTokens ?? 1024,
      reasoning_effort: exercise.reasoningEffort ?? "low",
      response_format: { type: "json_schema", json_schema: { name: "roleplay_turn", strict: true,
        schema: strictSchema(exercise.schema) } },
    }),
  }).catch(err => {
    if (signal.aborted) throw err;
    const code = err.cause?.code;
    let message = "Server aplikasi gagal terhubung ke Groq. Coba lagi sebentar.";
    if (["ENOTFOUND", "EAI_AGAIN"].includes(code)) message = "Server aplikasi gagal menemukan alamat api.groq.com. Periksa DNS pada server.";
    if (["UNABLE_TO_VERIFY_LEAF_SIGNATURE", "SELF_SIGNED_CERT_IN_CHAIN", "UNABLE_TO_GET_ISSUER_CERT_LOCALLY"].includes(code)) {
      message = "Server aplikasi gagal memverifikasi sertifikat HTTPS Groq. Periksa konfigurasi sertifikat Node.js pada server.";
    }
    throw new ProviderError("connection_failed", undefined, message);
  });
  if (!upstream.ok) {
    const status = upstream.status;
    if (status === 429) {
      const retry = Number(upstream.headers.get("retry-after"));
      const seconds = Number.isFinite(retry) && retry > 0 ? Math.ceil(retry) : 0;
      throw new ProviderError("quota", status, "Batas penggunaan Groq tercapai.", seconds);
    }
    const body = await upstream.json().catch(() => null);
    if (body?.error?.code === "content_policy_violation") {
      throw new ProviderError("content_blocked", status, "Tutor tidak dapat memproses jawaban ini.");
    }
    throw new ProviderError("request_rejected", status, "Groq tidak dapat memproses permintaan tutor.");
  }
  const incomplete = () => new ProviderError("incomplete_response", upstream.status, "Jawaban Groq belum lengkap. Coba lagi.");
  const result = await upstream.json().catch(() => { throw incomplete(); });
  const choice = result?.choices?.[0];
  if (choice?.message?.refusal || choice?.finish_reason === "content_filter") {
    throw new ProviderError("content_blocked", upstream.status, "Tutor tidak dapat memproses jawaban ini.");
  }
  if (choice?.finish_reason !== "stop" || typeof choice.message?.content !== "string") throw incomplete();
  try {
    return JSON.parse(choice.message.content);
  } catch {
    throw incomplete();
  }
}

export function groqProvider(key) {
  return { name: "Groq", key, timeoutMs: 8_000, generate };
}
