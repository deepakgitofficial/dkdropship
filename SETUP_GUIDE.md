# Setup Guide — Accounts, Keys & Local Configuration

This guide walks through creating every account this project needs, and
where each resulting value goes in `.env.local`. Copy `.env.example` to
`.env.local` first:

```bash
cp .env.example .env.local
```

Never commit `.env.local` — it's already in `.gitignore`.

---

## 1. MongoDB (database) — `MONGODB_URI`

1. Go to [mongodb.com/cloud/atlas/register](https://www.mongodb.com/cloud/atlas/register) and create a free account.
2. Create a **free M0 cluster** (Atlas → Build a Database → M0 Free).
3. **Database Access** → Add New Database User → set a username/password (save these).
4. **Network Access** → Add IP Address:
   - For local dev, "Add Current IP Address" is enough.
   - For Vercel deployment, add `0.0.0.0/0` (allow from anywhere) since Vercel's serverless functions don't have static IPs, or use Atlas's Vercel integration for scoped access.
5. **Database** → Connect → Drivers → copy the connection string. It looks like:
   ```
   mongodb+srv://<username>:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority
   ```
6. Paste it into `.env.local` as `MONGODB_URI`, adding your database name before the `?`:
   ```
   MONGODB_URI=mongodb+srv://myuser:mypassword@cluster0.xxxxx.mongodb.net/dropship?retryWrites=true&w=majority
   ```
7. Verify locally: `npm run dev`, then visit `http://localhost:3000/api/health` — it should return `{"status":"ok","db":"connected"}`.

---

## 2. Auth.js / NextAuth — `AUTH_SECRET`, Google OAuth

### AUTH_SECRET
Generate a secret used to sign session tokens:
```bash
npx auth secret
```
This writes `AUTH_SECRET` directly into `.env.local` for you. Alternatively generate manually:
```bash
openssl rand -base64 32
```

### Google OAuth (for "Login with Google")
1. Go to [console.cloud.google.com](https://console.cloud.google.com/).
2. Create a new project (or select an existing one).
3. **APIs & Services → OAuth consent screen** → configure as "External", add your app name and support email.
4. **APIs & Services → Credentials → Create Credentials → OAuth client ID**.
   - Application type: **Web application**
   - Authorized redirect URIs:
     - `http://localhost:3000/api/auth/callback/google` (local dev)
     - `https://yourdomain.com/api/auth/callback/google` (production)
5. Copy the **Client ID** and **Client Secret** into:
   ```
   GOOGLE_CLIENT_ID=...
   GOOGLE_CLIENT_SECRET=...
   ```

---

## 3. Cloudinary (product images, banners) — `CLOUDINARY_*`

1. Sign up at [cloudinary.com](https://cloudinary.com/users/register/free) (free tier is generous for dev/small stores).
2. Your **Dashboard** homepage shows the three values you need directly:
   - Cloud Name
   - API Key
   - API Secret
3. Add them to `.env.local`:
   ```
   CLOUDINARY_CLOUD_NAME=your-cloud-name
   CLOUDINARY_API_KEY=123456789012345
   CLOUDINARY_API_SECRET=your-api-secret
   ```
4. This project uploads via the Cloudinary Node SDK (server-side only — the
   API secret should never reach the browser), using the helper at
   `src/lib/cloudinary/index.ts`.
5. Optional: create an upload preset (Settings → Upload → Upload presets) if
   you later want unsigned client-side uploads; not required for the
   server-side flow used here.

---

## 4. Razorpay (payments) — `RAZORPAY_*`

1. Sign up at [dashboard.razorpay.com/signup](https://dashboard.razorpay.com/signup).
2. Complete KYC/business details later for live payments — for development,
   **Test Mode** works immediately with no KYC.
3. In the dashboard, toggle to **Test Mode** (top right), then go to
   **Settings → API Keys → Generate Test Key**.
4. Copy the Key Id and Key Secret:
   ```
   RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxx
   RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxx
   ```
5. **Webhook setup** (for order status / refund updates):
   - Dashboard → **Settings → Webhooks → Add New Webhook**.
   - URL: `https://yourdomain.com/api/webhooks/razorpay` (create this route
     when you build Phase 10 — Payment Integration).
   - Select events: `payment.captured`, `payment.failed`, `refund.processed`.
   - Set a webhook secret and copy it into:
     ```
     RAZORPAY_WEBHOOK_SECRET=your-webhook-secret
     ```
   - `src/lib/razorpay/index.ts` already includes `verifyWebhookSignature()`
     to validate incoming webhook payloads against this secret.
6. Use Razorpay's [published test card/UPI details](https://razorpay.com/docs/payments/payments/test-card-upi-details/) to simulate payments in Test Mode.

---

## 5. Resend (transactional email) — `RESEND_API_KEY`, `EMAIL_FROM`

1. Sign up at [resend.com](https://resend.com/signup).
2. **Domains** → Add Domain → follow the DNS records (SPF/DKIM) they give
   you and add them at your domain registrar. Verification can take a few
   minutes to a few hours.
   - For quick local testing without a verified domain, Resend provides a
     sandbox sender you can use before your domain is verified — check the
     dashboard's onboarding step for the current sandbox address.
3. **API Keys** → Create API Key → copy it:
   ```
   RESEND_API_KEY=re_xxxxxxxxxxxxxxxxxxxxxxxxxxxx
   EMAIL_FROM="Your Store <orders@yourdomain.com>"
   ```
4. `src/lib/email/index.ts` exposes a single `sendEmail()` helper used by
   every transactional email (signup, order confirmation, shipment, etc.)
   built in later phases.

---

## 6. WhatsApp Business API (future-ready, optional for now)

Only needed when you build the notifications feature in a later phase.

1. Create a [Meta for Developers](https://developers.facebook.com/) account.
2. Create an app → add the **WhatsApp** product.
3. From the WhatsApp → API Setup page, copy:
   ```
   WHATSAPP_PHONE_NUMBER_ID=...
   WHATSAPP_ACCESS_TOKEN=...
   ```
4. These are placeholders in `.env.example` for now — no code consumes them
   yet; they'll be wired up when the WhatsApp notification feature is built.

---

## 7. Rate limiting in production (optional but recommended) — Upstash Redis

The scaffold ships with an **in-memory** rate limiter
(`src/lib/rate-limit/index.ts`) that's fine for local development, but on
Vercel each request can hit a different serverless instance, so in-memory
counters won't be shared. For production:

1. Sign up at [upstash.com](https://upstash.com/) (free tier available).
2. Create a **Redis** database (choose a region close to your Vercel deployment).
3. Copy the REST URL and token from the database's "REST API" tab:
   ```
   UPSTASH_REDIS_REST_URL=https://xxxxx.upstash.io
   UPSTASH_REDIS_REST_TOKEN=xxxxxxxxxxxxxxxxxxxxx
   ```
4. Install the packages when you're ready to switch:
   ```bash
   npm install @upstash/redis @upstash/ratelimit
   ```
5. Swap the implementation inside `src/lib/rate-limit/index.ts` — the rest
   of the app calls `rateLimit(identifier, options)` and doesn't need to
   change.

---

## 8. Deployment — Vercel

1. Push this repo to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository.
3. In **Project Settings → Environment Variables**, add every key from
   `.env.local` (Production and Preview environments).
4. Update the OAuth redirect URI, Razorpay webhook URL, and Resend sender
   domain to use your production domain once it's live.
5. Deploy. Vercel builds with `npm run build` and serves the app on the
   Edge/Node runtime automatically.

---

## Quick reference — where each key is used in code

| Service    | Env vars                                                              | Code location                  |
| ---------- | ----------------------------------------------------------------------| ------------------------------- |
| MongoDB    | `MONGODB_URI`                                                          | `src/lib/db/connect.ts`         |
| Auth.js    | `AUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`               | `src/lib/auth/auth.ts`          |
| Cloudinary | `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`  | `src/lib/cloudinary/index.ts`   |
| Razorpay   | `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`     | `src/lib/razorpay/index.ts`     |
| Resend     | `RESEND_API_KEY`, `EMAIL_FROM`                                         | `src/lib/email/index.ts`        |
| WhatsApp   | `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_ACCESS_TOKEN`                     | (wired up in a later phase)     |
| Upstash    | `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`                    | `src/lib/rate-limit/index.ts`   |

---

## Checklist before moving to Phase 2

- [ ] `npm run dev` starts without errors
- [ ] `/api/health` returns `db: "connected"`
- [ ] `npx auth secret` has been run (or `AUTH_SECRET` set manually)
- [ ] Google OAuth client created with correct redirect URI
- [ ] Cloudinary cloud name/key/secret in `.env.local`
- [ ] Razorpay **test** keys in `.env.local`
- [ ] Resend API key in `.env.local` (domain verification can happen later)
