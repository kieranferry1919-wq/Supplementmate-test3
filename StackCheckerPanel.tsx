"use client";

import React, { useMemo } from "react";
import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Sparkles,
  Trash2,
  Sun,
  Utensils,
  Moon,
  Pill,
  Scissors,
  Plus,
} from "lucide-react";
import { SUPPLEMENTS, MEDICATION_OPTIONS } from "@/data/supplements";
import { evaluateStack } from "@/lib/clinicalEngine";
import { gradeColors } from "./SupplementModal";

interface StackCheckerPanelProps {
  stackIds: string[];
  onToggleStack: (id: string) => void;
  onSetStack: (ids: string[]) => void;
  medicationIds: string[];
  onToggleMedication: (id: string) => void;
  onInspectSupplement: (id: string) => void;
}

export default function StackCheckerPanel({
  stackIds,
  onToggleStack,
  onSetStack,
  medicationIds,
  onToggleMedication,
  onInspectSupplement,
}: StackCheckerPanelProps) {
  const evaluation = useMemo(
    () => evaluateStack(stackIds, medicationIds),
    [stackIds, medicationIds]
  );

  function handleTrimLowValue() {
    const cleaned = stackIds.filter((id) => {
      const s = SUPPLEMENTS.find((x) => x.id === id);
      return s && s.evidenceGrade !== "D" && s.worthScore >= 55;
    });
    onSetStack(cleaned);
  }

  function loadDemoInteractionStack() {
    onSetStack([
      "vitamin-d3",
      "magnesium-glycinate",
      "berberine-hcl",
      "ashwagandha-ksm66",
      "turkesterone",
    ]);
  }

  return (
    <div className="space-y-6">
      {/* Top Summary Metrics */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          className={`rounded-3xl border p-5 ${
            evaluation.overallSafetyStatus === "Safe & Clean"
              ? "bg-emerald-50 border-emerald-200"
              : evaluation.overallSafetyStatus === "Review Timing / Dose"
              ? "bg-amber-50 border-amber-200"
              : "bg-rose-50 border-rose-300"
          }`}
        >
          <div className="text-xs font-bold uppercase tracking-wider text-sage-700 flex items-center gap-1.5">
            {evaluation.overallSafetyStatus === "Safe & Clean" ? (
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
            ) : (
              <ShieldAlert className="w-4 h-4 text-rose-700" />
            )}
            Stack Safety Status
          </div>
          <div className="text-lg font-extrabold text-sage-950 mt-1.5">
            {stackIds.length === 0 ? "Add Supplements Below" : evaluation.overallSafetyStatus}
          </div>
          <div className="text-xs text-sage-700 mt-1">
            {evaluation.interactions.length} alert(s) • {evaluation.synergies.length} synergy pair(s)
          </div>
        </div>

        <div className="rounded-3xl bg-white border border-sage-200 p-5 shadow-soft">
          <div className="text-xs font-bold uppercase tracking-wider text-sage-600">
            Average Worth-It Score
          </div>
          <div className="text-3xl font-extrabold text-sage-950 mt-1">
            {evaluation.averageWorthScore}
            <span className="text-sm font-normal text-sage-500">/100</span>
          </div>
          <div className="text-xs text-sage-600 mt-1">
            Across {stackIds.length} active supplement(s)
          </div>
        </div>

        <div className="rounded-3xl bg-white border border-sage-200 p-5 shadow-soft">
          <div className="text-xs font-bold uppercase tracking-wider text-sage-600">
            Estimated Monthly Spend
          </div>
          <div className="text-3xl font-extrabold text-sage-950 mt-1">
            ${evaluation.totalMonthlyCost}
            <span className="text-sm font-normal text-sage-500">/mo</span>
          </div>
          <div className="text-xs text-sage-600 mt-1">
            ${evaluation.totalMonthlyCost * 12}/year projected
          </div>
        </div>

        <div className="rounded-3xl bg-white border border-sage-200 p-5 shadow-soft flex flex-col justify-between">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-rose-700">
              Wasted Hype Spend
            </div>
            <div className="text-3xl font-extrabold text-rose-600 mt-1">
              ${evaluation.wastedMonthlySpend}
              <span className="text-sm font-normal text-sage-500">/mo</span>
            </div>
          </div>
          {evaluation.wastedMonthlySpend > 0 ? (
            <button
              onClick={handleTrimLowValue}
              className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold py-2 px-3 transition"
            >
              <Scissors className="w-3.5 h-3.5" /> Cut Hype & Save ${evaluation.wastedMonthlySpend}/mo
            </button>
          ) : (
            <div className="text-xs text-emerald-700 font-medium mt-1">
              Zero low-evidence fillers in stack
            </div>
          )}
        </div>
      </div>

      {/* Main Two-Column Workspace */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Left Column: Pick Supplements & Medications */}
        <div className="lg:col-span-5 space-y-6">
          {/* Medication & Life Stage Selector */}
          <div className="rounded-3xl bg-white border border-sage-200 p-6 shadow-soft">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="text-base font-bold text-sage-950 flex items-center gap-2">
                <Pill className="w-4 h-4 text-sage-700" />
                1. Medications & Safety Conditions
              </h3>
              {medicationIds.length > 0 && (
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900">
                  {medicationIds.length} Active
                </span>
              )}
            </div>
            <p className="text-xs text-sage-600 mb-4">
              Select any medications or life stages to run live CYP450 liver enzyme, bleeding,
              chelation, and contraindication checks.
            </p>
            <div className="space-y-2">
              {MEDICATION_OPTIONS.map((med) => {
                const active = medicationIds.includes(med.id);
                return (
                  <button
                    key={med.id}
                    onClick={() => onToggleMedication(med.id)}
                    className={`w-full text-left rounded-2xl border p-3 transition flex items-start justify-between gap-3 ${
                      active
                        ? "bg-amber-50 border-amber-400 shadow-sm"
                        : "bg-sand-50/70 border-sage-200/80 hover:bg-sand-100"
                    }`}
                  >
                    <div>
                      <div className="text-xs sm:text-sm font-semibold text-sage-950">
                        {med.label}
                      </div>
                      <div className="text-[11px] text-sage-600 mt-0.5">{med.examples}</div>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-md flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                        active
                          ? "bg-amber-500 text-white"
                          : "bg-white border border-sage-300 text-transparent"
                      }`}
                    >
                      ✓
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Stack Selector */}
          <div className="rounded-3xl bg-white border border-sage-200 p-6 shadow-soft">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="text-base font-bold text-sage-950">
                2. My Daily Supplements ({stackIds.length})
              </h3>
              <button
                onClick={loadDemoInteractionStack}
                className="text-xs font-semibold text-emerald-700 hover:text-emerald-900 underline"
              >
                Load Sample Audit Stack
              </button>
            </div>

            {evaluation.selectedSupplements.length > 0 ? (
              <div className="space-y-2 mb-4">
                {evaluation.selectedSupplements.map((supp) => {
                  const c = gradeColors(supp.evidenceGrade);
                  return (
                    <div
                      key={supp.id}
                      className="flex items-center justify-between gap-2 rounded-2xl bg-sand-50 border border-sage-200/80 px-3.5 py-2.5"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${c.pill}`}>
                            {supp.evidenceGrade}
                          </span>
                          <button
                            onClick={() => onInspectSupplement(supp.id)}
                            className="text-xs sm:text-sm font-semibold text-sage-950 hover:underline truncate"
                          >
                            {supp.name}
                          </button>
                        </div>
                        <div className="text-[11px] text-sage-600 mt-0.5">
                          ${supp.monthlyCostUSD}/mo • {supp.optimalDose}
                        </div>
                      </div>
                      <button
                        onClick={() => onToggleStack(supp.id)}
                        aria-label={`Remove ${supp.name}`}
                        className="p-1.5 rounded-xl text-sage-500 hover:text-rose-600 hover:bg-rose-50 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-sage-600 bg-sand-50 rounded-2xl p-4 mb-4 border border-dashed border-sage-300">
                Your stack is empty. Quick-add supplements from the pills below or from the Evidence
                Explorer.
              </p>
            )}

            <div className="text-xs font-bold uppercase tracking-wider text-sage-500 mb-2">
              Quick-Add To Test Interactions
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto pr-1">
              {SUPPLEMENTS.filter((s) => !stackIds.includes(s.id)).map((s) => (
                <button
                  key={s.id}
                  onClick={() => onToggleStack(s.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-medium bg-sand-100 hover:bg-sage-100 text-sage-900 border border-sage-200/60 transition"
                >
                  <Plus className="w-3 h-3 text-sage-600" />
                  {s.name.split(" (")[0]}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Live Pharmacology Output & Daily Schedule */}
        <div className="lg:col-span-7 space-y-6">
          {/* Interactions & Warnings */}
          <div className="rounded-3xl bg-white border border-sage-200 p-6 shadow-soft">
            <h3 className="text-base font-bold text-sage-950 flex items-center gap-2 mb-4">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              Safety, Drug–Supplement & Mineral Conflict Audit
            </h3>

            {evaluation.interactions.length === 0 ? (
              <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-5 flex items-start gap-3">
                <ShieldCheck className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-sm text-emerald-950">
                    No Major Pharmacological Conflicts Detected
                  </div>
                  <p className="text-xs sm:text-sm text-emerald-900/90 mt-1">
                    {stackIds.length > 0
                      ? "Your selected stack shows clean compatibility across your checked medication profile. Still share your supplement list with your physician during routine checkups."
                      : "Add supplements and any medications on the left to inspect interactions."}
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {evaluation.interactions.map((item, idx) => (
                  <div
                    key={idx}
                    className={`rounded-2xl p-4 border ${
                      item.severity === "Major"
                        ? "bg-rose-50 border-rose-300"
                        : item.severity === "Moderate"
                        ? "bg-amber-50/80 border-amber-300"
                        : "bg-sky-50/70 border-sky-200"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <span className="font-bold text-sm text-sage-950">{item.title}</span>
                      <span
                        className={`text-[11px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${
                          item.severity === "Major"
                            ? "bg-rose-600 text-white"
                            : item.severity === "Moderate"
                            ? "bg-amber-500 text-white"
                            : "bg-sky-600 text-white"
                        }`}
                      >
                        {item.severity === "Timing" ? "Space Timing Apart" : `${item.severity} Risk`}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-sage-800 leading-relaxed">
                      {item.mechanism}
                    </p>
                    <div className="mt-2 pt-2 border-t border-sage-900/10 text-xs font-semibold text-sage-950">
                      Clinical Action: <span className="font-normal">{item.action}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Synergies */}
            {evaluation.synergies.length > 0 && (
              <div className="mt-5 pt-5 border-t border-sage-100">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5 mb-3">
                  <Sparkles className="w-4 h-4 text-emerald-600" /> Active Biochemical Synergies In Your Stack
                </h4>
                <div className="grid sm:grid-cols-2 gap-3">
                  {evaluation.synergies.map((syn, i) => (
                    <div
                      key={i}
                      className="rounded-2xl bg-emerald-50/60 border border-emerald-200 p-3.5"
                    >
                      <div className="font-bold text-xs sm:text-sm text-emerald-950">
                        {syn.title}
                      </div>
                      <p className="text-xs text-sage-800 mt-1 leading-relaxed">{syn.benefit}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Auto-Generated Daily Timing Protocol */}
          <div className="rounded-3xl bg-white border border-sage-200 p-6 shadow-soft">
            <h3 className="text-base font-bold text-sage-950 mb-1">
              Optimized Daily Absorption & Timing Schedule
            </h3>
            <p className="text-xs text-sage-600 mb-4">
              Automatically separates competing minerals, pairs fat-soluble vitamins with meals, and
              excludes Grade D money-wasters.
            </p>

            <div className="grid sm:grid-cols-3 gap-3">
              <div className="rounded-2xl bg-sand-50 border border-sage-200/80 p-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-800 mb-3">
                  <Sun className="w-4 h-4 text-amber-500" /> Morning / Pre-Work
                </div>
                {evaluation.schedule.morning.length > 0 ? (
                  <ul className="space-y-2.5">
                    {evaluation.schedule.morning.map((x, i) => (
                      <li key={i} className="text-xs">
                        <div className="font-bold text-sage-950">{x.name}</div>
                        <div className="text-sage-600">{x.dose}</div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-sage-500 italic">None scheduled</p>
                )}
              </div>

              <div className="rounded-2xl bg-sand-50 border border-sage-200/80 p-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800 mb-3">
                  <Utensils className="w-4 h-4 text-emerald-600" /> With Fat-Containing Meal
                </div>
                {evaluation.schedule.withMeals.length > 0 ? (
                  <ul className="space-y-2.5">
                    {evaluation.schedule.withMeals.map((x, i) => (
                      <li key={i} className="text-xs">
                        <div className="font-bold text-sage-950">{x.name}</div>
                        <div className="text-sage-600">{x.dose}</div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-sage-500 italic">None scheduled</p>
                )}
              </div>

              <div className="rounded-2xl bg-sand-50 border border-sage-200/80 p-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-900 mb-3">
                  <Moon className="w-4 h-4 text-indigo-600" /> Evening (45–60m Pre-Bed)
                </div>
                {evaluation.schedule.evening.length > 0 ? (
                  <ul className="space-y-2.5">
                    {evaluation.schedule.evening.map((x, i) => (
                      <li key={i} className="text-xs">
                        <div className="font-bold text-sage-950">{x.name}</div>
                        <div className="text-sage-600">{x.dose}</div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-sage-500 italic">None scheduled</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
