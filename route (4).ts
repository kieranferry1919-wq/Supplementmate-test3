import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const secretKey = process.env.STRIPE_SECRET_KEY?.trim();
    const origin =
      req.headers.get("origin") ||
      process.env.NEXT_PUBLIC_SITE_URL ||
      "http://localhost:3000";

    const amountCents = Number(process.env.STRIPE_ONE_TIME_AMOUNT_CENTS || 2900);

    // If STRIPE_SECRET_KEY is configured in Vercel, create a REAL Stripe One-Time Checkout Session!
    if (secretKey && (secretKey.startsWith("sk_test_") || secretKey.startsWith("sk_live_"))) {
      const stripe = new Stripe(secretKey);
      const priceId = process.env.STRIPE_PRICE_ID?.trim();

      const session = await stripe.checkout.sessions.create({
        mode: "payment", // Strictly ONE-TIME payment (not subscription!)
        line_items: priceId
          ? [{ price: priceId, quantity: 1 }]
          : [
              {
                quantity: 1,
                price_data: {
                  currency: "usd",
                  unit_amount: amountCents,
                  product_data: {
                    name: "Supplement Sage – SuppleMate Pro (Lifetime Access)",
                    description:
                      "One-time unlock: Advanced Lab & Cost-Per-Gram Supplement Audits, Unlimited Personalized AI Clinical Blueprints & Exclusive Pharmacology Masterclasses.",
                  },
                },
              },
            ],
        success_url: `${origin.replace(/\/$/, "")}/?payment=success&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${origin.replace(/\/$/, "")}/?payment=cancelled`,
      });

      return NextResponse.json({
        ok: true,
        mode: "stripe_live",
        checkoutUrl: session.url,
        sessionId: session.id,
      });
    }

    // Sandbox / Preview Demo Checkout when STRIPE_SECRET_KEY hasn't been added to .env yet
    return NextResponse.json({
      ok: true,
      mode: "sandbox_demo",
      amountCents,
      currency: "USD",
      message:
        "Stripe Test Preview Mode active (add STRIPE_SECRET_KEY in Vercel Environment Variables to redirect to live checkout.stripe.com).",
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Stripe checkout initialization failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
