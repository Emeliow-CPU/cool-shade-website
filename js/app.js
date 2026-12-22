/* Cool Shade website: rendering, routing, cart, forms, analytics.
   All content comes from js/data.js. No framework, no build step. */
{
const D = window.CS_DATA, S = D.site, O = S.ordering;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const money = c => "$" + (c / 100).toFixed(2).replace(/\.00$/, "");
const money2 = c => "$" + (c / 100).toFixed(2);
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
const DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const DAYN = { sun: "Sunday", mon: "Monday", tue: "Tuesday", wed: "Wednesday", thu: "Thursday", fri: "Friday", sat: "Saturday" };
const isLive = /coolshaderestaurant\.com$|vercel\.app$|^localhost$|^127\.0\.0\.1$/.test(location.hostname);

/* ── Analytics (GA4, only when an ID is set) ── */
function track(name, params = {}) { if (window.gtag) window.gtag("event", name, params); }
if (S.ga4Id) {
  const g = document.createElement("script"); g.async = true; g.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(S.ga4Id);
  document.head.appendChild(g);
  window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); };
  gtag("js", new Date()); gtag("config", S.ga4Id);
}
document.addEventListener("click", e => { const t = e.target.closest("[data-track]"); if (t) track(t.dataset.track); });

/* ── Toast ── */
let toastT;
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2600); }

/* ── Time in Boston ── */
function nyNow() {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: S.timezone, weekday: "short", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).map(x => [x.type, x.value]));
  return { dow: DAYS.indexOf(p.weekday.toLowerCase().slice(0, 3)), y: +p.year, m: +p.month, d: +p.day, mins: (+p.hour % 24) * 60 + +p.minute };
}
const toMin = t => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
const fmtT = mins => { let h = Math.floor(mins / 60) % 24, m = mins % 60; const ap = h >= 12 ? "PM" : "AM"; h = h % 12 || 12; return h + (m ? ":" + String(m).padStart(2, "0") : "") + " " + ap; };

function openState() {
  const n = nyNow(), today = D.hours[DAYS[n.dow]];
  if (today && n.mins >= toMin(today[0]) && n.mins < toMin(today[1])) return { open: true, text: "Open now · until " + fmtT(toMin(today[1])) };
  for (let i = 0; i < 8; i++) {
    const dk = DAYS[(n.dow + i) % 7], h = D.hours[dk];
    if (!h) continue;
    if (i === 0 && n.mins >= toMin(h[0])) continue;
    return { open: false, text: "Closed · opens " + (i === 0 ? "today" : i === 1 ? "tomorrow" : DAYN[dk].slice(0, 3)) + " " + fmtT(toMin(h[0])) };
  }
  return { open: false, text: "Closed" };
}
function renderOpen() {
  const s = openState();
  $$("[data-open-badge]").forEach(b => { b.className = "badge " + (s.open ? "open" : "closed"); b.textContent = s.text; });
}
function renderHours() {
  const today = DAYS[nyNow().dow], order = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
  const rows = order.map(k => { const h = D.hours[k]; return `<tr class="${k === today ? "today" : ""}"><td>${DAYN[k]}</td><td>${h ? fmtT(toMin(h[0])) + " – " + fmtT(toMin(h[1])) : "Closed"}</td></tr>`; }).join("");
  $$("[data-hours]").forEach(t => t.innerHTML = rows);
  // Keep structured data in sync with hours
  const ld = $('script[type="application/ld+json"]');
  try {
    const j = JSON.parse(ld.textContent);
    j.openingHoursSpecification = order.filter(k => D.hours[k]).map(k => ({ "@type": "OpeningHoursSpecification", dayOfWeek: DAYN[k], opens: D.hours[k][0], closes: D.hours[k][1] }));
    ld.textContent = JSON.stringify(j);
  } catch {}
}

/* ── Static links from data ── */
function renderLinks() {
  $$("[data-maps]").forEach(a => { a.href = S.mapsUrl; a.target = "_blank"; a.rel = "noopener"; a.addEventListener("click", () => track("directions")); });
  $$("[data-social]").forEach(a => { a.href = S.socials[a.dataset.social]; a.target = "_blank"; a.rel = "noopener"; });
  $$("[data-delivery]").forEach(a => { a.href = S.delivery[a.dataset.delivery]; a.target = "_blank"; a.rel = "noopener"; a.addEventListener("click", () => track("third_party_order", { platform: a.dataset.delivery })); });
  const soc = [["instagram", "Instagram"], ["facebook", "Facebook"], ["tiktok", "TikTok"], ["google", "Google"], ["yelp", "Yelp"]]
    .filter(([k]) => S.socials[k]).map(([k, n]) => `<a href="${esc(S.socials[k])}" target="_blank" rel="noopener">${n}</a>`).join("");
  $$("#socials,[data-socials]").forEach(el => el.innerHTML = soc);
  $("#yr").textContent = new Date().getFullYear();
  if (S.previewNotice) { const n = $("#notice"); n.textContent = S.previewNotice; n.hidden = false; }
  if (isLive) {
    const q = encodeURIComponent(`${S.address.street}, ${S.address.city}, ${S.address.region} ${S.address.zip}`);
    const f = document.createElement("iframe");
    f.title = "Map to Cool Shade"; f.loading = "lazy"; f.referrerPolicy = "no-referrer-when-downgrade";
    f.src = `https://www.google.com/maps?q=${q}&output=embed`;
    $("#map").prepend(f); $(".map-art").remove();
  }
}

/* ── Home ── */
const pepper = n => `<span class="peps" aria-label="Spice ${n} of 3">${[1, 2, 3].map(i => `<span class="pep${i <= n ? " on" : ""}"></span>`).join("")}</span>`;
const TAGN = { v: "V", vg: "VG", gf: "GF" };
const tagHtml = it => it.tags.map(t => `<span class="tag" title="${{ v: "Vegetarian", vg: "Vegan", gf: "Gluten-free" }[t]}">${TAGN[t]}</span>`).join("");

function renderHome() {
  if (D.specials.length) $("#specials").innerHTML = `<div class="wrap specials-in">${D.specials.map(s => `<div><b>${esc(s.title)}</b><span>${esc(s.text)}</span></div>`).join("")}</div>`;
  $("#sigGrid").innerHTML = D.menu.filter(i => i.signature).map(i => `
    <article class="sig reveal">
      <div class="ph"><img src="images/${esc(i.img)}" alt="${esc(i.name)}" loading="lazy" width="800" height="800"></div>
      <div class="sig-b"><h3>${esc(i.name)}</h3><p>${esc(i.desc)}</p>
        <div class="sig-f"><span class="price">from ${money(i.price)}</span><button class="btn gold sm" data-add="${esc(i.id)}">Add</button></div></div>
    </article>`).join("");
  if (S.rating) $("#ratingLine").textContent = `Rated ${S.rating.value} out of 5 from ${S.rating.count} ratings on ${S.rating.source}.`;
  const R = D.reviews;
  $("#reviews").innerHTML = R.length
    ? R.map(r => `<figure class="review"><div class="stars" aria-label="${r.stars} stars">${"★".repeat(r.stars)}</div><blockquote>${esc(r.text)}</blockquote><cite>${esc(r.name)} · ${esc(r.source)}</cite></figure>`).join("")
    : [["Eaten with us?", "Tell Boston what you thought. Your review helps neighbors find real Jamaican food.", "google", "Review us on Google"],
       ["Catered with us?", "We'd love to hear how the event went and what your guests loved most.", "yelp", "Review us on Yelp"],
       ["Tag us", "Share your plate on Instagram and we might feature it right here.", "instagram", "Open Instagram"]]
      .map(([h, t, k, b]) => `<figure class="review placeholder"><div class="stars" aria-hidden="true">☆☆☆☆☆</div><blockquote><b>${h}</b> ${t}</blockquote><a class="link" href="${esc(S.socials[k])}" target="_blank" rel="noopener">${b} →</a></figure>`).join("");
  const ig = ["loaded-patty", "rasta-pasta", "meal-oxtail", "jerk-wrap", "truck", "meal-jerk"];
  $("#insta").innerHTML = ig.map(n => `<a href="${esc(S.socials.instagram)}" target="_blank" rel="noopener" aria-label="Cool Shade on Instagram"><img src="images/${n}.webp" alt="" loading="lazy"></a>`).join("");
  $$("[data-car]").forEach(b => b.onclick = () => { const c = $("#reviews"); c.scrollBy({ left: +b.dataset.car * (c.firstElementChild?.offsetWidth + 20 || 300), behavior: "smooth" }); });
  $("#reviews").addEventListener("keydown", e => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); $(`[data-car="${e.key === "ArrowRight" ? 1 : -1}"]`).click(); } });
}

/* ── App home ── */
const IS_APP = document.documentElement.classList.contains("is-app");
function renderApp() {
  if (IS_APP) $(".mbar-lbl").textContent = "Cart"; // "Order now" is the big button on the app home
  $$("[data-app-link]").forEach(a => {
    const url = S.app[a.dataset.appLink]; a.href = url;
    if (/^https?:/.test(url)) { a.target = "_blank"; a.rel = "noopener"; }
    a.addEventListener("click", () => track("app_button", { button: a.dataset.appLink }));
  });
  $("#appFavs").innerHTML = D.menu.filter(i => i.img && (i.signature || i.cat === "mains")).slice(0, 8).map(i => `
    <button class="app-fav" data-add="${esc(i.id)}"><img src="images/${esc(i.img)}" alt="" loading="lazy" width="150" height="150"><b>${esc(i.name)}</b><span class="price">${money(i.price)}</span></button>`).join("");
  $("#appSpecials").innerHTML = D.specials.map(s => `<div><b>${esc(s.title)}</b><span>${esc(s.text)}</span></div>`).join("");
  renderTruck();
}
function renderTruck() {
  const n = nyNow(), today = `${n.y}-${String(n.m).padStart(2, "0")}-${String(n.d).padStart(2, "0")}`;
  const stops = (D.truckStops || []).filter(s => s.date > today || (s.date === today && toMin(s.to) > n.mins)).sort((a, b) => (a.date + a.from).localeCompare(b.date + b.from)).slice(0, 4);
  $("#truckStops").innerHTML = stops.length
    ? `<ul class="stops">${stops.map(s => {
        const here = s.date === today && n.mins >= toMin(s.from);
        const day = s.date === today ? "Today" : new Date(s.date + "T12:00:00Z").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });
        return `<li><b>${here ? "Serving now" : day}, ${fmtT(toMin(s.from))} to ${fmtT(toMin(s.to))}</b><span>${esc(s.place)}</span><a class="link" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.address || s.place + ", Boston, MA")}" target="_blank" rel="noopener">Map →</a></li>`; }).join("")}</ul>`
    : `<p>No stops posted right now. Follow us on Instagram for the next one, or bring the truck to your event.</p>
       <div class="app-btns"><a class="btn ghost sm" href="${esc(S.socials.instagram)}" target="_blank" rel="noopener">Instagram</a><a class="btn ghost sm" href="#catering">Book the truck</a></div>`;
}

/* ── Menu ── */
const filters = new Set(); let query = "";
function itemMatches(i) {
  if (query && !(i.name + " " + i.desc).toLowerCase().includes(query)) return false;
  if (filters.has("v") && !i.tags.some(t => t === "v" || t === "vg")) return false;
  if (filters.has("gf") && !i.tags.includes("gf")) return false;
  if (filters.has("mild") && i.spice > 1) return false;
  return true;
}
function renderMenu() {
  const cats = D.categories.map(c => ({ ...c, items: D.menu.filter(i => i.cat === c.id && itemMatches(i)) })).filter(c => c.items.length);
  $("#cats").innerHTML = cats.map((c, i) => `<a href="javascript:void 0" data-cat="${c.id}" class="${i ? "" : "on"}">${esc(c.name)}</a>`).join("");
  $("#menuList").innerHTML = cats.length ? cats.map(c => `
    <section class="mcat" id="cat-${c.id}" data-catsec="${c.id}"><h2>${esc(c.name)}</h2>
      <div class="mgrid">${c.items.map(i => `
        <button class="mitem" data-add="${esc(i.id)}" aria-label="Add ${esc(i.name)}, ${money(i.price)}">
          ${i.img ? `<img src="images/${esc(i.img)}" alt="" loading="lazy" width="96" height="96">` : ""}
          <span class="mi-b"><span class="mi-top"><span class="mi-name">${esc(i.name)}</span><span class="price">${money(i.price)}</span></span>
          <span class="mi-desc">${esc(i.desc)}</span>
          <span class="mi-meta">${i.spice ? pepper(i.spice) : ""}${tagHtml(i)}<span class="add" aria-hidden="true">+</span></span></span>
        </button>`).join("")}</div></section>`).join("")
    : `<p class="empty">No dishes match. Try clearing a filter.</p>`;
  observeCats();
}
let catObs;
function observeCats() {
  catObs?.disconnect();
  catObs = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { $$("#cats a").forEach(a => a.classList.toggle("on", a.dataset.cat === e.target.dataset.catsec)); $(`#cats a[data-cat="${e.target.dataset.catsec}"]`)?.scrollIntoView({ block: "nearest", inline: "nearest" }); }
  }), { rootMargin: "-160px 0px -60% 0px" });
  $$("[data-catsec]").forEach(s => catObs.observe(s));
}
function bindMenu() {
  $("#cats").addEventListener("click", e => { const a = e.target.closest("[data-cat]"); if (!a) return; e.preventDefault(); $("#cat-" + a.dataset.cat).scrollIntoView({ behavior: "smooth" }); });
  $("#menuSearch").addEventListener("input", e => { query = e.target.value.trim().toLowerCase(); renderMenu(); });
  $$("#filters .chip").forEach(c => c.onclick = () => { const f = c.dataset.filter; filters.has(f) ? filters.delete(f) : filters.add(f); c.setAttribute("aria-pressed", filters.has(f)); renderMenu(); });
}

/* ── Item dialog ── */
let lastFocus;
function openOverlay(id) { lastFocus = document.activeElement; const o = $("#" + id); o.hidden = false; document.body.style.overflow = "hidden"; setTimeout(() => (o.querySelector("[data-first]") || o.querySelector("button,input,select"))?.focus(), 30); }
function closeOverlay(o) { o.hidden = true; if ($$(".overlay:not([hidden])").length === 0) document.body.style.overflow = ""; lastFocus?.focus?.(); }
document.addEventListener("click", e => {
  const ov = e.target.closest(".overlay");
  if (e.target.closest("[data-close]") || (ov && e.target === ov)) closeOverlay(ov);
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape") { const o = $$(".overlay:not([hidden])").pop(); if (o) closeOverlay(o); }
  if (e.key === "Tab") { // keep focus inside open dialog
    const o = $$(".overlay:not([hidden])").pop(); if (!o) return;
    const f = $$("button,a[href],input,select,textarea", o).filter(x => !x.disabled && x.offsetParent);
    if (!f.length) return; const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});

function openItem(id) {
  const it = D.menu.find(i => i.id === id); if (!it) return;
  let qty = 1;
  const groups = it.options.map(g => ({ id: g, ...D.optionGroups[g] }));
  $("#itemBody").innerHTML = `
    ${it.img ? `<img class="d-img" src="images/${esc(it.img)}" alt="${esc(it.name)}">` : ""}
    <div class="d-b"><h2 id="itemTitle">${esc(it.name)}</h2>
      <p class="muted">${esc(it.desc)}</p>
      <div class="mi-meta">${it.spice ? pepper(it.spice) : ""}${tagHtml(it)}</div>
      ${groups.map(g => `<fieldset class="opt"><legend>${esc(g.label)}</legend>${g.choices.map((c, i) => `
        <label><input type="${g.type === "one" ? "radio" : "checkbox"}" name="${g.id}" value="${c.id}" ${g.type === "one" && (g.id === "heat" ? String(it.spice) === c.id : i === 0) ? "checked" : ""}>
        ${esc(c.name)}<span class="p">${c.price ? "+" + money(c.price) : ""}</span></label>`).join("")}</fieldset>`).join("")}
      <div class="field" style="margin-top:16px"><label for="itemNote">Special requests</label><input id="itemNote" maxlength="140" placeholder="e.g. gravy on the side"></div>
      <div class="d-foot"><div class="qty"><button type="button" data-q="-1" aria-label="Less">−</button><span id="iq">1</span><button type="button" data-q="1" aria-label="More">+</button></div>
        <button class="btn gold" id="addBtn" data-first></button></div>
    </div>`;
  const body = $("#itemBody");
  const sel = () => Object.fromEntries(groups.map(g => [g.id, $$(`input[name="${g.id}"]:checked`, body).map(x => x.value)]));
  const unit = () => it.price + groups.reduce((s, g) => s + sel()[g.id].reduce((a, cid) => a + g.choices.find(c => c.id === cid).price, 0), 0);
  const upd = () => { $("#iq").textContent = qty; $("#addBtn").textContent = `Add ${qty} · ${money2(unit() * qty)}`; };
  body.addEventListener("change", upd);
  $$("[data-q]", body).forEach(b => b.onclick = () => { qty = Math.max(1, Math.min(50, qty + +b.dataset.q)); upd(); });
  $("#addBtn").onclick = () => {
    addToCart({ id: it.id, opts: sel(), note: $("#itemNote").value.trim(), qty });
    closeOverlay($("#itemDlg")); toast(`${qty} × ${it.name} added`);
    track("add_to_cart", { currency: "USD", value: unit() * qty / 100, items: [{ item_id: it.id, item_name: it.name, quantity: qty }] });
  };
  upd(); openOverlay("itemDlg");
}
document.addEventListener("click", e => { const a = e.target.closest("[data-add]"); if (a) openItem(a.dataset.add); });

/* ── Cart ── */
let cart = store.get("cs_cart", []);
const ck = st => st.id + "|" + JSON.stringify(st.opts) + "|" + st.note;
const order = Object.assign({ mode: "pickup", slot: "", name: "", phone: "", email: "", address: "", notes: "", tip: 15 }, store.get("cs_order", {}));
function lineInfo(l) {
  const it = D.menu.find(i => i.id === l.id); if (!it) return null;
  let unit = it.price; const desc = [];
  for (const [g, ids] of Object.entries(l.opts || {})) {
    const grp = D.optionGroups[g]; if (!grp) continue;
    ids.forEach(cid => { const c = grp.choices.find(x => x.id === cid); if (c) { unit += c.price; desc.push(g === "heat" && c.id !== "0" ? c.name + " heat" : c.name); } });
  }
  if (l.note) desc.push("“" + l.note + "”");
  return { it, unit, total: unit * l.qty, desc: desc.join(" · ") };
}
function totals() {
  const sub = cart.reduce((s, l) => s + (lineInfo(l)?.total || 0), 0);
  const del = order.mode === "delivery" ? O.deliveryFee : 0;
  const tax = Math.round(sub * O.taxRate);
  const tip = Math.round(sub * order.tip / 100);
  return { sub, del, tax, tip, total: sub + del + tax + tip };
}
function saveCart() { store.set("cs_cart", cart); const n = cart.reduce((s, l) => s + l.qty, 0); $$("[data-cart-count]").forEach(c => c.textContent = n); }
function addToCart(l) { const k = ck(l), ex = cart.find(x => ck(x) === k); ex ? ex.qty += l.qty : cart.push(l); saveCart(); }

function slots() {
  const n = nyNow(), out = [];
  for (let off = 0; off < 3 && out.length < 60; off++) {
    const h = D.hours[DAYS[(n.dow + off) % 7]]; if (!h) continue;
    let start = toMin(h[0]) + 15, end = toMin(h[1]) - 15;
    if (off === 0) start = Math.max(start, Math.ceil((n.mins + O.prepMinutes) / O.slotMinutes) * O.slotMinutes);
    const dt = new Date(Date.UTC(n.y, n.m - 1, n.d + off));
    const dl = off === 0 ? "Today" : off === 1 ? "Tomorrow" : dt.toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" });
    const iso = dt.toISOString().slice(0, 10);
    for (let t = start; t <= end; t += O.slotMinutes) out.push({ v: `${iso} ${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`, l: `${dl}, ${fmtT(t)}`, asap: off === 0 && t === start && openState().open });
  }
  return out;
}

function renderCart(view = "cart") {
  const body = $("#cartBody"), foot = $("#cartFoot"), t = totals();
  if (!cart.length) {
    body.innerHTML = `<div class="cart-empty"><svg viewBox="0 0 24 24"><path fill="currentColor" d="M7 18a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm10 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM5.2 4l.4 2H21l-2.2 8.3a2 2 0 0 1-1.9 1.5H8.4a2 2 0 0 1-2-1.6L4 2H1V0h4.6l.6 4Z"/></svg><p>Your order is empty.</p><a class="btn gold" href="#menu" data-close>Browse the menu</a>
      <p class="small" style="margin-top:18px">Or order on <a href="${esc(S.orderOnline)}" target="_blank" rel="noopener">our ordering page</a> · <a href="${esc(S.delivery.grubhub)}" target="_blank" rel="noopener">Grubhub</a></p></div>`;
    foot.innerHTML = ""; return;
  }
  if (view === "cart") {
    body.innerHTML = cart.map((l, i) => { const x = lineInfo(l); if (!x) return ""; return `
      <div class="cline"><div class="cl-b"><h4>${esc(x.it.name)}</h4><small>${esc(x.desc)}</small><button class="rm" data-rm="${i}">Remove</button></div>
        <div style="text-align:right"><div class="price">${money2(x.total)}</div>
        <div class="qty" style="margin-top:6px"><button data-lq="${i}" data-d="-1" aria-label="Less">−</button><span>${l.qty}</span><button data-lq="${i}" data-d="1" aria-label="More">+</button></div></div></div>`; }).join("");
    foot.innerHTML = `<div class="sum"><span>Subtotal</span><span>${money2(t.sub)}</span></div>
      <button class="btn gold block" id="toCheckout" style="margin-top:12px">Checkout · ${money2(t.sub)}</button>`;
    $("#toCheckout").onclick = () => { track("begin_checkout", { currency: "USD", value: t.sub / 100 }); renderCart("checkout"); };
    return;
  }
  // checkout view
  const sl = slots();
  if (!sl.find(s => s.v === order.slot)) order.slot = sl[0]?.v || "";
  const minOk = order.mode !== "delivery" || t.sub >= O.deliveryMinimum;
  body.innerHTML = `
    <button class="rm" id="backCart" style="margin-bottom:10px">← Back to order</button>
    <div class="seg" role="group" aria-label="Pickup or delivery"><button data-mode="pickup" aria-pressed="${order.mode === "pickup"}">Pickup</button><button data-mode="delivery" aria-pressed="${order.mode === "delivery"}">Delivery</button></div>
    <form id="coForm" novalidate>
      <div class="field"><label for="coSlot">${order.mode === "pickup" ? "Pickup" : "Delivery"} time</label>
        <select id="coSlot" name="slot" required>${sl.length ? sl.map(s => `<option value="${s.v}" ${s.v === order.slot ? "selected" : ""}>${s.asap ? "ASAP · " : ""}${s.l}</option>`).join("") : `<option value="">No times available</option>`}</select></div>
      ${order.mode === "delivery" ? `<div class="field"><label for="coAddr">Delivery address</label><input id="coAddr" name="address" required autocomplete="street-address" value="${esc(order.address)}" placeholder="Street, apt, ZIP"><small class="muted">We deliver within about ${O.deliveryRadiusMiles} miles. ${money(O.deliveryMinimum)} minimum.</small></div>` : `<p class="small muted">Pick up at ${esc(S.address.street)}.</p>`}
      <div class="field"><label for="coName">Name</label><input id="coName" name="name" required autocomplete="name" value="${esc(order.name)}"></div>
      <div class="field"><label for="coPhone">Mobile phone</label><input id="coPhone" name="phone" type="tel" required autocomplete="tel" value="${esc(order.phone)}"></div>
      <div class="field"><label for="coEmail">Email for receipt</label><input id="coEmail" name="email" type="email" required autocomplete="email" value="${esc(order.email)}"></div>
      <div class="field"><label for="coNotes">Order notes / allergies</label><input id="coNotes" name="notes" value="${esc(order.notes)}"></div>
      <fieldset class="field"><legend>Tip for the kitchen</legend><div class="checks">${[0, 10, 15, 20].map(p => `<label><input type="radio" name="tip" value="${p}" ${order.tip === p ? "checked" : ""}>${p ? p + "%" : "None"}</label>`).join("")}</div></fieldset>
      <input type="text" name="company" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
    </form>`;
  foot.innerHTML = `
    <div class="sum"><span>Subtotal</span><span>${money2(t.sub)}</span></div>
    ${t.del ? `<div class="sum"><span>Delivery</span><span>${money2(t.del)}</span></div>` : ""}
    <div class="sum"><span>Tax</span><span>${money2(t.tax)}</span></div>
    <div class="sum"><span>Tip</span><span>${money2(t.tip)}</span></div>
    <div class="sum total"><span>Total</span><span>${money2(t.total)}</span></div>
    ${minOk ? "" : `<p class="form-msg err">Delivery minimum is ${money(O.deliveryMinimum)}.</p>`}
    <button class="btn gold block" id="payBtn" style="margin-top:12px" ${minOk && sl.length ? "" : "disabled"}>Pay securely · ${money2(t.total)}</button>
    <p class="form-msg" id="payMsg" role="status"></p>`;
  $("#backCart").onclick = () => renderCart("cart");
  const f = $("#coForm");
  const sync = () => { const fd = new FormData(f); ["slot", "name", "phone", "email", "address", "notes"].forEach(k => { if (fd.has(k)) order[k] = fd.get(k); }); order.tip = +fd.get("tip"); store.set("cs_order", order); };
  f.addEventListener("input", sync);
  f.addEventListener("change", e => { sync(); if (e.target.name === "tip") renderCart("checkout"); });
  $$("[data-mode]", body).forEach(b => b.onclick = () => { sync(); order.mode = b.dataset.mode; store.set("cs_order", order); renderCart("checkout"); });
  $("#payBtn").onclick = () => { sync(); if (validate(f)) checkout(); };
}

async function checkout() {
  const btn = $("#payBtn"), msg = $("#payMsg"), t = totals();
  if ($('input[name="company"]', $("#coForm")).value) return; // bot
  btn.disabled = true; btn.textContent = "Starting secure checkout…";
  const payload = { items: cart.map(l => ({ id: l.id, qty: l.qty, opts: l.opts, note: l.note })), order: { ...order } };
  try {
    const r = await fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const j = await r.json();
    if (r.ok && j.url) { location.href = j.url; return; }
    if (j && j.error && r.status !== 404 && r.status !== 501) throw new Error(j.error);
    throw new Error("demo");
  } catch (err) {
    if (!navigator.onLine) { msg.className = "form-msg err"; msg.textContent = "You're offline. Your order is saved. Try again when you have a signal."; btn.disabled = false; btn.textContent = "Try again"; return; }
    if (err.message !== "demo" && !/JSON|fetch|Load failed|NetworkError/i.test(err.message)) {
      msg.className = "form-msg err"; msg.textContent = err.message; btn.disabled = false; btn.textContent = "Try again"; return;
    }
    // Preview: no payment backend connected
    const lines = cart.map(l => { const x = lineInfo(l); return `<div class="sum"><span>${l.qty} × ${esc(x.it.name)}</span><span>${money2(x.total)}</span></div>`; }).join("");
    $("#cartBody").innerHTML = `<div class="ok-box"><div class="tick">✓</div><h3>Order preview complete</h3>
      <p class="muted">${order.mode === "pickup" ? "Pickup" : "Delivery"}: ${esc($("#coSlot").selectedOptions[0]?.textContent || "")}</p></div>
      ${lines}<div class="sum total"><span>Total</span><span>${money2(t.total)}</span></div>
      <p class="demo-note">Payment on this site isn't switched on yet, so no card was charged and the kitchen didn't receive this order. To order now, use our ordering page (same menu, pickup or delivery) or call <a href="tel:${S.phoneHref}">${esc(S.phone)}</a>.</p>`;
    $("#cartFoot").innerHTML = `<a class="btn gold block" href="${esc(S.orderOnline)}" target="_blank" rel="noopener" data-track="order_online_fallback">Finish on our ordering page</a><button class="btn block" id="doneBtn" style="margin-top:8px">Done</button>`;
    $("#doneBtn").onclick = () => { cart = []; saveCart(); closeOverlay($("#cart")); };
  }
}
function bindCart() {
  $$("[data-open-cart]").forEach(b => b.onclick = () => { renderCart(); openOverlay("cart"); track("view_cart"); });
  $("#cartBody").addEventListener("click", e => {
    const rm = e.target.closest("[data-rm]"), q = e.target.closest("[data-lq]");
    if (rm) { cart.splice(+rm.dataset.rm, 1); saveCart(); renderCart(); }
    if (q) { const l = cart[+q.dataset.lq]; l.qty += +q.dataset.d; if (l.qty < 1) cart.splice(+q.dataset.lq, 1); saveCart(); renderCart(); }
  });
  // Returning from Stripe Checkout
  const p = new URLSearchParams(location.search);
  if (p.get("order") === "success") {
    const t = totals(); track("purchase", { currency: "USD", value: t.total / 100, transaction_id: p.get("session_id") || "" });
    cart = []; saveCart();
    $("#cartBody").innerHTML = `<div class="ok-box"><div class="tick">✓</div><h3>Thank you! Your order is in.</h3><p class="muted">A receipt is on its way to your email. We'll text you if anything changes. Questions? Call ${esc(S.phone)}.</p></div>`;
    $("#cartFoot").innerHTML = ""; openOverlay("cart");
    history.replaceState(null, "", location.pathname + location.hash);
  } else if (p.get("order") === "cancel") { toast("Checkout cancelled. Your order is saved."); history.replaceState(null, "", location.pathname + location.hash); }
}

/* ── Catering ── */
function renderCatering() {
  const C = D.catering;
  $("#pkgGrid").innerHTML = C.packages.map(p => `
    <article class="pkg${p.popular ? " pop" : ""} reveal">${p.popular ? `<span class="ribbon">Most popular</span>` : ""}
      <img src="images/${esc(p.img)}" alt="${esc(p.name)} catering" loading="lazy">
      <div class="pkg-b"><h3>${esc(p.name)}</h3><p class="muted">${esc(p.blurb)}</p>
        <div class="pp">${money(p.pricePerPerson)}<small> per guest · ${p.minGuests}+ guests</small></div>
        <ul>${p.includes.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
        <button class="btn ${p.popular ? "gold" : ""} block" data-pkg="${p.id}">Choose ${esc(p.name)}</button></div>
    </article>`).join("");
  $("#cPkg").innerHTML = C.packages.map(p => `<option value="${p.id}" ${p.popular ? "selected" : ""}>${esc(p.name)} · ${money(p.pricePerPerson)}/guest</option>`).join("");
  $("#cAddons").innerHTML = C.addons.map(a => `<label><input type="checkbox" value="${a.id}">${esc(a.name)} <span class="muted small">${a.perPerson ? "+" + money(a.perPerson) + "/guest" : "+" + money(a.flat)}</span></label>`).join("");
  $("#ctMains").innerHTML = C.mainChoices.map(m => `<label><input type="checkbox" name="mains" value="${esc(m)}">${esc(m)}</label>`).join("");
  const calc = () => {
    const p = C.packages.find(x => x.id === $("#cPkg").value), g = $("#cGuests");
    g.min = Math.max(C.minimumGuests, p.minGuests); if (+g.value < +g.min) g.value = g.min;
    const n = +g.value; $("#cGuestsOut").textContent = n;
    const adds = $$("#cAddons input:checked").map(i => C.addons.find(a => a.id === i.value));
    const total = p.pricePerPerson * n + adds.reduce((s, a) => s + (a.perPerson ? a.perPerson * n : a.flat), 0);
    $("#cTotal").textContent = money(total);
    $("#cPer").textContent = `${p.name}, ${n} guests${adds.length ? ", " + adds.map(a => a.name.replace(/ \(.*\)/, "")).join(", ") : ""}. About ${money(Math.round(total / n))} per guest before tax and gratuity.`;
    $("#ctEstimate").value = `${$("#cTotal").textContent} · ${$("#cPer").textContent}`;
  };
  ["#cPkg", "#cGuests"].forEach(s => $(s).addEventListener("input", calc));
  $("#cAddons").addEventListener("change", calc);
  $("#pkgGrid").addEventListener("click", e => { const b = e.target.closest("[data-pkg]"); if (!b) return; $("#cPkg").value = b.dataset.pkg; calc(); $("#cater-form").scrollIntoView({ behavior: "smooth" }); });
  calc();
}

/* ── Cool Shade Foods ── */
function renderFoods() {
  const F = D.foods;
  const card = p => `
    <article class="prod reveal" style="--acc:${esc(p.accent)}" tabindex="0">
      <div class="flip"><img src="images/box2-${esc(p.id)}.webp" alt="Cool Shade ${esc(p.name)} box" loading="lazy"><img class="meal" src="images/tray-${esc(p.id)}.webp" alt="${esc(p.name)} in its tray" loading="lazy"></div>
      <div class="prod-b"><h3>${esc(p.name)}</h3><p>${esc(p.sub)}</p>
        <div class="prod-f"><span>${p.heat ? pepper(p.heat) : ""} <span class="small muted">12 oz</span></span><span class="price">${esc(p.srp)} <small class="muted">est.</small></span></div></div>
    </article>`;
  $("#prodGrid").innerHTML = F.products.map(card).join("");
  $("#formats").innerHTML = F.formats.map((f, i) => `<button role="tab" data-fmt="${f.id}" aria-selected="${i === 0}">${esc(f.name)}</button>`).join("");
  $("#formats").onclick = e => { const b = e.target.closest("[data-fmt]"); if (!b) return; $$("#formats button").forEach(x => x.setAttribute("aria-selected", x === b)); $("#fmtText").textContent = F.formats.find(f => f.id === b.dataset.fmt).text; };
  $("#fmtText").textContent = F.formats[0].text;
  // rotating hero box
  let bi = 0; const stage = $("#boxStage");
  stage.innerHTML = F.products.map((p, i) => `<img src="images/box2-${esc(p.id)}.webp" alt="Cool Shade ${esc(p.name)} box" class="${i ? "" : "on"}" ${i ? 'loading="lazy"' : ""}>`).join("") + `<div class="dots">${F.products.map((p, i) => `<button aria-label="${esc(p.name)}" data-bi="${i}" class="${i ? "" : "on"}"></button>`).join("")}</div>`;
  const show = i => { bi = i; $$("img", stage).forEach((m, j) => m.classList.toggle("on", j === i)); $$(".dots button", stage).forEach((d, j) => d.classList.toggle("on", j === i)); };
  stage.onclick = e => { const d = e.target.closest("[data-bi]"); if (d) { show(+d.dataset.bi); clearInterval(boxT); } };
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let boxT = reduce ? 0 : setInterval(() => { if (!$('.view[data-view="foods"]').hidden) show((bi + 1) % F.products.length); }, 3200);
  $("#scenes").innerHTML = F.scenes.map(s => `<figure class="scene reveal"><img src="images/${esc(s.img)}" alt="${esc(s.title)}" loading="lazy"><figcaption><b>${esc(s.title)}</b><span>${esc(s.text)}</span></figcaption></figure>`).join("");
  $("#retail").innerHTML = F.retailers.map(r => `<li><b>${esc(r.name)}</b><span>${esc(r.note)}</span></li>`).join("");
}

/* ── Cool Shade Supper Club (data key: weekly) ── */
function renderWeekly() {
  const W = D.weekly, P = D.foods.products;
  const box = Object.assign({}, store.get("cs_wk_box", {})), adds = Object.assign({}, store.get("cs_wk_adds", {}));
  let zone = store.get("cs_wk_zone", "near");
  $$('[data-wk="per"]').forEach(x => x.textContent = money2(W.pricePerMeal));
  $$('[data-wk="size"]').forEach(x => x.textContent = W.boxSize);
  const count = () => Object.values(box).reduce((s, n) => s + n, 0);
  $("#wkMeals").innerHTML = P.map(p => `
    <div class="wk-meal" style="--acc:${esc(p.accent)}" data-m="${esc(p.id)}">
      <img src="images/tray-${esc(p.id)}.webp" alt="" loading="lazy">
      <div class="wk-mb"><b>${esc(p.name)}</b><small>${esc(p.sub)}</small>
        <div class="qty"><button type="button" data-wm="${esc(p.id)}" data-d="-1" aria-label="Remove one ${esc(p.name)}">−</button><span data-wc="${esc(p.id)}">0</span><button type="button" data-wm="${esc(p.id)}" data-d="1" aria-label="Add one ${esc(p.name)}">+</button></div></div>
    </div>`).join("");
  const groups = [...new Set(W.addons.map(x => x.group))];
  $("#wkAddons").innerHTML = groups.map(g => `<div class="wk-ag"><h4>${esc(g)}</h4>${W.addons.filter(x => x.group === g).map(x => `
    <div class="wk-add"><span>${esc(x.name)} <small class="muted">${money2(x.price)}</small></span>
      <div class="qty"><button type="button" data-wa="${x.id}" data-d="-1" aria-label="Remove ${esc(x.name)}">−</button><span data-wac="${x.id}">0</span><button type="button" data-wa="${x.id}" data-d="1" aria-label="Add ${esc(x.name)}">+</button></div></div>`).join("")}</div>`).join("");
  $("#wkZone").innerHTML = W.zones.map(z => `<option value="${z.id}">${esc(z.name)}${z.fee ? " · " + money2(z.fee) : " · free"}</option>`).join("");
  $("#wkDay").innerHTML = W.days.map(d => `<option>${d}</option>`).join("");
  $("#wkFaq").innerHTML = W.faq.map(f => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("");

  const draw = () => {
    const n = count(), full = n === W.boxSize;
    P.forEach(p => { $(`[data-wc="${p.id}"]`).textContent = box[p.id] || 0; $(`[data-m="${p.id}"]`).classList.toggle("picked", !!box[p.id]); });
    W.addons.forEach(x => $(`[data-wac="${x.id}"]`).textContent = adds[x.id] || 0);
    $$("[data-wm][data-d='1']").forEach(b => b.disabled = full);
    const z = W.zones.find(x => x.id === zone) || W.zones[0];
    const meals = W.boxSize * W.pricePerMeal;
    const addT = W.addons.reduce((s, x) => s + (adds[x.id] || 0) * x.price, 0);
    const total = meals + addT + z.fee;
    const picked = P.filter(p => box[p.id]).map(p => `<li><span>${box[p.id]} × ${esc(p.name)}</span></li>`).join("");
    const addl = W.addons.filter(x => adds[x.id]).map(x => `<li><span>${adds[x.id]} × ${esc(x.name)}</span><span>${money2(adds[x.id] * x.price)}</span></li>`).join("");
    $("#wkSum").innerHTML = `<h3>Your weekly box</h3>
      <div class="meter" role="progressbar" aria-valuemin="0" aria-valuemax="${W.boxSize}" aria-valuenow="${n}"><span style="width:${n / W.boxSize * 100}%"></span></div>
      <p class="small ${full ? "ok-t" : "muted"}">${full ? "Box full. Nice picks." : `${n} of ${W.boxSize} meals chosen`}</p>
      ${picked ? `<ul class="wk-list">${picked}</ul>` : `<p class="muted small">Tap + on a meal to start.</p>`}
      ${addl ? `<ul class="wk-list">${addl}</ul>` : ""}
      <div class="field" style="margin-top:12px"><label for="wkZoneSum">Delivery</label><select id="wkZoneSum">${W.zones.map(x => `<option value="${x.id}" ${x.id === z.id ? "selected" : ""}>${esc(x.name)}${x.fee ? " · " + money2(x.fee) : " · free"}</option>`).join("")}</select></div>
      <div class="sum"><span>${W.boxSize} meals × ${money2(W.pricePerMeal)}</span><span>${money2(meals)}</span></div>
      ${addT ? `<div class="sum"><span>Add-ons</span><span>${money2(addT)}</span></div>` : ""}
      <div class="sum"><span>Delivery</span><span>${z.fee ? money2(z.fee) : "Free"}</span></div>
      <div class="sum total"><span>Per week</span><span>${money2(total)}</span></div>
      <a class="btn gold block" href="#wk-join" style="margin-top:14px" ${full ? "" : 'aria-disabled="true"'} id="wkGo">${full ? "Reserve this box" : `Pick ${W.boxSize - n} more`}</a>`;
    $("#wkZoneSum").onchange = e => { zone = e.target.value; $("#wkZone").value = zone; store.set("cs_wk_zone", zone); draw(); };
    $("#wkGo").onclick = e => { if (!full) { e.preventDefault(); $("#wkMeals").scrollIntoView({ behavior: "smooth", block: "center" }); toast(`Choose ${W.boxSize - n} more meal${W.boxSize - n > 1 ? "s" : ""}`); } };
    $("#wkZone").value = zone;
    const sumTxt = `${P.filter(p => box[p.id]).map(p => box[p.id] + "× " + p.name).join(", ") || "No meals picked yet"}${addl ? " + " + W.addons.filter(x => adds[x.id]).map(x => adds[x.id] + "× " + x.name).join(", ") : ""} · ${money2(total)}/week`;
    $("#wkBoxField").value = sumTxt;
    $("#wkFormSum").textContent = "Your box: " + sumTxt;
    store.set("cs_wk_box", box); store.set("cs_wk_adds", adds);
  };
  $("#wkMeals").onclick = e => { const b = e.target.closest("[data-wm]"); if (!b) return; const id = b.dataset.wm, d = +b.dataset.d; if (d > 0 && count() >= W.boxSize) return; box[id] = Math.max(0, (box[id] || 0) + d); if (!box[id]) delete box[id]; draw(); };
  $("#wkAddons").onclick = e => { const b = e.target.closest("[data-wa]"); if (!b) return; const id = b.dataset.wa; adds[id] = Math.max(0, Math.min(20, (adds[id] || 0) + +b.dataset.d)); if (!adds[id]) delete adds[id]; draw(); };
  $("#wkZone").onchange = e => { zone = e.target.value; store.set("cs_wk_zone", zone); draw(); };
  $("#wkClear").onclick = () => { for (const k in box) delete box[k]; draw(); };
  $("#wkSurprise").onclick = () => { for (const k in box) delete box[k]; ["jerk-chicken", "curry-goat", "oxtail", "brown-stew", "curry-chicken", "oxtail-rasta", "jerk-pork", "stew-peas"].slice(0, W.boxSize).forEach(id => box[id] = (box[id] || 0) + 1); draw(); track("weekly_chefs_mix"); };
  draw();
}

/* ── About gallery & FAQ ── */
function renderAbout() {
  const g = [["hero", "Jamaican feast"], ["loaded-patty", "Loaded oxtail patty"], ["interior", "Dining room"], ["truck", "Cool Shade at an outdoor event"], ["rasta-pasta", "Oxtail rasta pasta"], ["catering", "Event buffet"], ["jerk-wrap", "Jerk chicken wrap"], ["meal-oxtail", "Oxtail"], ["meal-curry", "Curried goat"]];
  $("#gallery").innerHTML = g.map(([n, a]) => `<img src="images/${n}.webp" alt="${a}" loading="lazy" data-zoom>`).join("");
  $("#gallery").onclick = e => { const i = e.target.closest("[data-zoom]"); if (!i) return; $("#itemBody").innerHTML = `<img src="${i.src}" alt="${esc(i.alt)}" style="width:100%"><div class="d-b"><p style="margin:0">${esc(i.alt)}</p></div>`; openOverlay("itemDlg"); };
  $("#faqList").innerHTML = D.faq.map(f => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("");
  const ld = document.createElement("script"); ld.type = "application/ld+json";
  ld.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: D.faq.map(f => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) });
  document.head.appendChild(ld);
}

/* ── Forms ── */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
function validate(f) {
  let ok = true;
  $$(".field", f).forEach(fl => { fl.classList.remove("bad"); fl.querySelector(".err-t")?.remove(); });
  $$("input,select,textarea", f).forEach(el => {
    if (el.classList.contains("hp") || el.type === "hidden" || el.type === "checkbox" || el.type === "radio") return;
    let m = "";
    if (el.required && !el.value.trim()) m = "Required";
    else if (el.type === "email" && el.value && !EMAIL.test(el.value)) m = "Enter a valid email";
    else if (el.type === "tel" && el.value && el.value.replace(/\D/g, "").length < 10) m = "Enter a 10-digit phone number";
    else if (el.pattern && el.value && !new RegExp("^(?:" + el.pattern + ")$").test(el.value)) m = el.name === "zip" ? "Enter a 5-digit ZIP code" : "Check this field";
    if (m) { ok = false; const fl = el.closest(".field"); if (fl) { fl.classList.add("bad"); fl.insertAdjacentHTML("beforeend", `<div class="err-t">${m}</div>`); } else el.setCustomValidity(m); }
  });
  if (!ok) $(".bad input,.bad select,.bad textarea", f)?.focus();
  return ok;
}
const FORM_OK = {
  newsletter: `You're on the list! Use code ${S.newsletterCode} for 10% off your first order.`,
  catering: "Thanks! We'll reply with your quote within one business day.",
  wholesale: "Thanks! Our team will send wholesale pricing shortly.",
  contact: "Thanks for your message. We'll get back to you soon.",
  reservation: "Request received. We'll call or text to confirm your table.",
  weekly: "Welcome to the Supper Club! You're on the founding-member list. We'll text or email to confirm your first box. No payment has been taken."
};
function bindForms() {
  const today = (() => { const n = nyNow(); return `${n.y}-${String(n.m).padStart(2, "0")}-${String(n.d).padStart(2, "0")}`; })();
  $$('input[type="date"]').forEach(i => i.min = today);
  let opts = ""; for (let t = 11 * 60; t <= 20 * 60 + 30; t += 30) opts += `<option>${fmtT(t)}</option>`;
  $("#rsTime").innerHTML = opts;
  $$("form[data-form]").forEach(f => f.addEventListener("submit", async e => {
    e.preventDefault();
    const type = f.dataset.form, msg = $(".form-msg", f), btn = $("button", f);
    msg.className = "form-msg"; msg.textContent = "";
    if (!validate(f)) return;
    const fd = new FormData(f);
    if (fd.get("company")) return; // honeypot: silently drop bots
    const data = { type };
    for (const [k, v] of fd) if (k !== "company") data[k] = data[k] ? [].concat(data[k], v) : v;
    btn.disabled = true; const label = btn.textContent; btn.textContent = "Sending…";
    try {
      const r = await fetch("/api/form", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.ok) { msg.className = "form-msg ok"; msg.textContent = FORM_OK[type]; f.reset(); track(type === "newsletter" ? "sign_up" : "generate_lead", { form: type }); if (type === "weekly") track("weekly_signup"); if (type === "catering") track("catering_submit"); }
      else if (r.status === 404 || r.status === 501 || r.status === 405) throw new Error("demo");
      else { msg.className = "form-msg err"; msg.textContent = j.error || "Something went wrong. Please call us at " + S.phone + "."; }
    } catch {
      if (!navigator.onLine) { msg.className = "form-msg err"; msg.textContent = "You're offline, so this wasn't sent. Please try again when you have a signal."; return; }
      msg.className = "form-msg demo";
      msg.textContent = `Preview mode: this form isn't connected to email yet, so nothing was sent.${type === "newsletter" ? " Your code would be " + S.newsletterCode + "." : " Please call " + S.phone + "."}`;
    } finally { btn.disabled = false; btn.textContent = label; }
  }));
}

/* ── Router (hash views) ── */
const VIEWS = $$(".view").map(v => v.dataset.view);
function route() {
  const h = decodeURIComponent(location.hash.slice(1));
  let view = VIEWS.includes(h) ? h : "home", target = null;
  if (IS_APP && view === "home") view = "app"; // the installed app has its own home screen
  if (h && !VIEWS.includes(h)) { const el = document.getElementById(h); const v = el?.closest(".view"); if (v) { view = v.dataset.view; target = el; } }
  $$(".view").forEach(v => v.hidden = v.dataset.view !== view);
  const cur = $(`.view[data-view="${view}"]`); document.title = cur.dataset.title;
  $$("#nav a, .mbar a").forEach(a => { if (a.getAttribute("href") === "#" + (view === "app" ? "home" : view)) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  $("#nav").classList.remove("open"); $("#burger").setAttribute("aria-expanded", "false");
  $$(".overlay:not([hidden])").forEach(o => { if (o.id === "cart" && location.hash === "#menu") closeOverlay(o); });
  if (target) setTimeout(() => target.scrollIntoView({ behavior: "smooth" }), 30); else window.scrollTo(0, 0);
  observeReveal();
  track("page_view", { page_title: document.title, page_location: location.href });
}

/* ── Chrome: header, burger, reveal ── */
let revObs;
function observeReveal() {
  revObs?.disconnect();
  revObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); revObs.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
  $$(".reveal:not(.in)").forEach(el => revObs.observe(el));
}
function bindChrome() {
  const hdr = $("#hdr");
  addEventListener("scroll", () => hdr.classList.toggle("scrolled", scrollY > 10), { passive: true });
  $("#burger").onclick = () => { const o = $("#nav").classList.toggle("open"); $("#burger").setAttribute("aria-expanded", o); };
  addEventListener("hashchange", route);
}


/* ── Home hero slideshow ── */
function heroSlides() {
  const hero = $(".hero"), wrap = $("#heroSlides"); if (!wrap) return;
  const slides = $$(".hs", wrap), dots = $$("#hsDots button"), cap = $("#hsCap"), pauseBtn = $("#hsPause");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, DUR = 6500;
  let i = 0, timer = 0, userPaused = reduce, visible = true;
  const load = s => { const m = $("img", s); if (m && m.dataset.src) { m.srcset = m.dataset.srcset; m.src = m.dataset.src; m.removeAttribute("data-src"); } };
  const preloadRest = () => slides.forEach(load);
  if (document.readyState === "complete") setTimeout(preloadRest, 600); else addEventListener("load", () => setTimeout(preloadRest, 600));
  const sync = () => {
    const play = !userPaused && visible && !document.hidden && !$('.view[data-view="home"]').hidden;
    hero.classList.toggle("playing", play); hero.style.setProperty("--hsd", DUR + "ms");
    clearTimeout(timer); if (play) timer = setTimeout(() => show((i + 1) % slides.length), DUR);
  };
  const show = n => {
    if (n === i) return; load(slides[n]);
    slides.forEach(s => s.classList.remove("off"));
    slides[i].classList.replace("on", "off"); slides[i].setAttribute("aria-hidden", "true");
    i = n; slides[i].classList.add("on"); slides[i].removeAttribute("aria-hidden");
    dots.forEach((d, j) => j === i ? d.setAttribute("aria-current", "true") : d.removeAttribute("aria-current"));
    cap.textContent = slides[i].dataset.cap;
    hero.classList.remove("playing"); void hero.offsetWidth; sync();
  };
  dots.forEach((d, j) => d.onclick = () => show(j));
  const label = () => { pauseBtn.setAttribute("aria-pressed", userPaused); pauseBtn.setAttribute("aria-label", userPaused ? "Play slideshow" : "Pause slideshow"); };
  label();
  pauseBtn.onclick = () => { userPaused = !userPaused; label(); sync(); };
  let x0 = null;
  hero.addEventListener("touchstart", e => x0 = e.touches[0].clientX, { passive: true });
  hero.addEventListener("touchend", e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 50) show((i + (dx < 0 ? 1 : slides.length - 1)) % slides.length); }, { passive: true });
  new IntersectionObserver(es => { visible = es[0].isIntersecting; sync(); }, { threshold: 0.15 }).observe(hero);
  document.addEventListener("visibilitychange", sync); addEventListener("hashchange", () => setTimeout(sync, 50));
  sync();
}

/* ── Boot ── */
renderLinks(); renderHours(); renderOpen(); setInterval(() => { renderOpen(); renderTruck(); }, 60000);
renderHome(); renderApp(); renderMenu(); bindMenu(); renderCatering(); renderFoods(); renderWeekly(); renderAbout();
bindForms(); bindCart(); bindChrome(); saveCart(); route(); if (!IS_APP) heroSlides();
}
