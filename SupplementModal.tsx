"use client";

import React from "react";
import {
  X,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock,
  FlaskConical,
  Plus,
  Check,
  Activity,
  DollarSign,
  Stethoscope,
} from "lucide-react";
import { Supplement, MEDICATION_OPTIONS } from "@/data/supplements";

interface SupplementModalProps {
  supplement: Supplement | null;
  onClose: () => void;
  inStack: boolean;
  onToggleStack: (id: string) => void;
}

export function gradeColors(grade: Supplement["evidenceGrade"]) {
  switch (grade) {
    case "A":
      return {
        bg: "bg-emerald-50",
        text: "text-emerald-800",
        border: "border-emerald-200",
        pill: "bg-emerald-600 text-white",
      };
    case "B":
      return {
        bg: "bg-sky-50",
        text: "text-sky-800",
        border: "border-sky-200",
        pill: "bg-sky-600 text-white",
      };
    case "C":
      return {
        bg: "bg-amber-50",
        text: "text-amber-800",
        border: "border-amber-200",
        pill: "bg-amber-500 text-white",
      };
    case "D":
      return {
        bg: "bg-rose-50",
        text: "text-rose-800",
        border: "border-rose-200",
        pill: "bg-rose-600 text-white",
      };
  }
}

export default function SupplementModal({
  supplement,
  onClose,
  inStack,
  onToggleStack,
}: SupplementModalProps) {
  if (!supplement) return null;

  const colors = gradeColors(supplement.evidenceGrade);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-sage-950/60 backdrop-blur-sm p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white border border-sage-200 shadow-elevated p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-sage-100">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className={`px-3 py-1 rounded-full text-xs font-bold tracking-wide ${colors.pill}`}>
                GRADE {supplement.evidenceGrade} EVIDENCE
              </span>
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold border ${colors.bg} ${colors.text} ${colors.border}`}
              >
                {supplement.worthVerdict}
              </span>
              <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-sand-100 text-sage-800">
                {supplement.category}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-sage-950 tracking-tight">
              {supplement.name}
            </h2>
            <p className="text-sm text-sage-700 mt-1">{supplement.subtitle}</p>
          </div>

          <button
            onClick={onClose}
            aria-label="Close monograph"
            className="p-2 rounded-full bg-sand-100 hover:bg-sage-100 text-sage-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quantitative Score Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-6">
          <div className="rounded-2xl bg-sand-50 border border-sage-100 p-3.5">
            <div className="text-xs font-medium text-sage-600 flex items-center gap-1">
              <Activity className="w-3.5 h-3.5 text-sage-600" /> Worth-It Score
            </div>
            <div className="text-2xl font-bold text-sage-950 mt-1">
              {supplement.worthScore}
              <span className="text-sm font-normal text-sage-500">/100</span>
            </div>
          </div>

          <div className="rounded-2xl bg-sand-50 border border-sage-100 p-3.5">
            <div className="text-xs font-medium text-sage-600 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Safety Rating
            </div>
            <div className="text-2xl font-bold text-sage-950 mt-1">
              {supplement.safetyScore}
              <span className="text-sm font-normal text-sage-500">/100</span>
            </div>
          </div>

          <div className="rounded-2xl bg-sand-50 border border-sage-100 p-3.5">
            <div className="text-xs font-medium text-sage-600 flex items-center gap-1">
              <FlaskConical className="w-3.5 h-3.5 text-sky-600" /> Human Studies
            </div>
            <div className="text-2xl font-bold text-sage-950 mt-1">
              {supplement.humanTrialsCount > 0 ? `${supplement.humanTrialsCount}+` : "0"}
            </div>
          </div>

          <div className="rounded-2xl bg-sand-50 border border-sage-100 p-3.5">
            <div className="text-xs font-medium text-sage-600 flex items-center gap-1">
              <DollarSign className="w-3.5 h-3.5 text-amber-600" /> Avg Monthly Cost
            </div>
            <div className="text-2xl font-bold text-sage-950 mt-1">
              ${supplement.monthlyCostUSD}
              <span className="text-sm font-normal text-sage-500">/mo</span>
            </div>
          </div>
        </div>

        {/* Bottom-line Verdict */}
        <div className={`rounded-2xl p-4 border ${colors.bg} ${colors.border} mb-6`}>
          <div className={`text-xs font-bold uppercase tracking-wider mb-1 ${colors.text}`}>
            Clinical Bottom Line
          </div>
          <p className="text-sm sm:text-base text-sage-950 leading-relaxed font-medium">
            {supplement.tldr}
          </p>
        </div>

        {/* Human Clinical Outcomes */}
        <div className="mb-6">
          <h3 className="text-sm font-bold uppercase tracking-wider text-sage-700 mb-3">
            Measured Human Outcomes & Effect Magnitude
          </h3>
          <div className="space-y-3">
            {supplement.outcomes.map((outcome, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-sage-100 bg-sand-50/70 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <span className="font-semibold text-sm text-sage-950">
                    {outcome.condition}
                  </span>
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                      outcome.effectMagnitude === "Strong"
                        ? "bg-emerald-100 text-emerald-800"
                        : outcome.effectMagnitude === "Moderate"
                        ? "bg-sky-100 text-sky-800"
                        : outcome.effectMagnitude === "Modest"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-rose-100 text-rose-800"
                    }`}
                  >
                    {outcome.effectMagnitude} Effect ({outcome.score}/100)
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-sage-100 overflow-hidden mb-2">
                  <div
                    className={`h-full rounded-full ${
                      outcome.score >= 80
                        ? "bg-emerald-600"
                        : outcome.score >= 65
                        ? "bg-sky-600"
                        : outcome.score >= 40
                        ? "bg-amber-500"
                        : "bg-rose-500"
                    }`}
                    style={{ width: `${Math.max(6, outcome.score)}%` }}
                  />
                </div>
                <p className="text-xs text-sage-700 leading-relaxed">
                  {outcome.trialSummary}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Who Benefits vs Who Should Skip */}
        <div className="grid sm:grid-cols-2 gap-4 mb-6">
          <div className="rounded-2xl border border-emerald-200/70 bg-emerald-50/40 p-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-900 flex items-center gap-1.5 mb-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Who Benefits Most
            </h4>
            <ul className="space-y-1.5 text-xs sm:text-sm text-sage-900">
              {supplement.whoBenefitsMost.map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-emerald-600 font-bold mt-0.5">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-rose-200/70 bg-rose-50/40 p-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-rose-900 flex items-center gap-1.5 mb-2.5">
              <XCircle className="w-4 h-4 text-rose-600" /> Who Should Skip / Avoid
            </h4>
            <ul className="space-y-1.5 text-xs sm:text-sm text-sage-900">
              {supplement.whoShouldSkip.map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-rose-600 font-bold mt-0.5">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Dosing, Bioavailability & Timing */}
        <div className="rounded-2xl border border-sage-200 bg-white p-5 mb-6 space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-sage-800 flex items-center gap-2">
            <Clock className="w-4 h-4 text-sage-600" /> Clinical Dosing & Bioavailability Guide
          </h3>
          <div className="grid sm:grid-cols-2 gap-4 text-sm">
            <div>
              <div className="text-xs font-semibold text-sage-500 uppercase">Optimal Evidence Dose</div>
              <div className="font-semibold text-sage-950 mt-0.5">{supplement.optimalDose}</div>
            </div>
            <div>
              <div className="text-xs font-semibold text-sage-500 uppercase">Timing & Upper Safe Limit</div>
              <div className="font-medium text-sage-900 mt-0.5">{supplement.timingDetail}</div>
              <div className="text-xs text-sage-600 mt-1">UL: {supplement.upperLimit}</div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 pt-3 border-t border-sage-100 text-xs sm:text-sm">
            <div>
              <span className="font-bold text-emerald-800">Buy These Forms: </span>
              <span className="text-sage-800">{supplement.bestForms.join(" • ")}</span>
            </div>
            <div>
              <span className="font-bold text-rose-800">Avoid On Labels: </span>
              <span className="text-sage-800">{supplement.formsToAvoid.join(" • ")}</span>
            </div>
          </div>

          {supplement.biomarkerToTest && (
            <div className="pt-3 border-t border-sage-100 flex items-start gap-2 text-xs sm:text-sm text-sage-800">
              <Stethoscope className="w-4 h-4 text-sage-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-sage-950">Recommended Blood Test: </span>
                {supplement.biomarkerToTest}
              </div>
            </div>
          )}
        </div>

        {/* Safety, Side Effects & Medication Watch */}
        <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4 mb-6">
          <h4 className="text-xs font-bold uppercase tracking-wider text-amber-900 flex items-center gap-1.5 mb-2">
            <AlertTriangle className="w-4 h-4 text-amber-600" /> Safety Watch, Side Effects & Drug Interactions
          </h4>
          <ul className="space-y-1.5 text-xs sm:text-sm text-sage-900 mb-3">
            {supplement.sideEffects.map((se, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-amber-700 font-bold">•</span>
                <span>{se}</span>
              </li>
            ))}
          </ul>
          {supplement.medicationFlags.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-amber-200/70">
              <span className="text-xs font-bold text-amber-900 mr-1">
                Screen Carefully With:
              </span>
              {supplement.medicationFlags.map((medId) => {
                const med = MEDICATION_OPTIONS.find((m) => m.id === medId);
                return (
                  <span
                    key={medId}
                    className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-white border border-amber-300 text-amber-900"
                  >
                    {med ? med.label : medId}
                  </span>
                );
              })}
            </div>
          )}
        </div>

        {/* Citation Footer + CTA */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-sage-100">
          <p className="text-xs text-sage-600 italic max-w-md">
            Research Note: {supplement.keyCitationNote}
          </p>
          <button
            onClick={() => onToggleStack(supplement.id)}
            className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold transition shrink-0 ${
              inStack
                ? "bg-sage-100 text-sage-900 hover:bg-sage-200"
                : "bg-sage-900 text-white hover:bg-sage-800 shadow-sm"
            }`}
          >
            {inStack ? (
              <>
                <Check className="w-4 h-4 text-emerald-700" /> In My Daily Stack
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" /> Add to Stack & Safety Check
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
