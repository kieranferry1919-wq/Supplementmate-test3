"use client";

import React, { useEffect, useState } from "react";
import {
  X,
  Globe,
  Rocket,
  CheckCircle2,
  Copy,
  Check,
  Server,
  Lock,
} from "lucide-react";

interface DomainDeployModalProps {
  open: boolean;
  onClose: () => void;
}

export default function DomainDeployModal({ open, onClose }: DomainDeployModalProps) {
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);
  const [apiHealth, setApiHealth] = useState<{
    provider: string;
    monographsLoaded: number;
  } | null>(null);

  useEffect(() => {
    if (!open) return;
    fetch("/api/analyze")
      .then((r) => r.json())
      .then((d) => {
        if (d?.ok) setApiHealth(d);
      })
      .catch(() => {});
  }, [open]);

  if (!open) return null;

  function copyText(key: string, text: string) {
    navigator.clipboard?.writeText(text);
    setCopiedCmd(key);
    setTimeout(() => setCopiedCmd(null), 2000);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-sage-950/65 backdrop-blur-sm p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white border border-sage-200 shadow-elevated p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-sage-100">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold mb-2">
              <Rocket className="w-3.5 h-3.5" /> Vercel + Custom Domain + Stripe + Gemini Ready
            </div>
            <h2 className="text-2xl font-bold text-sage-950">
              Go Live on Vercel With Your Real Domain
            </h2>
            <p className="text-sm text-sage-700 mt-1">
              Packaged with <code className="font-mono text-xs bg-sand-100 px-1.5 py-0.5 rounded">vercel.json</code> (including <code className="font-mono text-xs bg-sand-100 px-1.5 py-0.5 rounded">camera=(self)</code> for mobile barcode scanning), Gemini Vision barcode API, and Stripe one-time checkout.
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-full bg-sand-100 hover:bg-sage-100 text-sage-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live API Status */}
        <div className="my-5 rounded-2xl bg-sand-50 border border-sage-200 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Server className="w-5 h-5 text-emerald-600" />
            <div className="text-xs sm:text-sm">
              <span className="font-bold text-sage-950">Serverless Clinical API Status: </span>
              <span className="text-emerald-700 font-semibold">
                Online ({apiHealth ? `${apiHealth.monographsLoaded} monographs, engine: ${apiHealth.provider}` : "Ready"})
              </span>
            </div>
          </div>
          <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900">
            Production Verified
          </span>
        </div>

        {/* 3 Step Guide */}
        <div className="space-y-5 text-sm">
          {/* Step 1 */}
          <div className="rounded-2xl border border-sage-200 p-4">
            <div className="font-bold text-sage-950 flex items-center gap-2 mb-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Step 1: Deploy to Vercel (CLI or GitHub Import)
            </div>
            <p className="text-xs text-sage-700 mb-3">
              Push the <code className="font-mono">supplemate</code> folder to GitHub and import in Vercel—or run directly:
            </p>
            <div className="flex items-center justify-between gap-2 rounded-xl bg-sage-950 text-sage-50 px-4 py-3 font-mono text-xs">
              <span>npx vercel --prod</span>
              <button
                onClick={() => copyText("cli", "npx vercel --prod")}
                className="inline-flex items-center gap-1 text-emerald-300 hover:text-white"
              >
                {copiedCmd === "cli" ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copiedCmd === "cli" ? "Copied" : "Copy"}
              </button>
            </div>
          </div>

          {/* Step 2 */}
          <div className="rounded-2xl border border-sage-200 p-4">
            <div className="font-bold text-sage-950 flex items-center gap-2 mb-2">
              <Globe className="w-4 h-4 text-sky-600" />
              Step 2: Connect Your Real Custom Domain (HTTPS Required for Camera!)
            </div>
            <p className="text-xs text-sage-700 mb-3">
              In <strong>Vercel Dashboard &rarr; Settings &rarr; Domains</strong>, add your domain, then configure DNS at your registrar:
            </p>
            <div className="overflow-x-auto rounded-xl border border-sage-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-sand-100 text-sage-800 font-bold">
                  <tr>
                    <th className="p-2.5">Type</th>
                    <th className="p-2.5">Host / Name</th>
                    <th className="p-2.5">Value / Target</th>
                    <th className="p-2.5">Purpose</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sage-100 font-mono">
                  <tr>
                    <td className="p-2.5 font-bold text-sage-950">A</td>
                    <td className="p-2.5">@</td>
                    <td className="p-2.5 text-emerald-800">76.76.21.21</td>
                    <td className="p-2.5 font-sans text-sage-600">Apex SSL + Mobile Camera API</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-bold text-sage-950">CNAME</td>
                    <td className="p-2.5">www</td>
                    <td className="p-2.5 text-emerald-800">cname.vercel-dns.com</td>
                    <td className="p-2.5 font-sans text-sage-600">WWW Redirect</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Step 3 */}
          <div className="rounded-2xl border border-sage-200 p-4">
            <div className="font-bold text-sage-950 flex items-center gap-2 mb-2">
              <Lock className="w-4 h-4 text-amber-600" />
              Step 3: Vercel Environment Variables (Gemini API + Stripe One-Time Payment)
            </div>
            <div className="rounded-xl bg-sand-50 border border-sage-200 p-3 font-mono text-xs text-sage-900 space-y-1">
              <div>NEXT_PUBLIC_SITE_URL=https://yourdomain.com</div>
              <div>GEMINI_API_KEY=AIza... <span className="text-sage-500"># Live Gemini Barcode &amp; Bottle Vision + AI Consultant</span></div>
              <div>STRIPE_SECRET_KEY=sk_live_... <span className="text-sage-500"># Live $29 One-Time Stripe Checkout</span></div>
              <div>NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
