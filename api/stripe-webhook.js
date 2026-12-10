// POST /api/stripe-webhook: when a payment succeeds, email the kitchen the ticket
// and the customer a confirmation. Env: STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET,
// RESEND_API_KEY, EMAIL_FROM, ORDERS_EMAIL (or OWNER_EMAIL).
const Stripe = require("stripe");
const { sendEmail, emailShell, esc, money } = require("./_lib/shared");

const raw = req => new Promise((res, rej) => { const c = []; req.on("data", d => c.push(d)); req.on("end", () => res(Buffer.concat(c))); req.on("error", rej); });

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).end();
  const stripe = Stripe(process.env.STRIPE_SECRET_KEY);
  let event;
  try { event = stripe.webhooks.constructEvent(await raw(req), req.headers["stripe-signature"], process.env.STRIPE_WEBHOOK_SECRET); }
  catch (e) { return res.status(400).send(`Webhook error: ${e.message}`); }

  if (event.type === "checkout.session.completed") {
    const s = event.data.object, m = s.metadata || {};
    const items = esc(m.items).split("; ").map(x => `<li>${x}</li>`).join("");
    const ticket = `<h2 style="margin:0 0 8px">${m.mode === "delivery" ? "DELIVERY" : "PICKUP"} · ${esc(m.slot)}</h2>
      <p><b>${esc(m.name)}</b> · ${esc(m.phone)} · ${esc(s.customer_details?.email || s.customer_email)}</p>
      ${m.address ? `<p>Address: ${esc(m.address)}</p>` : ""}${m.notes ? `<p>Notes: ${esc(m.notes)}</p>` : ""}
      <ul>${items}</ul><p><b>Paid ${money(s.amount_total)}</b></p>`;
    try {
      await sendEmail({ to: process.env.ORDERS_EMAIL || process.env.OWNER_EMAIL, subject: `New order: ${m.name} (${m.mode} ${m.slot})`, html: emailShell("New online order", ticket) });
      await sendEmail({ to: s.customer_details?.email || s.customer_email, subject: "Your Cool Shade order is confirmed", replyTo: process.env.OWNER_EMAIL,
        html: emailShell("Order confirmed", `<p>Thanks, ${esc(m.name)}! We're on it.</p>${ticket}<p>${m.mode === "pickup" ? "Pick up at 388 Blue Hill Ave." : "We'll text you when your driver is on the way."}</p>`) });
    } catch (e) { console.error(e); }
  }
  res.status(200).json({ received: true });
};
