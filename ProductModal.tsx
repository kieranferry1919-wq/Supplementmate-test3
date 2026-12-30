"use client";

import React from "react";
import {
  X,
  ShieldCheck,
  AlertTriangle,
  Crown,
  Lock,
  CheckCircle2,
} from "lucide-react";
import { BrandedProduct } from "@/data/products";
import { gradeColors } from "./SupplementModal";

interface ProductModalProps {
  product: BrandedProduct | null;
  onClose: () => void;
  isPro: boolean;
  onOpenProModal: () => void;
  onInspectMonograph: (supplementId: string) => void;
}

export default function ProductModal({
  product,
  onClose,
  isPro,
  onOpenProModal,
  onInspectMonograph,
}: ProductModalProps) {
  if (!product) return null;
  const colors = gradeColors(product.evidenceGrade);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-sage-950/65 backdrop-blur-sm p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white border border-sage-200 shadow-elevated p-6 sm:p-8 space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-sage-100">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className={`px-3 py-1 rounded-full text-xs font-extrabold ${colors.pill}`}>
                GRADE {product.evidenceGrade}
              </span>
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold border ${colors.bg} ${colors.text} ${colors.border}`}
              >
                {product.verdictBadge}
              </span>
              <span className="font-mono text-xs bg-sand-100 text-sage-600 px-2.5 py-1 rounded-full">
                UPC {product.barcode}
              </span>
            </div>
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              {product.brand} • {product.category}
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-sage-950 mt-0.5">
              {product.productName}
            </h2>
            <p className="text-xs text-sage-600 mt-1">
              ${product.retailPriceUSD} ({product.servingsPerContainer} servings) •{" "}
              <strong>{product.thirdPartyCertification}</strong>
            </p>
          </div>

          <button
            onClick={onClose}
            aria-label="Close product review"
            className="p-2 rounded-full bg-sand-100 hover:bg-sage-100 text-sage-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scientific Consensus */}
        <div className={`rounded-2xl p-4 border ${colors.bg} ${colors.border}`}>
          <div className={`text-xs font-bold uppercase tracking-wider mb-1 ${colors.text}`}>
            Evidence-Based Product Review &amp; Scientific Consensus
          </div>
          <p className="text-sm sm:text-base text-sage-950 leading-relaxed font-medium">
            {product.scientificConsensus}
          </p>
        </div>

        {/* Ingredients Breakdown */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-sage-700 mb-3">
            Active Ingredient Efficacy &amp; Clinical Dosage Breakdown
          </h3>
          <div className="space-y-3">
            {product.ingredients.map((ing, i) => (
              <div
                key={i}
                className="rounded-2xl border border-sage-200 bg-sand-50/70 p-4 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-bold text-sm text-sage-950">{ing.name}</span>
                    <span className="text-xs text-sage-600 ml-2">({ing.formUsed})</span>
                  </div>
                  <span
                    className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                      ing.doseStatus === "Clinically Dosed"
                        ? "bg-emerald-100 text-emerald-900"
                        : ing.doseStatus === "Slightly Underdosed"
                        ? "bg-amber-100 text-amber-900"
                        : "bg-rose-100 text-rose-900"
                    }`}
                  >
                    {ing.doseStatus} • Efficacy {ing.efficacyScore}/100
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 gap-2 text-xs bg-white rounded-xl p-2.5 border border-sage-100">
                  <div>
                    <span className="text-sage-500">Product Serving: </span>
                    <strong className="text-sage-950">{ing.amountPerServing}</strong>
                  </div>
                  <div>
                    <span className="text-sage-500">Clinical Study Dose: </span>
                    <strong className="text-emerald-800">{ing.clinicalBenchmarkDose}</strong>
                  </div>
                </div>

                <p className="text-xs text-sage-800 leading-relaxed">{ing.scienceSummary}</p>
                <p className="text-xs text-amber-900 flex items-start gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                  <span>{ing.safetyNote}</span>
                </p>

                {ing.linkedSupplementId && (
                  <button
                    onClick={() => {
                      onClose();
                      onInspectMonograph(ing.linkedSupplementId!);
                    }}
                    className="text-xs font-bold text-emerald-700 hover:underline inline-flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> View Full Ingredient Monograph &rarr;
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Drug Interactions */}
        <div className="rounded-2xl bg-amber-50/70 border border-amber-200 p-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-amber-900 flex items-center gap-1.5 mb-1.5">
            <AlertTriangle className="w-4 h-4 text-amber-600" /> Safety &amp; Drug Interactions
          </h4>
          <ul className="space-y-1 text-xs text-sage-900">
            {product.drugInteractionWarnings.map((w, i) => (
              <li key={i}>• {w}</li>
            ))}
          </ul>
        </div>

        {/* Pro Advanced Lab & Cost Audit */}
        <div className="rounded-2xl bg-sage-950 text-white p-5">
          <div className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5 mb-2">
            <Crown className="w-4 h-4 text-amber-400" /> SuppleMate Pro Advanced Lab &amp; Value
            Analysis
          </div>
          {isPro ? (
            <p className="text-xs sm:text-sm text-sage-100 leading-relaxed">
              {product.advancedProInsight}
            </p>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-sage-300">
                Unlock deep bioavailability math, oxidation/purity CoA audits, and lower-cost USP
                swaps with SuppleMate Pro.
              </p>
              <button
                onClick={() => {
                  onClose();
                  onOpenProModal();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-sage-950 font-bold text-xs px-4 py-2.5 shrink-0"
              >
                <Lock className="w-3.5 h-3.5" /> Unlock Pro ($29)
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
