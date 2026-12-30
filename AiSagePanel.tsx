"use client";

import React, { useState } from "react";
import {
  Sparkles,
  ScanText,
  Send,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Check,
  Loader2,
  Beaker,
} from "lucide-react";
import { LABEL_PRESETS, SUPPLEMENTS } from "@/data/supplements";
import type { AIAdvisorResponse, LabelAnalysisResult } from "@/lib/clinicalEngine";

interface AiSagePanelProps {
  userMedications: string[];
  stackIds: string[];
  onToggleStack: (id: string) => void;
  onInspectSupplement: (id: string) => void;
}

const SAMPLE_QUESTIONS = [
  "Is Berberine really 'Nature's Ozempic' and is it safe?",
  "Best evidence-backed sleep stack without melatonin grogginess?",
  "Are hair, skin & nails biotin gummies worth buying?",
  "Which brain focus nootropics actually beat placebo?",
  "Are fat burners or apple cider vinegar gummies effective?",
];

export default function AiSagePanel({
  userMedications,
  stackIds,
  onToggleStack,
  onInspectSupplement,
}: AiSagePanelProps) {
  const [subMode, setSubMode] = useState<"ask" | "label">("ask");
  const [query, setQuery] = useState(SAMPLE_QUESTIONS[0]);
  const [loading, setLoading] = useState(false);
  const [aiResult, setAiResult] = useState<AIAdvisorResponse | null>(null);

  const [labelText, setLabelText] = useState(LABEL_PRESETS[0].labelText);
  const [labelResult, setLabelResult] = useState<LabelAnalysisResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleAskSubmit(customQuery?: string) {
    const q = (customQuery ?? query).trim();
    if (!q) return;
    if (customQuery) setQuery(customQuery);
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "ask",
          query: q,
          medications: userMedications,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.result) {
        setErrorMsg(data.error || "Analysis failed.");
      } else {
        setAiResult(data.result);
      }
    } catch {
      setErrorMsg("Network error connecting to SuppleMate analyzer.");
    } finally {
      setLoading(false);
    }
  }

  async function handleLabelAnalyze(customText?: string) {
    const txt = (customText ?? labelText).trim();
    if (!txt) return;
    if (customText) setLabelText(customText);
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "label",
          labelText: txt,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.result) {
        setErrorMsg(data.error || "Label scan failed.");
      } else {
        setLabelResult(data.result);
      }
    } catch {
      setErrorMsg("Network error analyzing supplement label.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-3xl bg-white border border-sage-200 shadow-soft overflow-hidden">
      {/* Sub-navigation Header */}
      <div className="bg-sage-950 text-white p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sage-800/90 text-sage-200 text-xs font-semibold mb-2">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              SuppleMate AI Clinical Intelligence
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Ask Sage AI & Decode Any Bottle Label
            </h2>
            <p className="text-sage-200 text-sm mt-1 max-w-2xl">
              Evaluate viral health claims against peer-reviewed human RCTs—or paste any Supplement
              Facts label to expose hidden proprietary blends, cheap fillers, and toxic megadoses.
            </p>
          </div>

          <div className="inline-flex rounded-2xl bg-sage-900 p-1.5 border border-sage-800 shrink-0 self-start">
            <button
              onClick={() => setSubMode("ask")}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition ${
                subMode === "ask"
                  ? "bg-emerald-500 text-sage-950 shadow-sm"
                  : "text-sage-200 hover:text-white"
              }`}
            >
              <Sparkles className="w-4 h-4" /> Ask Sage AI
            </button>
            <button
              onClick={() => setSubMode("label")}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition ${
                subMode === "label"
                  ? "bg-emerald-500 text-sage-950 shadow-sm"
                  : "text-sage-200 hover:text-white"
              }`}
            >
              <ScanText className="w-4 h-4" /> Label Decoder
            </button>
          </div>
        </div>
      </div>

      <div className="p-6 sm:p-8">
        {errorMsg && (
          <div className="mb-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {errorMsg}
          </div>
        )}

        {subMode === "ask" ? (
          <div className="space-y-6">
            {/* Sample Prompts */}
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-sage-600 mb-2.5">
                Instant Clinical Evaluations (Click to Test)
              </div>
              <div className="flex flex-wrap gap-2">
                {SAMPLE_QUESTIONS.map((sample, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleAskSubmit(sample)}
                    className="text-left text-xs font-medium px-3.5 py-2 rounded-xl bg-sand-100 hover:bg-sage-100 text-sage-900 border border-sage-200/70 transition"
                  >
                    {sample}
                  </button>
                ))}
              </div>
            </div>

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleAskSubmit();
              }}
              className="flex flex-col sm:flex-row gap-3"
            >
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ask about any supplement, goal, dosage, or viral TikTok claim..."
                className="flex-1 rounded-2xl border border-sage-300 bg-sand-50 px-4 py-3.5 text-sm text-sage-950 placeholder:text-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-600"
              />
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-sage-900 hover:bg-sage-800 disabled:opacity-60 text-white font-semibold px-6 py-3.5 text-sm transition shrink-0"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Evaluating RCTs...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" /> Analyze Claim
                  </>
                )}
              </button>
            </form>

            {userMedications.length > 0 && (
              <div className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2 inline-flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
                Active Medication Filter ON: Screening answers against your {userMedications.length}{" "}
                selected medication profile(s).
              </div>
            )}

            {/* AI Response Card */}
            {aiResult ? (
              <div className="rounded-3xl border border-sage-200 bg-sand-50/70 p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-sage-200/70">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold ${
                        aiResult.verdictBadge === "Worth Taking"
                          ? "bg-emerald-600 text-white"
                          : aiResult.verdictBadge === "Context-Dependent"
                          ? "bg-sky-600 text-white"
                          : aiResult.verdictBadge === "Proceed With Caution"
                          ? "bg-amber-500 text-white"
                          : "bg-rose-600 text-white"
                      }`}
                    >
                      {aiResult.verdictBadge}
                    </span>
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white border border-sage-200 text-sage-800">
                      {aiResult.confidenceGrade}
                    </span>
                  </div>
                  <span className="text-[11px] font-medium text-sage-600 flex items-center gap-1">
                    <Beaker className="w-3.5 h-3.5" /> {aiResult.engineSource}
                  </span>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-sage-950">{aiResult.headline}</h3>
                  <p className="text-sm sm:text-base text-sage-800 mt-2 leading-relaxed">
                    {aiResult.directAnswer}
                  </p>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-white border border-sage-200/80 p-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5 mb-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Clinical Efficacy Breakdown
                    </h4>
                    <ul className="space-y-2 text-xs sm:text-sm text-sage-900">
                      {aiResult.efficacyBreakdown.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-emerald-600 font-bold">•</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl bg-white border border-amber-200/80 p-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-amber-900 flex items-center gap-1.5 mb-2.5">
                      <AlertTriangle className="w-4 h-4 text-amber-600" /> Safety & Interaction Screening
                    </h4>
                    <ul className="space-y-2 text-xs sm:text-sm text-sage-900">
                      {aiResult.safetyAndInteractions.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-amber-600 font-bold">•</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="rounded-2xl bg-sage-900 text-white p-4">
                  <div className="text-xs font-bold uppercase tracking-wider text-emerald-300 mb-1">
                    Recommended Evidence Protocol
                  </div>
                  <p className="text-sm text-sage-50 leading-relaxed">{aiResult.smartProtocol}</p>
                </div>

                {aiResult.recommendedIds && aiResult.recommendedIds.length > 0 && (
                  <div className="pt-2">
                    <div className="text-xs font-bold uppercase tracking-wider text-sage-600 mb-2">
                      Referenced Clinical Monographs
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {aiResult.recommendedIds.map((id) => {
                        const s = SUPPLEMENTS.find((x) => x.id === id);
                        if (!s) return null;
                        const inStack = stackIds.includes(s.id);
                        return (
                          <div
                            key={s.id}
                            className="inline-flex items-center gap-2 rounded-xl bg-white border border-sage-200 px-3 py-2 text-xs"
                          >
                            <button
                              onClick={() => onInspectSupplement(s.id)}
                              className="font-semibold text-sage-950 hover:text-emerald-700 underline decoration-sage-300"
                            >
                              {s.name} (Grade {s.evidenceGrade})
                            </button>
                            <button
                              onClick={() => onToggleStack(s.id)}
                              className={`p-1 rounded-lg transition ${
                                inStack
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "bg-sand-100 hover:bg-sage-200 text-sage-800"
                              }`}
                              title={inStack ? "In stack" : "Add to stack"}
                            >
                              {inStack ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-sage-300 bg-sand-50/50 p-6 text-center text-sm text-sage-600">
                Click any sample question above or type your own supplement claim to run a live
                efficacy & safety evaluation.
              </div>
            )}
          </div>
        ) : (
          /* LABEL DECODER MODE */
          <div className="space-y-6">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-sage-600 mb-2.5">
                Load Real-World Supplement Bottle Examples
              </div>
              <div className="grid sm:grid-cols-3 gap-2.5">
                {LABEL_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => handleLabelAnalyze(preset.labelText)}
                    className="text-left rounded-2xl border border-sage-200 bg-sand-50 hover:bg-sage-50 p-3.5 transition"
                  >
                    <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-sage-200/80 text-sage-900 mb-1">
                      {preset.badge}
                    </span>
                    <div className="text-xs sm:text-sm font-semibold text-sage-950">
                      {preset.title}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-sage-700 mb-2">
                Paste Supplement Facts Panel or Ingredient List
              </label>
              <textarea
                rows={6}
                value={labelText}
                onChange={(e) => setLabelText(e.target.value)}
                placeholder="Paste ingredients, milligram doses, proprietary blends, and other ingredients..."
                className="w-full rounded-2xl border border-sage-300 bg-sand-50 p-4 text-xs sm:text-sm font-mono text-sage-950 focus:outline-none focus:ring-2 focus:ring-sage-600"
              />
              <div className="mt-3 flex justify-end">
                <button
                  onClick={() => handleLabelAnalyze()}
                  disabled={loading}
                  className="inline-flex items-center gap-2 rounded-2xl bg-sage-900 hover:bg-sage-800 text-white font-semibold px-6 py-3 text-sm transition"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Scanning Label...
                    </>
                  ) : (
                    <>
                      <ScanText className="w-4 h-4" /> Audit Supplement Label
                    </>
                  )}
                </button>
              </div>
            </div>

            {labelResult && (
              <div className="rounded-3xl border border-sage-200 bg-sand-50 p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-sage-200">
                  <div>
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-xs font-bold mb-2 ${
                        labelResult.honestyScore >= 75
                          ? "bg-emerald-600 text-white"
                          : labelResult.honestyScore >= 48
                          ? "bg-amber-500 text-white"
                          : "bg-rose-600 text-white"
                      }`}
                    >
                      {labelResult.verdict}
                    </span>
                    <p className="text-sm text-sage-800">{labelResult.summary}</p>
                  </div>

                  <div className="rounded-2xl bg-white border border-sage-200 px-5 py-3 text-center shrink-0">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-sage-500">
                      Label Honesty Score
                    </div>
                    <div
                      className={`text-3xl font-extrabold ${
                        labelResult.honestyScore >= 75
                          ? "text-emerald-700"
                          : labelResult.honestyScore >= 48
                          ? "text-amber-600"
                          : "text-rose-600"
                      }`}
                    >
                      {labelResult.honestyScore}
                      <span className="text-sm font-normal text-sage-500">/100</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  {labelResult.flags.map((flag, i) => (
                    <div
                      key={i}
                      className={`rounded-2xl p-4 border ${
                        flag.type === "danger"
                          ? "bg-rose-50/80 border-rose-200"
                          : flag.type === "warning"
                          ? "bg-amber-50/80 border-amber-200"
                          : "bg-emerald-50/80 border-emerald-200"
                      }`}
                    >
                      <div className="font-bold text-sm text-sage-950 mb-1">{flag.title}</div>
                      <p className="text-xs sm:text-sm text-sage-800 leading-relaxed">
                        {flag.detail}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="rounded-2xl bg-sage-900 text-white p-4 text-sm">
                  <span className="font-bold text-emerald-300">Pharmacist Tip: </span>
                  {labelResult.betterAlternativeTip}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
