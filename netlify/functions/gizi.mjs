// Piring Pintar AI endpoint (Netlify Function).
// The API key lives only in Netlify's environment variables (ANTHROPIC_API_KEY),
// never in the page. POST /api/gizi with:
//   { mode: "food",   text?: string, image?: base64 JPEG }  -> { items: [...], tip }
//   { mode: "advice", context: string }                     -> { text }
// GET /api/gizi -> { ai: boolean } so the app knows whether to show AI features.
import Anthropic from "@anthropic-ai/sdk";

export const config = { path: "/api/gizi" };

const MODEL = process.env.MODEL || "claude-opus-5-5";
const MAX_IMAGE_B64 = 2_000_000; // ~1.5 MB JPEG; the app shrinks photos to 1024 px first
const MAX_TEXT = 600;
const MAX_CONTEXT = 4000;

// Best-effort per-instance rate limit (functions are stateless, so this only slows
// bursts). Set a monthly spend limit in the Anthropic Console as the real cap.
const hits = new Map();
function limited(ip) {
  const now = Date.now(), win = 60_000, max = 10;
  const list = (hits.get(ip) || []).filter(t => now - t < win);
  list.push(now);
  hits.set(ip, list);
  return list.length > max;
}

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

const ITEM = {
  type: "object",
  properties: {
    name: { type: "string" },
    portion: { type: "string" },
    kcal: { type: "number" },
    p: { type: "number" },
    c: { type: "number" },
    f: { type: "number" },
    fiber: { type: "number" },
    sugar: { type: "number" },
    chol: { type: "number" },
  },
  required: ["name", "portion", "kcal", "p", "c", "f", "fiber", "sugar", "chol"],
  additionalProperties: false,
};
const FOOD_SCHEMA = {
  type: "object",
  properties: { items: { type: "array", items: ITEM }, tip: { type: "string" } },
  required: ["items", "tip"],
  additionalProperties: false,
};

const FOOD_PROMPT = `Kamu ahli gizi. Perkirakan kandungan gizi makanan dan minuman yang dijelaskan pengguna dan/atau terlihat di foto.
Pecah menjadi item terpisah. Gunakan porsi khas Indonesia bila porsi tidak disebut, dan tulis porsinya (mis. "1 piring (250 g)").
Satuan: kcal = kilokalori; p = protein g; c = karbohidrat g; f = lemak g; fiber = serat g; sugar = total gula g; chol = kolesterol mg (0 untuk makanan nabati murni).
Nama item dalam Bahasa Indonesia, singkat. "tip" = satu kalimat saran singkat dan ramah dalam Bahasa Indonesia.
Jika tidak ada makanan atau minuman, kembalikan items kosong dan jelaskan singkat di "tip".`;

const ADVICE_PROMPT = `Kamu ahli gizi yang ramah. Beri 3–4 saran singkat dan praktis dalam Bahasa Indonesia sehari-hari berdasarkan data pengguna.
Sarankan makanan lokal Indonesia yang mudah didapat. Jangan memberi diagnosis medis.
Tulis sebagai daftar bernomor tanpa markdown tebal, maksimal 120 kata. Jika gula atau kolesterol mendekati/melewati batas, dahulukan saran untuk itu.`;

const client = new Anthropic(); // reads ANTHROPIC_API_KEY

async function ask(content, format) {
  const res = await client.beta.messages.create({
    model: MODEL,
    max_tokens: 4000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: format ? { effort: "low", format } : { effort: "low" },
    messages: [{ role: "user", content }],
  });
  if (res.stop_reason === "refusal") {
    const e = new Error("refusal");
    e.code = "refusal";
    throw e;
  }
  return res.content.filter(b => b.type === "text").map(b => b.text).join("");
}

export default async (req, context) => {
  if (req.method === "GET") return json({ ai: !!process.env.ANTHROPIC_API_KEY, model: MODEL });
  if (req.method !== "POST") return json({ error: "Metode tidak didukung." }, 405);
  if (!process.env.ANTHROPIC_API_KEY) return json({ error: "AI belum diaktifkan di server." }, 503);

  // Only accept calls from this site.
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== new URL(req.url).host) return json({ error: "Asal permintaan tidak diizinkan." }, 403);

  const ip = context?.ip || req.headers.get("x-nf-client-connection-ip") || "anon";
  if (limited(ip)) return json({ error: "Terlalu banyak permintaan. Tunggu sebentar." }, 429);

  let body;
  try { body = await req.json(); } catch { return json({ error: "Data tidak valid." }, 400); }

  try {
    if (body.mode === "food") {
      const text = String(body.text || "").slice(0, MAX_TEXT).trim();
      const image = typeof body.image === "string" ? body.image.replace(/^data:image\/\w+;base64,/, "") : "";
      if (!text && !image) return json({ error: "Tulis makanan atau kirim foto." }, 400);
      if (image.length > MAX_IMAGE_B64) return json({ error: "Foto terlalu besar." }, 413);
      if (image && !/^[A-Za-z0-9+/=]+$/.test(image)) return json({ error: "Foto tidak valid." }, 400);

      const content = [];
      if (image) content.push({ type: "image", source: { type: "base64", media_type: "image/jpeg", data: image } });
      content.push({ type: "text", text: FOOD_PROMPT + "\n\nMakanan: " + (text || "(lihat foto)") });

      const out = JSON.parse(await ask(content, { type: "json_schema", schema: FOOD_SCHEMA }));
      return json(out);
    }
    if (body.mode === "advice") {
      const ctx = String(body.context || "").slice(0, MAX_CONTEXT);
      if (!ctx) return json({ error: "Data kosong." }, 400);
      const text = await ask([{ type: "text", text: ADVICE_PROMPT + "\n\nData:\n" + ctx }]);
      return json({ text });
    }
    return json({ error: "Mode tidak dikenal." }, 400);
  } catch (err) {
    if (err?.code === "refusal") return json({ error: "AI tidak dapat memproses permintaan ini." }, 422);
    if (err instanceof Anthropic.RateLimitError) return json({ error: "Layanan AI sedang sibuk. Coba lagi sebentar." }, 429);
    if (err instanceof Anthropic.AuthenticationError) return json({ error: "Kunci API tidak valid. Periksa pengaturan Netlify." }, 500);
    if (err instanceof Anthropic.APIStatusError) {
      console.error("Anthropic API error", err.status, err.message);
      return json({ error: "Layanan AI mengalami gangguan. Coba lagi." }, 502);
    }
    if (err instanceof Anthropic.APIConnectionError) return json({ error: "Tidak bisa menghubungi layanan AI." }, 502);
    console.error(err);
    return json({ error: "Analisis gagal. Coba lagi." }, 500);
  }
};
