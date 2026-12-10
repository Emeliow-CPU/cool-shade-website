// Shared helpers for the serverless API (Vercel Node runtime).
const fs = require("fs");
const path = require("path");
const vm = require("vm");

// Load the same js/data.js the browser uses, so prices can't be tampered with client-side.
let cached;
function siteData() {
  if (cached) return cached;
  const code = fs.readFileSync(path.join(process.cwd(), "js", "data.js"), "utf8");
  const ctx = { window: {} };
  vm.runInNewContext(code, ctx);
  return (cached = ctx.window.CS_DATA);
}

const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const money = c => "$" + (c / 100).toFixed(2);

// Price a cart from item ids + chosen options. Returns null if anything is invalid.
function priceCart(items) {
  const D = siteData();
  if (!Array.isArray(items) || !items.length || items.length > 60) return null;
  const lines = [];
  for (const raw of items) {
    const it = D.menu.find(m => m.id === raw.id);
    const qty = Math.floor(Number(raw.qty));
    if (!it || !(qty >= 1 && qty <= 50)) return null;
    let unit = it.price; const desc = [];
    for (const [gid, ids] of Object.entries(raw.opts || {})) {
      if (!it.options.includes(gid)) return null;
      const g = D.optionGroups[gid];
      for (const cid of [].concat(ids)) {
        const c = g.choices.find(x => x.id === cid);
        if (!c) return null;
        unit += c.price; desc.push(gid === "heat" && c.id !== "0" ? c.name + " heat" : c.name);
      }
    }
    const note = String(raw.note || "").slice(0, 140);
    if (note) desc.push('"' + note + '"');
    lines.push({ id: it.id, name: it.name, qty, unit, total: unit * qty, desc: desc.join(", ") });
  }
  return lines;
}

// Send an email with Resend (https://resend.com). Needs RESEND_API_KEY + EMAIL_FROM.
async function sendEmail({ to, subject, html, replyTo }) {
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [].concat(to), subject, html, reply_to: replyTo || undefined })
  });
  if (!r.ok) throw new Error("Email failed: " + (await r.text()));
  return r.json();
}

function emailShell(title, bodyHtml) {
  return `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#0d1b2a">
    <div style="background:#0a2747;color:#fff;padding:20px 24px;border-radius:12px 12px 0 0"><b style="font-size:20px">Cool Shade</b><br><span style="color:#f6b821">${esc(title)}</span></div>
    <div style="border:1px solid #e3e8ee;border-top:0;padding:20px 24px;border-radius:0 0 12px 12px">${bodyHtml}
    <p style="color:#4b5b6b;font-size:13px;margin-top:24px">Cool Shade Restaurant &amp; Catering · 388 Blue Hill Ave, Boston, MA · (617) 866-3413</p></div></div>`;
}

function readJson(req) {
  if (req.body && typeof req.body === "object") return Promise.resolve(req.body);
  return new Promise((res, rej) => {
    let b = ""; req.on("data", c => { b += c; if (b.length > 1e5) req.destroy(); });
    req.on("end", () => { try { res(JSON.parse(b || "{}")); } catch (e) { rej(e); } }); req.on("error", rej);
  });
}

module.exports = { siteData, priceCart, sendEmail, emailShell, esc, money, readJson };
