"use client";

import React, { useState } from "react";
import {
  X,
  Crown,
  CheckCircle2,
  Lock,
  CreditCard,
  ShieldCheck,
  Loader2,
  Sparkles,
} from "lucide-react";

interface StripeProModalProps {
  open: boolean;
  onClose: () => void;
  isPro: boolean;
  onUnlockSuccess: () => void;
}

export default function StripeProModal({
  open,
  onClose,
  isPro,
  onUnlockSuccess,
}: StripeProModalProps) {
  const [loading, setLoading] = useState(false);
  const [sandboxCheckoutStep, setSandboxCheckoutStep] = useState(false);
  const [email, setEmail] = useState("alex@example.com");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!open) return null;

  async function handleStartStripeCheckout() {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Could not initialize Stripe checkout.");
        setLoading(false);
        return;
      }

      // Live Stripe Checkout redirect when STRIPE_SECRET_KEY is configured in Vercel!
      if (data.mode === "stripe_live" && data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }

      // Otherwise open interactive Stripe Test Checkout step for instant sandbox testing
      setSandboxCheckoutStep(true);
    } catch {
      setErrorMsg("Network error initializing Stripe Checkout.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCompleteSandboxPayment(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const sessionId = `demo_cs_paid_${Date.now()}`;
      const verifyRes = await fetch(`/api/stripe/verify?session_id=${sessionId}`);
      const verifyData = await verifyRes.json();
      if (verifyData?.verified) {
        onUnlockSuccess();
        setSandboxCheckoutStep(false);
        onClose();
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-sage-950/70 backdrop-blur-sm p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl rounded-3xl bg-white border border-sage-200 shadow-elevated overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Dark Banner */}
        <div className="bg-sage-950 text-white p-6 sm:p-7 flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 text-xs font-bold mb-2">
              <Crown className="w-3.5 h-3.5 text-amber-400" /> One-Time Lifetime Pass • No Subscription
            </span>
            <h2 className="text-2xl font-extrabold tracking-tight">
              Supplement Sage – SuppleMate Pro
            </h2>
            <p className="text-xs sm:text-sm text-sage-300 mt-1">
              Pay once ($29), own lifetime access to advanced clinical pharmacology, personalized AI
              protocols, and exclusive masterclasses.
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close Pro modal"
            className="p-2 rounded-full bg-sage-800 hover:bg-sage-700 text-sage-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-7 space-y-6">
          {errorMsg && (
            <div className="rounded-2xl bg-rose-50 border border-rose-200 p-3.5 text-xs text-rose-800">
              {errorMsg}
            </div>
          )}

          {isPro ? (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5 text-center space-y-2">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
              <div className="text-lg font-bold text-sage-950">
                SuppleMate Pro Lifetime Access Active!
              </div>
              <p className="text-xs sm:text-sm text-sage-700">
                All advanced barcode lab audits, personalized AI clinical protocol exports, and Pro
                pharmacology masterclasses are unlocked.
              </p>
            </div>
          ) : !sandboxCheckoutStep ? (
            <>
              {/* Value Checklist */}
              <div className="space-y-3">
                {[
                  {
                    title: "Advanced Barcode & Supplement Lab Audits",
                    desc: "Cost-per-effective-gram math, TOTOX fish-oil oxidation benchmarks, heavy metal CoA insights & cheaper USP swaps.",
                  },
                  {
                    title: "Deep Personalized AI Health Consultant Blueprints",
                    desc: "Full individualized morning/meal/evening clinical dosing protocol export tailored to your age, diet, goals & medications.",
                  },
                  {
                    title: "Exclusive Pro Science & Bloodwork Masterclasses",
                    desc: "Unlock 'The Supplement Bloodwork Biomarker Reference Guide' & 'Pharmacist's CYP450 Liver Enzyme Playbook'.",
                  },
                ].map((feat, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3 rounded-2xl bg-sand-50 border border-sage-100 p-3.5"
                  >
                    <Sparkles className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-sm font-bold text-sage-950">{feat.title}</div>
                      <p className="text-xs text-sage-700 mt-0.5 leading-relaxed">{feat.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Price Box */}
              <div className="rounded-2xl border-2 border-sage-900 bg-sand-50 p-4 flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                    Lifetime One-Time Payment
                  </div>
                  <div className="text-xs text-sage-600 mt-0.5">
                    Powered securely by Stripe Checkout • Zero recurring fees
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-extrabold text-sage-950">$29</div>
                  <div className="text-[11px] font-semibold text-sage-500">USD • Once</div>
                </div>
              </div>

              <button
                onClick={handleStartStripeCheckout}
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-sage-900 hover:bg-sage-800 text-white font-bold py-4 px-6 text-sm shadow-md transition"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Connecting to Stripe...
                  </>
                ) : (
                  <>
                    <CreditCard className="w-4 h-4 text-amber-300" /> Pay $29 One-Time with Stripe
                  </>
                )}
              </button>

              <div className="flex items-center justify-center gap-2 text-[11px] text-sage-500">
                <Lock className="w-3.5 h-3.5" /> 256-bit SSL Encrypted • Instant Lifetime Activation
              </div>
            </>
          ) : (
            /* Interactive Stripe Test Checkout Form (when STRIPE_SECRET_KEY is not yet added in .env) */
            <form onSubmit={handleCompleteSandboxPayment} className="space-y-4">
              <div className="rounded-xl bg-indigo-50 border border-indigo-200 px-3.5 py-2.5 text-xs text-indigo-950 flex items-center justify-between">
                <span>
                  <strong>Stripe Checkout (Sandbox Test Mode)</strong> — Add{" "}
                  <code className="font-mono">STRIPE_SECRET_KEY</code> in Vercel to use live{" "}
                  <code className="font-mono">checkout.stripe.com</code>.
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-sage-700 mb-1">Email Receipt</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-sage-300 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-sage-700 mb-1">
                  Test Card Information (Pre-filled Stripe Test Card)
                </label>
                <div className="rounded-xl border border-sage-300 bg-sand-50 px-3.5 py-2.5 font-mono text-xs text-sage-800 flex items-center justify-between">
                  <span>4242 •••• •••• 4242</span>
                  <span>12/29 • CVC 424</span>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSandboxCheckoutStep(false)}
                  className="rounded-xl border border-sage-300 px-4 py-3 text-xs font-semibold text-sage-700"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-5 text-sm shadow-sm transition"
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <ShieldCheck className="w-4 h-4" />
                  )}
                  Complete $29.00 One-Time Payment
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
