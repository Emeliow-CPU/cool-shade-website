# Cool Shade Restaurant & Catering website

A fast, mobile-first website for Cool Shade (388 Blue Hill Ave, Boston): menu with online
ordering and cart, Stripe checkout, catering packages with a price builder, the Cool Shade Supper Club (weekly fresh meal subscription, founding-member signup), Cool Shade Foods
(packaged hot / chilled / frozen meals) with a wholesale form, story and gallery, contact,
table requests, FAQ and newsletter.

No framework or build step: plain HTML, CSS and JavaScript, plus three small serverless
functions in `/api` that run on Vercel.

## Files

| Path | What it is |
|---|---|
| `index.html` | Page structure, SEO tags, Restaurant/LocalBusiness JSON-LD |
| `js/data.js` | **All content**: menu, prices, options, hours, specials, catering packages, products, FAQ, reviews, links |
| `js/app.js` | Rendering, page routing, cart, checkout, forms, open/closed badge, analytics |
| `css/styles.css` | All styling (brand colors at the top) |
| `api/checkout.js` | Prices the cart on the server and starts Stripe Checkout |
| `api/stripe-webhook.js` | After payment, emails the kitchen ticket and the customer confirmation |
| `api/form.js` | Catering, wholesale, contact, table request and newsletter forms → email + auto-reply |
| `api/push.js`, `api/push-send.js` | Phone alerts: sign-ups and sending |
| `js/pwa.js`, `sw.js`, `manifest.webmanifest`, `icons/` | The installable app: install help, offline copy, alerts, icons |
| `send-alert.html` | Staff page for sending an alert |
| `images/` | Optimized WebP photos, logo, Open Graph image |

## Edit the menu, prices or hours

Open `js/data.js`, change the text, save, and redeploy (or push to GitHub if connected to
Vercel, which redeploys automatically). Prices are in cents: `1499` = $14.99.

- Add a dish: copy an item in `menu`, give it a new unique `id`, set `cat` to a category id.
- Mark a dish signature (`signature: true`) to show it on the home page; add `img` for a photo.
- Hours: `["11:00", "21:00"]` in 24-hour time, `null` for closed. The open/closed badge,
  pickup time slots and Google structured data all update from this.
- Specials banner: edit `specials`, or empty the list to hide it.
- Real reviews: paste them into `reviews` (until then, "review us" cards show instead).
- Remove the yellow "Preview site" bar: set `previewNotice: ""`.
- Everything marked `[REPLACE]` is a placeholder.

## Go live on Vercel

1. Create a free account at vercel.com and import this folder (via GitHub or `npx vercel`).
2. Add environment variables from `.env.example` in Project → Settings → Environment Variables.
3. Point `coolshaderestaurant.com` at Vercel (Project → Domains).

### Services to connect

| Feature | Service | What's needed |
|---|---|---|
| Online payments | Stripe | `STRIPE_SECRET_KEY`, and a webhook to `/api/stripe-webhook` (event `checkout.session.completed`) → `STRIPE_WEBHOOK_SECRET` |
| Form + order emails | Resend | `RESEND_API_KEY`, verified sending domain, `EMAIL_FROM`, `OWNER_EMAIL`, `ORDERS_EMAIL` |
| Newsletter list | Resend Audiences (optional) | `RESEND_AUDIENCE_ID`; create the `COOLSHADE10` coupon in Stripe → Products → Coupons |
| Analytics | Google Analytics 4 | Put the `G-…` ID in `site.ga4Id` in `js/data.js` |
| Delivery apps | Ordering page, Grubhub | Links in `site.orderOnline` and `site.delivery` |

Until Stripe and Resend are connected, checkout and forms run in an honest **preview mode**:
they show what would happen and tell the visitor nothing was charged or sent.

Analytics events: `call`, `order_start`, `add_to_cart`, `begin_checkout`, `purchase`,
`catering_submit`, `generate_lead`, `sign_up`, `directions`, `third_party_order`.

## The app

The site is also an app people add to their home screen, with no app store. It opens to its own
home screen, which anyone can see at `/#app` (use that address for a QR code).

- **The three big buttons** (Order now, Supper Club, Catering) are set in `site.app` in `js/data.js`.
  Paste the Clover or GoPrep link there when it's ready. Clover should also replace `site.orderOnline`,
  which the cart uses.
- **Food truck stops**: add them to `truckStops` in `js/data.js`. Past stops hide themselves.
- **Offline**: the menu, hours and info are saved on the phone. Edits show up the next time the
  phone has a signal; there is no version number to change.

### Phone alerts

Until these are set, the app says alerts are coming soon.

1. In Vercel, open Storage, add **Upstash for Redis** (free tier) and connect it to this project.
2. Run `npm install && npm run push:keys` once and save the two keys as `VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY`.
3. Set `VAPID_SUBJECT` (a `mailto:` address) and `PUSH_ADMIN_KEY` (a staff password, 16+ characters), then redeploy.
4. Staff send alerts at `/send-alert.html`.

On iPhone, alerts work only after the app is added to the home screen (iOS 16.4 or later).

## Spam protection

Every form has a hidden honeypot field; bots that fill it are silently dropped. The server
validates all input and re-prices orders from `js/data.js`, so prices can't be altered in the
browser. If spam becomes a problem, add Cloudflare Turnstile to the forms.

## Notes

- Photos: food box and meal images come from the Cool Shade Foods packaging work; the hero,
  catering, interior, patties and drinks photos are AI-generated placeholders. Swap in real
  photos with the same file names (WebP, ~1600px wide for the hero).
- Address coordinates in `index.html` and `data.js` are approximate; confirm in Google Maps.
- Tax rate is set to 7% (MA 6.25% + Boston 0.75% local meals tax); confirm with your accountant.
