// POST /api/form: catering, wholesale, contact, reservation and newsletter forms.
// Emails the owner (OWNER_EMAIL) and sends the customer an auto-reply.
// Env: RESEND_API_KEY, EMAIL_FROM, OWNER_EMAIL. Optional: RESEND_AUDIENCE_ID (newsletter list).
const { sendEmail, emailShell, esc, readJson, siteData } = require("./_lib/shared");

const SUBJECT = {
  catering: "New catering request", wholesale: "New wholesale / retailer inquiry",
  contact: "New website message", reservation: "New table request", newsletter: "New newsletter signup",
  weekly: "New Supper Club founding member"
};
const REPLY = {
  catering: "Thanks for thinking of Cool Shade for your event! We've received your request and will send a quote within one business day.",
  wholesale: "Thanks for your interest in stocking Cool Shade Foods. Our team will follow up with wholesale pricing and next steps.",
  contact: "Thanks for reaching out. We've got your message and will reply soon.",
  reservation: "We've received your table request. We'll call or text to confirm shortly. Please note it isn't confirmed until you hear from us.",
  newsletter: "Welcome to the Cool Shade family! Use code {CODE} for 10% off your first online order.",
  weekly: "Welcome to the Cool Shade Supper Club founding-member list. We'll be in touch to confirm your first box and delivery day. No payment has been taken yet."
};
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM || !process.env.OWNER_EMAIL)
    return res.status(501).json({ error: "Email is not configured yet" });
  let d;
  try { d = await readJson(req); } catch { return res.status(400).json({ error: "Bad request" }); }
  if (d.company) return res.status(200).json({ ok: true }); // honeypot: pretend success for bots
  if (!SUBJECT[d.type]) return res.status(400).json({ error: "Unknown form" });
  if (d.email && !EMAIL.test(d.email)) return res.status(400).json({ error: "Please enter a valid email." });
  if (d.type === "newsletter" && !d.email) return res.status(400).json({ error: "Please enter your email." });

  const fields = Object.entries(d).filter(([k]) => k !== "type").slice(0, 30)
    .map(([k, v]) => `<tr><td style="padding:6px 12px 6px 0;color:#4b5b6b;vertical-align:top">${esc(k)}</td><td style="padding:6px 0">${esc([].concat(v).join(", ")).slice(0, 2000)}</td></tr>`).join("");
  try {
    await sendEmail({ to: process.env.OWNER_EMAIL, subject: `${SUBJECT[d.type]}${d.name ? " from " + String(d.name).slice(0, 60) : ""}`,
      html: emailShell(SUBJECT[d.type], `<table>${fields}</table>`), replyTo: d.email });
    if (d.email) {
      const code = siteData().site.newsletterCode;
      await sendEmail({ to: d.email, subject: "Thanks from Cool Shade", replyTo: process.env.OWNER_EMAIL,
        html: emailShell("We got your message", `<p>${d.name ? "Hi " + esc(d.name) + "," : "Hi,"}</p><p>${esc(REPLY[d.type].replace("{CODE}", code))}</p><p>Need us sooner? Call (617) 866-3413.</p>`) });
    }
    if (d.type === "newsletter" && process.env.RESEND_AUDIENCE_ID) {
      await fetch(`https://api.resend.com/audiences/${process.env.RESEND_AUDIENCE_ID}/contacts`, {
        method: "POST", headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ email: d.email, unsubscribed: false })
      });
    }
    res.status(200).json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(502).json({ error: "We couldn't send that right now. Please call (617) 866-3413." });
  }
};
