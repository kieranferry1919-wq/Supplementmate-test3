import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const sessionId = req.nextUrl.searchParams.get("session_id") || "";
  if (!sessionId) {
    return NextResponse.json({ verified: false, error: "Missing session_id" }, { status: 400 });
  }

  // Verify real Stripe Checkout session when STRIPE_SECRET_KEY is configured
  const secretKey = process.env.STRIPE_SECRET_KEY?.trim();
  if (
    secretKey &&
    (secretKey.startsWith("sk_test_") || secretKey.startsWith("sk_live_")) &&
    sessionId.startsWith("cs_")
  ) {
    try {
      const stripe = new Stripe(secretKey);
      const session = await stripe.checkout.sessions.retrieve(sessionId);
      const paid = session.payment_status === "paid";
      return NextResponse.json({
        verified: paid,
        mode: "stripe_live",
        customerEmail: session.customer_details?.email || null,
        amountTotal: session.amount_total,
      });
    } catch {
      return NextResponse.json({ verified: false }, { status: 400 });
    }
  }

  // Sandbox demo verification token
  if (sessionId.startsWith("demo_cs_paid_")) {
    return NextResponse.json({
      verified: true,
      mode: "sandbox_demo",
      amountTotal: 2900,
    });
  }

  return NextResponse.json({ verified: false });
}
