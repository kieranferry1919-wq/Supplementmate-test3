# Going Live: Deploying Supplement Sage – SuppleMate on Vercel + Real Domain + Gemini + Stripe

This project is pre-configured with `vercel.json` (allowing `camera=(self)` for mobile barcode scanning), patched `next@14.2.35`, Gemini Barcode & Vision API (`/api/barcode`), AI Health Consultant Chatbot (`/api/consultant`), and Stripe One-Time Payment Checkout (`/api/stripe/checkout` & `/api/stripe/verify`).

---

## 1. Deploy to Vercel (~60 Seconds)

Unzip `supplemate-vercel-ready.zip`, then run:

```bash
cd supplemate
npx vercel login
npx vercel --prod
```

*(Or push the `supplemate` directory to GitHub and click **Import** at [vercel.com/new](https://vercel.com/new)).*

---

## 2. Connect Your Real Custom Domain (HTTPS Required for Mobile Camera Access!)

Modern mobile browsers (iOS Safari & Android Chrome) strictly require **HTTPS** for `navigator.mediaDevices.getUserMedia` barcode camera access—Vercel automatically provisions SSL for your domain:

1. In **Vercel Dashboard -> Settings -> Domains**, enter your domain (e.g. `supplemate.ai`).
2. Add these DNS records at your registrar:
   - **`A` Record**: Host `@` -> `76.76.21.21`
   - **`CNAME` Record**: Host `www` -> `cname.vercel-dns.com`

---

## 3. Configure Environment Variables (Vercel -> Settings -> Environment Variables)

```env
# Canonical Site & Stripe Return Origin
NEXT_PUBLIC_SITE_URL=https://yourdomain.com

# Google Gemini API (Powers Live Barcode Lookup, Bottle Photo Vision OCR & AI Health Consultant)
# Create a key at: https://aistudio.google.com/apikey
GEMINI_API_KEY=AIzaSy...
GEMINI_MODEL=gemini-2.0-flash

# Stripe One-Time Payment ($29 Lifetime Pro Unlock — mode: "payment")
# Copy from: https://dashboard.stripe.com/apikeys
STRIPE_SECRET_KEY=sk_live_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_ONE_TIME_AMOUNT_CENTS=2900
```

> **Note:** Both the Gemini Barcode/Consultant engine and Stripe One-Time Checkout include safe sandbox preview modes if keys are empty during local testing, and switch automatically to live Google Gemini 2.0 Flash + live `checkout.stripe.com` as soon as you add the keys in Vercel!
