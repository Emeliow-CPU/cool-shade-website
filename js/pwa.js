/* Installable app: offline copy, "add to home screen" help, and alert sign-up.
   Alerts need a few keys on the server (see README, "Phone alerts"). Until then the app says they're coming. */
{
const D = window.CS_DATA;
const $ = s => document.querySelector(s);
const installed = document.documentElement.classList.contains("is-app");
const ua = navigator.userAgent;
const iOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const inSocialApp = /Instagram|FBAN|FBAV|FB_IAB|TikTok|musical_ly|Snapchat/i.test(ua);
const saved = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const track = (n, p) => window.gtag && window.gtag("event", n, p);
const canRun = "serviceWorker" in navigator && (location.protocol === "https:" || /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) && !/claude/.test(location.hostname);

/* ── Offline copy ── */
const swReady = canRun ? navigator.serviceWorker.register("/sw.js").then(() => navigator.serviceWorker.ready).catch(() => null) : Promise.resolve(null);
if (canRun) {
  navigator.serviceWorker.addEventListener("message", e => { if (e.data?.type === "go") location.hash = e.data.hash; });
  if (installed) swReady.then(r => r?.active?.postMessage({ type: "save-images", urls: [...new Set(D.menu.map(i => i.img).filter(Boolean)), "hs-feast-sm.webp", "scene-family-dinner.webp", "catering.webp"].map(i => "/images/" + i) }));
}
const net = () => { $("#offline").hidden = navigator.onLine; };
addEventListener("online", net); addEventListener("offline", net); net();

/* ── Add to home screen ── */
const box = $("#appInstall");
const SHARE = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3m-4 4 4-4 4 4M7 11H5v10h14V11h-2"/></svg>`;
let prompt;
function drawInstall() {
  if (installed) return;
  box.hidden = false;
  if (inSocialApp) box.innerHTML = `<h2>Get the app</h2><p>This page is open inside another app. Open the menu in the corner and choose <b>Open in ${iOS ? "Safari" : "browser"}</b>, then come back to this page to add Cool Shade to your phone.</p>`;
  else if (prompt) {
    box.innerHTML = `<h2>Get the app</h2><p>Add Cool Shade to your home screen. It's free and takes a second.</p><button class="btn gold" type="button">Install Cool Shade</button>`;
    box.querySelector("button").onclick = async () => { const p = prompt; prompt = null; p.prompt(); const c = await p.userChoice; track("app_install_prompt", { outcome: c.outcome }); drawInstall(); };
  } else if (iOS) box.innerHTML = `<h2>Get the app</h2><ol><li>Tap Share ${SHARE} in your browser. In newer Safari it's inside the <b>•••</b> menu.</li><li>Scroll down and tap <b>Add to Home Screen</b>.</li><li>Keep <b>Open as Web App</b> on if you see it, then tap <b>Add</b>.</li></ol>`;
  else box.innerHTML = `<h2>Get the app</h2><p>Open your browser's menu and choose <b>Install app</b> or <b>Add to Home screen</b>.</p>`;
}
addEventListener("beforeinstallprompt", e => { e.preventDefault(); prompt = e; drawInstall(); });
addEventListener("appinstalled", () => { prompt = null; box.innerHTML = `<h2>You're all set</h2><p>Look for the Cool Shade icon on your home screen.</p>`; track("app_installed"); });
drawInstall();

/* ── Alerts ── */
const alertsBox = $("#alerts");
const TOPICS = [
  ["menu", "Weekly menu", "What's on the Supper Club menu"],
  ["cutoff", "Order cutoffs", "A reminder before Supper Club ordering closes"],
  ["truck", "Food truck stops", "Where the truck is serving"],
  ["specials", "Specials", "New dishes and deals"]
];
const canPush = canRun && "PushManager" in window && "Notification" in window;
let key;
const keyBytes = k => Uint8Array.from(atob(k.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
const api = (method, body) => fetch("/api/push", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).then(r => { if (!r.ok) throw new Error("push " + r.status); });

async function subscribe(topics) {
  const reg = await swReady; if (!reg) throw new Error("no service worker");
  const opts = { userVisibleOnly: true, applicationServerKey: keyBytes(key) };
  let sub;
  try { sub = await reg.pushManager.subscribe(opts); }
  catch (e) { // the server's key changed since this phone signed up
    const old = await reg.pushManager.getSubscription(); if (!old) throw e;
    await old.unsubscribe(); sub = await reg.pushManager.subscribe(opts);
  }
  await api("POST", { subscription: sub.toJSON(), topics });
  saved.set("cs_alerts", { topics, endpoint: sub.endpoint, at: Date.now() });
}
async function unsubscribe() {
  const reg = await swReady, sub = await reg?.pushManager.getSubscription();
  if (sub) { await api("DELETE", { endpoint: sub.endpoint }); await sub.unsubscribe(); }
  saved.set("cs_alerts", null);
}
function drawAlerts(note = "", bad = false) {
  const on = canPush && Notification.permission === "granted" ? saved.get("cs_alerts", null) : null;
  const head = `<h2>Alerts</h2>`;
  if (!key) { alertsBox.innerHTML = head + `<p>Coming soon: the weekly menu, order cutoffs, truck stops and specials, right on your phone.</p>`; return; }
  if (!canPush) {
    alertsBox.innerHTML = head + (iOS && !installed ? `<p>Want the weekly menu, truck stops and specials on your phone? Add Cool Shade to your home screen first, then turn on alerts from the app.</p>` : `<p>This browser can't show alerts. Follow us on Instagram for menus and truck stops.</p>`);
    return;
  }
  if (Notification.permission === "denied") { alertsBox.innerHTML = head + `<p>Alerts are blocked for Cool Shade. You can allow them in your phone's notification settings.</p>`; return; }
  alertsBox.innerHTML = head + `<p>${on ? "Alerts are on. Change what you get any time." : "Pick what you want to hear about."}</p>
    <form><div class="topics">${TOPICS.map(([id, n, t]) => `<label><input type="checkbox" value="${id}" ${!on || on.topics.includes(id) ? "checked" : ""}><span>${n}<small>${t}</small></span></label>`).join("")}</div>
    <div class="app-btns"><button class="btn gold">${on ? "Save changes" : "Turn on alerts"}</button>${on ? `<button class="btn ghost" type="button" data-off>Turn off</button>` : ""}</div>
    <p class="form-msg ${bad ? "err" : "ok"}" role="status">${note}</p></form>`;
  const f = alertsBox.querySelector("form"), btns = f.querySelectorAll("button");
  const run = async (fn, done) => {
    btns.forEach(b => b.disabled = true);
    try { await fn(); drawAlerts(done); }
    catch (e) { console.error(e); drawAlerts("That didn't work. Check your signal and try again.", true); }
  };
  f.onsubmit = e => {
    e.preventDefault();
    const topics = [...f.querySelectorAll("input:checked")].map(i => i.value);
    if (!topics.length) return on ? run(unsubscribe, "Alerts are off.") : drawAlerts("Pick at least one.", true);
    run(async () => { if ((await Notification.requestPermission()) !== "granted") return; await subscribe(topics); track("alerts_on", { topics: topics.join(",") }); }, Notification.permission === "granted" ? "Saved." : "");
  };
  const off = f.querySelector("[data-off]"); if (off) off.onclick = () => run(unsubscribe, "Alerts are off.");
}
if (canRun) (async () => {
  alertsBox.hidden = false; drawAlerts();
  try { const r = await fetch("/api/push"); if (r.ok) key = (await r.json()).publicKey; } catch { return; }
  drawAlerts();
  // Phones quietly replace their alert address now and then; re-register so alerts keep arriving.
  const on = saved.get("cs_alerts", null);
  if (key && on && canPush && Notification.permission === "granted") {
    const sub = await (await swReady)?.pushManager.getSubscription();
    if (!sub || sub.endpoint !== on.endpoint || Date.now() - on.at > 7 * 864e5) subscribe(on.topics).catch(console.error);
  }
})();
}
