// POST /api/push-send: staff send an alert from /send-alert.html.
// Header: Authorization: Bearer <PUSH_ADMIN_KEY>. Body: { topic, title, body, url, dryRun }.
// dryRun only counts who would get it.
const crypto = require("crypto");
const { readJson } = require("./_lib/shared");
const push = require("./_lib/push");
const HOURS = { menu: 48, cutoff: 6, truck: 4, specials: 12 }; // drop the alert if the phone stays off longer than this
const hash = s => crypto.createHash("sha256").update(String(s)).digest();

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const admin = process.env.PUSH_ADMIN_KEY || "";
  if (!push.configured() || admin.length < 16) return res.status(501).json({ error: "Alerts are not set up yet" });
  if (!crypto.timingSafeEqual(hash(req.headers.authorization || ""), hash("Bearer " + admin))) return res.status(401).json({ error: "Wrong staff password" });
  let d;
  try { d = await readJson(req); } catch { return res.status(400).json({ error: "Bad request" }); }
  const title = String(d?.title || "").trim(), body = String(d?.body || "").trim(), url = String(d?.url || "/");
  if (!push.TOPICS.includes(d?.topic)) return res.status(400).json({ error: "Choose an alert type" });
  if (!title || title.length > 60 || !body || body.length > 180) return res.status(400).json({ error: "Title (up to 60 characters) and message (up to 180) are required" });
  if (!/^\/(?![/\\])/.test(url) || url.length > 200) return res.status(400).json({ error: "The link must be a page on this site" });
  try {
    const subs = await push.list(d.topic);
    if (d.dryRun) return res.status(200).json({ ok: true, count: subs.length });
    const webpush = await import("web-push"); // ES module, so it cannot be require()d on every Node version
    const options = {
      TTL: HOURS[d.topic] * 3600, timeout: 10000,
      vapidDetails: { subject: process.env.VAPID_SUBJECT || process.env.SITE_URL || "https://www.coolshaderestaurant.com", publicKey: process.env.VAPID_PUBLIC_KEY, privateKey: process.env.VAPID_PRIVATE_KEY }
    };
    const payload = JSON.stringify({ topic: d.topic, title, body, url });
    let sent = 0, failed = 0; const gone = [];
    for (let i = 0; i < subs.length; i += 50) {
      await Promise.all(subs.slice(i, i + 50).map(s => webpush.sendNotification(s, payload, options).then(() => sent++, e => {
        if (e.statusCode === 404 || e.statusCode === 410) gone.push(s.endpoint); // app removed or alerts turned off
        else { failed++; console.error("push failed", e.statusCode || e.message); }
      })));
    }
    await push.remove(...gone);
    res.status(200).json({ ok: true, sent, failed, removed: gone.length });
  } catch (e) { console.error(e); res.status(502).json({ error: "Couldn't send right now" }); }
};
