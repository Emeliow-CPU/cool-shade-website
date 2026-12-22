// /api/push: phones sign up for, change or stop alerts.
// GET → public key (501 until alerts are set up). POST { subscription, topics }. DELETE { endpoint }.
const { readJson } = require("./_lib/shared");
const push = require("./_lib/push");
const B64 = /^[A-Za-z0-9_-]+=*$/;

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (!push.configured()) return res.status(501).json({ error: "Alerts are not set up yet" });
  if (req.method === "GET") return res.status(200).json({ publicKey: process.env.VAPID_PUBLIC_KEY });
  if (req.method !== "POST" && req.method !== "DELETE") return res.status(405).json({ error: "Method not allowed" });
  let d;
  try { d = await readJson(req); } catch { return res.status(400).json({ error: "Bad request" }); }
  try {
    if (req.method === "DELETE") {
      if (!push.validEndpoint(d?.endpoint)) return res.status(400).json({ error: "Bad request" });
      await push.remove(d.endpoint);
    } else {
      const s = d?.subscription, k = s?.keys, topics = push.cleanTopics(d?.topics);
      const okKey = v => typeof v === "string" && v.length < 200 && B64.test(v);
      if (!push.validEndpoint(s?.endpoint) || !okKey(k?.p256dh) || !okKey(k?.auth) || !topics.length) return res.status(400).json({ error: "Bad request" });
      await push.save({ endpoint: s.endpoint, keys: { p256dh: k.p256dh, auth: k.auth } }, topics);
    }
    res.status(200).json({ ok: true });
  } catch (e) { console.error(e); res.status(502).json({ error: "Couldn't save that right now" }); }
};
