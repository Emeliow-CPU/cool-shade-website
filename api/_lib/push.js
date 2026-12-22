// Storage and helpers for phone alerts (web push).
// Subscriptions live in one Redis hash, reached over HTTPS (Upstash, from Vercel's Marketplace).
const crypto = require("crypto");
const KEY = "cs:push:subs";
const TOPICS = ["menu", "cutoff", "truck", "specials"];
const MAX_SUBS = 20000;

const url = () => process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = () => process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const configured = () => !!(url() && token() && process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY);

async function redis(...cmd) {
  const r = await fetch(url(), { method: "POST", headers: { Authorization: `Bearer ${token()}`, "Content-Type": "application/json" }, body: JSON.stringify(cmd) });
  const j = await r.json();
  if (!r.ok || j.error) throw new Error("Redis: " + (j.error || r.status));
  return j.result;
}

const id = endpoint => crypto.createHash("sha256").update(endpoint).digest("hex");

// We POST to whatever address a phone gives us, so accept only the real browser push services.
function validEndpoint(e) {
  if (typeof e !== "string" || e.length > 1000) return false;
  let u; try { u = new URL(e); } catch { return false; }
  return u.protocol === "https:" && !u.port && !u.username &&
    (u.hostname === "fcm.googleapis.com" || /\.(push\.apple\.com|push\.services\.mozilla\.com|notify\.windows\.com)$/.test(u.hostname));
}
const cleanTopics = t => TOPICS.filter(x => Array.isArray(t) && t.includes(x));

async function save(sub, topics) {
  const field = id(sub.endpoint);
  if (!(await redis("HEXISTS", KEY, field)) && (await redis("HLEN", KEY)) >= MAX_SUBS) throw new Error("Subscription list is full");
  await redis("HSET", KEY, field, JSON.stringify({ sub, topics }));
}
const remove = (...endpoints) => endpoints.length ? redis("HDEL", KEY, ...endpoints.map(id)) : 0;
async function list(topic) {
  const flat = await redis("HVALS", KEY);
  return flat.map(v => JSON.parse(v)).filter(s => s.topics.includes(topic)).map(s => s.sub);
}

module.exports = { TOPICS, configured, validEndpoint, cleanTopics, save, remove, list };
