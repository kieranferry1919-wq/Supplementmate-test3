"use client";

import React, { useState } from "react";
import {
  Compass,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Layers,
  Sparkles,
} from "lucide-react";
import { generatePersonalizedPlan, QuizInput } from "@/lib/clinicalEngine";
import { MEDICATION_OPTIONS } from "@/data/supplements";
import { gradeColors } from "./SupplementModal";

interface PersonalQuizPanelProps {
  medicationIds: string[];
  onToggleMedication: (id: string) => void;
  onApplyStack: (ids: string[]) => void;
  onInspectSupplement: (id: string) => void;
}

const GOAL_OPTIONS = [
  { id: "sleep", label: "Deep Sleep & Calm Stress", desc: "Evening recovery without grogginess" },
  { id: "focus", label: "Cognitive Focus & Memory", desc: "Sharp attention & burnout resilience" },
  { id: "strength", label: "Strength, Muscle & Longevity", desc: "Power output & healthy aging" },
  { id: "metabolic", label: "Lipids, Glucose & Metabolism", desc: "LDL/ApoB, blood sugar & satiety" },
  { id: "joints", label: "Joints, Tendons & Skin", desc: "Connective tissue & inflammation" },
];

export default function PersonalQuizPanel({
  medicationIds,
  onToggleMedication,
  onApplyStack,
  onInspectSupplement,
}: PersonalQuizPanelProps) {
  const [goals, setGoals] = useState<string[]>(["sleep", "strength"]);
  const [diet, setDiet] = useState<QuizInput["diet"]>("omnivore-low-fish");
  const [lifestyle, setLifestyle] = useState<QuizInput["lifestyle"]>("indoor");
  const [budget, setBudget] = useState<QuizInput["budget"]>("moderate");

  function toggleGoal(id: string) {
    setGoals((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  const plan = generatePersonalizedPlan({
    goals,
    diet,
    lifestyle,
    budget,
    medications: medicationIds,
  });

  return (
    <div className="grid lg:grid-cols-12 gap-6">
      {/* Left: Inputs */}
      <div className="lg:col-span-6 rounded-3xl bg-white border border-sage-200 p-6 sm:p-8 shadow-soft space-y-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sage-100 text-sage-800 text-xs font-bold mb-2">
            <Compass className="w-3.5 h-3.5 text-sage-700" /> Personalized Clinical Triage
          </div>
          <h2 className="text-2xl font-bold text-sage-950">
            Find What Is Actually Worth Taking For You
          </h2>
          <p className="text-xs sm:text-sm text-sage-600 mt-1">
            Adjust your profile below—SuppleMate prioritizes high-ROI Grade A/B staples, screens out
            medication conflicts, and tells you which hyped pills to skip.
          </p>
        </div>

        {/* Step 1: Goals */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-sage-700 mb-2.5">
            1. Primary Health Goals (Select 1–3)
          </label>
          <div className="grid sm:grid-cols-2 gap-2.5">
            {GOAL_OPTIONS.map((g) => {
              const active = goals.includes(g.id);
              return (
                <button
                  key={g.id}
                  onClick={() => toggleGoal(g.id)}
                  className={`text-left rounded-2xl border p-3.5 transition ${
                    active
                      ? "bg-sage-900 text-white border-sage-900 shadow-sm"
                      : "bg-sand-50 text-sage-950 border-sage-200 hover:bg-sage-50"
                  }`}
                >
                  <div className="text-xs sm:text-sm font-bold">{g.label}</div>
                  <div
                    className={`text-[11px] mt-0.5 ${
                      active ? "text-sage-200" : "text-sage-600"
                    }`}
                  >
                    {g.desc}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Diet Pattern */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-sage-700 mb-2.5">
            2. Weekly Diet Pattern
          </label>
          <div className="grid sm:grid-cols-3 gap-2">
            {[
              { id: "omnivore-low-fish", label: "Omnivore (<2 fish meals/wk)" },
              { id: "omnivore-fish", label: "Omnivore (2+ fatty fish/wk)" },
              { id: "plant-based", label: "Vegan / Plant-Based" },
            ].map((opt) => (
              <button
                key={opt.id}
                onClick={() => setDiet(opt.id as QuizInput["diet"])}
                className={`rounded-2xl border px-3 py-2.5 text-xs font-semibold transition ${
                  diet === opt.id
                    ? "bg-emerald-600 text-white border-emerald-600"
                    : "bg-sand-50 text-sage-900 border-sage-200 hover:bg-sage-50"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Step 3: Sunlight & Budget */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-sage-700 mb-2">
              3. Daytime Sun Exposure
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: "indoor", label: "Mostly Indoors" },
                { id: "outdoor", label: "Abundant Sun" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setLifestyle(opt.id as QuizInput["lifestyle"])}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    lifestyle === opt.id
                      ? "bg-sage-900 text-white border-sage-900"
                      : "bg-sand-50 text-sage-900 border-sage-200"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-sage-700 mb-2">
              4. Monthly Stack Size
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: "lean", label: "Minimal" },
                { id: "moderate", label: "Balanced" },
                { id: "comprehensive", label: "Full" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setBudget(opt.id as QuizInput["budget"])}
                  className={`rounded-xl border px-2 py-2 text-xs font-semibold transition ${
                    budget === opt.id
                      ? "bg-sage-900 text-white border-sage-900"
                      : "bg-sand-50 text-sage-900 border-sage-200"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Step 4: Quick Med Safety Filter */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-sage-700 mb-2">
            5. Safety Filter — Medications / Life Stage
          </label>
          <div className="flex flex-wrap gap-1.5">
            {MEDICATION_OPTIONS.map((m) => {
              const active = medicationIds.includes(m.id);
              return (
                <button
                  key={m.id}
                  onClick={() => onToggleMedication(m.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition ${
                    active
                      ? "bg-amber-500 text-white border-amber-500"
                      : "bg-sand-50 text-sage-800 border-sage-200 hover:bg-sage-100"
                  }`}
                >
                  {m.label.split(" (")[0]}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right: Output Blueprint */}
      <div className="lg:col-span-6 rounded-3xl bg-sage-950 text-white p-6 sm:p-8 shadow-elevated flex flex-col justify-between space-y-6">
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-sage-800">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Your Evidence-Ranked Protocol
              </div>
              <h3 className="text-xl sm:text-2xl font-bold mt-1">
                {plan.picks.length} Worth-It Staples • ~${plan.estimatedMonthlyTotal}/mo
              </h3>
            </div>
            <button
              onClick={() => onApplyStack(plan.picks.map((p) => p.supplement.id))}
              className="inline-flex items-center gap-2 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-sage-950 font-bold text-xs sm:text-sm px-4 py-2.5 transition"
            >
              <Layers className="w-4 h-4" /> Send To Stack Checker <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Recommended Picks */}
          <div className="space-y-3">
            {plan.picks.map((item) => {
              const c = gradeColors(item.supplement.evidenceGrade);
              return (
                <div
                  key={item.supplement.id}
                  className="rounded-2xl bg-sage-900/90 border border-sage-800 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${c.pill}`}>
                        GRADE {item.supplement.evidenceGrade}
                      </span>
                      <button
                        onClick={() => onInspectSupplement(item.supplement.id)}
                        className="font-bold text-sm sm:text-base text-white hover:text-emerald-300 underline decoration-sage-600"
                      >
                        {item.supplement.name}
                      </button>
                    </div>
                    <span className="text-xs font-semibold text-emerald-300">
                      ${item.supplement.monthlyCostUSD}/mo • {item.priority}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-sage-200 leading-relaxed flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{item.reason}</span>
                  </p>
                  <div className="text-[11px] text-sage-400 mt-2 pl-6">
                    Protocol: {item.supplement.optimalDose} ({item.supplement.bestForms[0]})
                  </div>
                </div>
              );
            })}
          </div>

          {/* Skip List */}
          <div className="rounded-2xl bg-rose-950/50 border border-rose-800/60 p-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-rose-300 flex items-center gap-1.5 mb-2.5">
              <XCircle className="w-4 h-4 text-rose-400" /> Skip / Save Your Money On These
            </h4>
            <ul className="space-y-2">
              {plan.skipList.map((skip, i) => (
                <li key={i} className="text-xs text-rose-100/90 leading-relaxed">
                  <span className="font-bold text-white">{skip.name}: </span>
                  {skip.whySkip}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="text-[11px] text-sage-400 border-t border-sage-800 pt-4">
          Tip: Click &ldquo;Send To Stack Checker&rdquo; above to generate your exact morning,
          mealtime, and bedtime schedule and verify mineral/medication timing.
        </p>
      </div>
    </div>
  );
}
