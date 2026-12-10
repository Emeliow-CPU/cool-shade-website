// POST /api/checkout: prices the cart on the server and starts a Stripe Checkout session.
// Env: STRIPE_SECRET_KEY, SITE_URL (e.g. https://www.coolshaderestaurant.com)
const Stripe = require("stripe");
const { siteData, priceCart, readJson } = require("./_lib/shared");

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!process.env.STRIPE_SECRET_KEY) return res.status(501).json({ error: "Payments are not configured yet" });
  const stripe = Stripe(process.env.STRIPE_SECRET_KEY);
  const { site } = siteData(), O = site.ordering;
  let body;
  try { body = await readJson(req); } catch { return res.status(400).json({ error: "Bad request" }); }
  const o = body.order || {};
  if (o.company) return res.status(400).json({ error: "Bad request" });
  const lines = priceCart(body.items);
  if (!lines) return res.status(400).json({ error: "Your order has an item we couldn't find. Please refresh the menu and try again." });
  const mode = o.mode === "delivery" ? "delivery" : "pickup";
  if (!o.name || !o.phone || !o.email || !o.slot) return res.status(400).json({ error: "Please fill in your name, phone, email and time." });
  if (mode === "delivery" && !o.address) return res.status(400).json({ error: "Please add a delivery address." });

  const sub = lines.reduce((s, l) => s + l.total, 0);
  if (mode === "delivery" && sub < O.deliveryMinimum) return res.status(400).json({ error: "Delivery minimum not met." });
  const tipPct = [0, 10, 15, 20].includes(Number(o.tip)) ? Number(o.tip) : 0;
  const tax = Math.round(sub * O.taxRate), tip = Math.round(sub * tipPct / 100), del = mode === "delivery" ? O.deliveryFee : 0;

  const li = lines.map(l => ({ quantity: l.qty, price_data: { currency: "usd", unit_amount: l.unit, product_data: { name: l.name, ...(l.desc ? { description: l.desc.slice(0, 300) } : {}) } } }));
  const extra = (name, amt) => amt > 0 && li.push({ quantity: 1, price_data: { currency: "usd", unit_amount: amt, product_data: { name } } });
  extra("Delivery fee", del); extra("Meals tax", tax); extra(`Tip (${tipPct}%)`, tip);

  const base = process.env.SITE_URL || `https://${req.headers.host}`;
  const summary = lines.map(l => `${l.qty}x ${l.name}${l.desc ? " (" + l.desc + ")" : ""}`).join("; ");
  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: li,
      customer_email: o.email,
      phone_number_collection: { enabled: false },
      success_url: `${base}/?order=success&session_id={CHECKOUT_SESSION_ID}#menu`,
      cancel_url: `${base}/?order=cancel#menu`,
      metadata: {
        mode, slot: String(o.slot).slice(0, 40), name: String(o.name).slice(0, 80), phone: String(o.phone).slice(0, 30),
        address: String(o.address || "").slice(0, 200), notes: String(o.notes || "").slice(0, 300), items: summary.slice(0, 500)
      }
    });
    res.status(200).json({ url: session.url });
  } catch (e) {
    console.error(e);
    res.status(502).json({ error: "Payment couldn't start. Please try again or call (617) 866-3413." });
  }
};
