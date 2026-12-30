"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Bot,
  User,
  Send,
  RotateCcw,
  FlaskConical,
  ShieldAlert,
  Pill,
  Award,
  Microscope,
  Plus,
  Check,
  Crown,
  Lock,
  Loader2,
  Sparkles,
} from "lucide-react";
import type {
  ConsultantProfile,
  ConsultantRecommendationCard,
  ConsultantTurnResponse,
} from "@/app/api/consultant/route";
import { gradeColors } from "./SupplementModal";

interface ChatMessage {
  id: string;
  sender: "bot" | "user";
  text: string;
  recommendations?: ConsultantRecommendationCard[];
  engineLabel?: string;
}

interface AiConsultantChatProps {
  stackIds: string[];
  onToggleStack: (id: string) => void;
  onInspectMonograph: (id: string) => void;
  isPro: boolean;
  onOpenProModal: () => void;
}

const INITIAL_PROFILE: ConsultantProfile = {
  goals: [],
  ageGroup: "",
  medications: [],
  dietaryRestrictions: "",
  lifestyle: "",
};

const INITIAL_BOT_MESSAGE: ChatMessage = {
  id: "welcome-1",
  sender: "bot",
  text: "Hello! I'm your **SuppleMate AI Health Consultant**. To build a safe, evidence-backed supplement plan tailored to your exact physiology, tell me:\n\n1. What are your **main health goals** right now? *(e.g. energy, deep sleep, muscle building, stress relief, focus, cholesterol, or joints)*\n\n*(You can answer step-by-step using the quick chips below, or share your goals, age, medications, diet & lifestyle all in one message!)*",
  engineLabel: "SuppleMate Clinical Intake",
};

export default function AiConsultantChat({
  stackIds,
  onToggleStack,
  onInspectMonograph,
  isPro,
  onOpenProModal,
}: AiConsultantChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_BOT_MESSAGE]);
  const [profile, setProfile] = useState<ConsultantProfile>(INITIAL_PROFILE);
  const [suggestedReplies, setSuggestedReplies] = useState<string[]>([
    "Deep sleep & stress relief",
    "Sustained energy, focus & muscle building",
    "Lower LDL cholesterol & support blood sugar",
    "I'm 38, vegan, indoor job, no meds—want energy & sleep",
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages, loading]);

  function resetChat() {
    setMessages([INITIAL_BOT_MESSAGE]);
    setProfile(INITIAL_PROFILE);
    setSuggestedReplies([
      "Deep sleep & stress relief",
      "Sustained energy, focus & muscle building",
      "Lower LDL cholesterol & support blood sugar",
      "I'm 38, vegan, indoor job, no meds—want energy & sleep",
    ]);
  }

  async function sendTurn(rawText?: string) {
    const text = (rawText ?? input).trim();
    if (!text || loading) return;

    if (text.toLowerCase().includes("reset & start a new")) {
      resetChat();
      return;
    }

    if (!rawText) setInput("");

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: "user",
      text,
    };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const res = await fetch("/api/consultant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          profile,
        }),
      });
      const data = await res.json();
      if (res.ok && data?.result) {
        const r = data.result as ConsultantTurnResponse;
        setProfile(r.updatedProfile);
        setSuggestedReplies(r.nextSuggestedReplies || []);
        setMessages((prev) => [
          ...prev,
          {
            id: `b-${Date.now()}`,
            sender: "bot",
            text: r.replyText,
            recommendations: r.recommendations,
            engineLabel: r.engineLabel,
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: "bot",
          text: "I ran into a temporary connection hiccup—please resend your message.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid lg:grid-cols-12 gap-6">
      {/* Left Sidebar: Live Captured Clinical Profile */}
      <div className="lg:col-span-4 space-y-5">
        <div className="rounded-3xl bg-sage-950 text-white p-6 shadow-elevated space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" /> Live Clinical Intake
            </div>
            <button
              onClick={resetChat}
              className="inline-flex items-center gap-1 text-xs text-sage-300 hover:text-white"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          </div>

          <h2 className="text-xl font-bold">Your Personalized Profile</h2>
          <p className="text-xs text-sage-300 leading-relaxed">
            As you chat, I track 5 clinical dimensions to filter out unsafe drug interactions and
            match human RCT dosages to your exact situation.
          </p>

          <div className="space-y-2.5 pt-2 text-xs">
            <div className="rounded-2xl bg-sage-900 border border-sage-800 p-3">
              <div className="text-sage-400 font-semibold uppercase text-[10px]">
                1. Health Goals
              </div>
              <div className="font-bold text-white mt-0.5">
                {profile.goals.length > 0 ? profile.goals.join(", ") : "Ask or tap a goal ->"}
              </div>
            </div>

            <div className="rounded-2xl bg-sage-900 border border-sage-800 p-3">
              <div className="text-sage-400 font-semibold uppercase text-[10px]">
                2. Age &amp; Lifestyle
              </div>
              <div className="font-bold text-white mt-0.5">
                {profile.ageGroup
                  ? `${profile.ageGroup}${profile.lifestyle ? ` • ${profile.lifestyle}` : ""}`
                  : "Pending..."}
              </div>
            </div>

            <div className="rounded-2xl bg-sage-900 border border-sage-800 p-3">
              <div className="text-sage-400 font-semibold uppercase text-[10px]">
                3. Medications &amp; Safety
              </div>
              <div className="font-bold text-emerald-300 mt-0.5">
                {profile.medications.length > 0
                  ? profile.medications.join(", ").toUpperCase()
                  : "Pending safety screen..."}
              </div>
            </div>

            <div className="rounded-2xl bg-sage-900 border border-sage-800 p-3">
              <div className="text-sage-400 font-semibold uppercase text-[10px]">
                4. Dietary Restrictions
              </div>
              <div className="font-bold text-white mt-0.5">
                {profile.dietaryRestrictions || "Pending..."}
              </div>
            </div>
          </div>

          {/* 1-Click Instant Full Profile Demo */}
          <div className="pt-2 border-t border-sage-800">
            <button
              onClick={() =>
                sendTurn(
                  "I am 44, indoor desk job, taking a statin for cholesterol, omnivore who rarely eats fish, and I want better sleep, energy, and heart health."
                )
              }
              className="w-full rounded-xl bg-emerald-500 hover:bg-emerald-400 text-sage-950 font-bold text-xs py-2.5 px-3 transition"
            >
              Run Instant Demo Consultation (44yo, Statin, Sleep + Heart)
            </button>
          </div>
        </div>

        {/* Pro Feature Callout */}
        <div className="rounded-3xl bg-white border border-sage-200 p-5 shadow-soft">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-700 mb-1.5">
            <Crown className="w-4 h-4 text-amber-500" /> Personalized Pro Blueprint
          </div>
          {isPro ? (
            <p className="text-xs text-sage-700 leading-relaxed">
              <strong>SuppleMate Pro Active:</strong> Full clinical dosage protocols, CYP450
              pharmacist checks, and 1-click stack syncing are unlocked across every recommendation.
            </p>
          ) : (
            <div className="space-y-2.5">
              <p className="text-xs text-sage-700 leading-relaxed">
                Upgrade once ($29 lifetime) to unlock advanced clinical bloodwork targets and Pro
                pharmacology masterclasses alongside your AI recommendations.
              </p>
              <button
                onClick={onOpenProModal}
                className="inline-flex items-center gap-1.5 rounded-xl bg-sage-900 hover:bg-sage-800 text-white text-xs font-bold px-3.5 py-2 transition"
              >
                <Lock className="w-3.5 h-3.5 text-amber-300" /> Unlock SuppleMate Pro ($29)
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Right Main Area: Conversational Chat Stream */}
      <div className="lg:col-span-8 rounded-3xl bg-white border border-sage-200 shadow-soft flex flex-col min-h-[640px] max-h-[820px] overflow-hidden">
        {/* Chat Stream */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 bg-sand-50/40">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${
                msg.sender === "user" ? "flex-row-reverse" : ""
              }`}
            >
              <div
                className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 ${
                  msg.sender === "user"
                    ? "bg-emerald-600 text-white"
                    : "bg-sage-950 text-emerald-400"
                }`}
              >
                {msg.sender === "user" ? (
                  <User className="w-4 h-4" />
                ) : (
                  <Bot className="w-5 h-5" />
                )}
              </div>

              <div
                className={`max-w-[88%] space-y-4 ${
                  msg.sender === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`rounded-2xl px-4 py-3.5 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                    msg.sender === "user"
                      ? "bg-emerald-700 text-white rounded-tr-sm"
                      : "bg-white border border-sage-200 text-sage-950 rounded-tl-sm shadow-sm"
                  }`}
                >
                  {msg.text.replace(/\*\*/g, "")}
                  {msg.engineLabel && (
                    <div className="mt-2 pt-2 border-t border-sage-100 text-[10px] font-semibold text-sage-500">
                      {msg.engineLabel}
                    </div>
                  )}
                </div>

                {/* Rich Personalized Supplement Cards (All 5 Required Clinical Pillars!) */}
                {msg.recommendations && msg.recommendations.length > 0 && (
                  <div className="space-y-4">
                    {msg.recommendations.map((rec) => {
                      const colors = gradeColors(rec.evidenceGrade);
                      const inStack = stackIds.includes(rec.supplementId);

                      return (
                        <div
                          key={rec.supplementId}
                          className="rounded-3xl bg-white border border-sage-200 shadow-soft p-5 space-y-3.5"
                        >
                          {/* Card Top */}
                          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-sage-100">
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${colors.pill}`}
                                >
                                  GRADE {rec.evidenceGrade}
                                </span>
                                <span className="text-xs font-semibold text-sage-600">
                                  ~${rec.monthlyCostUSD}/mo
                                </span>
                              </div>
                              <button
                                onClick={() => onInspectMonograph(rec.supplementId)}
                                className="text-lg font-extrabold text-sage-950 hover:text-emerald-700 underline decoration-sage-300 text-left"
                              >
                                {rec.name}
                              </button>
                            </div>

                            <button
                              onClick={() => onToggleStack(rec.supplementId)}
                              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                                inStack
                                  ? "bg-emerald-100 text-emerald-900 border border-emerald-300"
                                  : "bg-sage-900 hover:bg-sage-800 text-white"
                              }`}
                            >
                              {inStack ? (
                                <>
                                  <Check className="w-3.5 h-3.5" /> In My Stack
                                </>
                              ) : (
                                <>
                                  <Plus className="w-3.5 h-3.5" /> Add to Stack
                                </>
                              )}
                            </button>
                          </div>

                          {/* Tailored Why */}
                          <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-3 text-xs sm:text-sm text-emerald-950 font-medium">
                            <strong>Why Tailored To You: </strong>
                            {rec.tailoredWhyForYou}
                          </div>

                          {/* All 5 Required Scientific Pillars */}
                          <div className="grid sm:grid-cols-2 gap-3 text-xs">
                            <div className="rounded-2xl bg-sand-50 border border-sage-100 p-3">
                              <div className="font-bold text-sage-900 flex items-center gap-1.5 mb-1">
                                <FlaskConical className="w-3.5 h-3.5 text-emerald-600" />
                                1. Scientific Research Backing
                              </div>
                              <p className="text-sage-700 leading-relaxed">
                                {rec.scientificResearchBacking}
                              </p>
                            </div>

                            <div className="rounded-2xl bg-sand-50 border border-sage-100 p-3">
                              <div className="font-bold text-sage-900 flex items-center gap-1.5 mb-1">
                                <Microscope className="w-3.5 h-3.5 text-sky-600" />
                                2. Science Behind Ingredient Claims
                              </div>
                              <p className="text-sage-700 leading-relaxed">
                                {rec.scienceBehindClaims}
                              </p>
                            </div>

                            <div className="rounded-2xl bg-sand-50 border border-sage-100 p-3">
                              <div className="font-bold text-sage-900 flex items-center gap-1.5 mb-1">
                                <Pill className="w-3.5 h-3.5 text-indigo-600" />
                                3. Recommended Clinical Dosages
                              </div>
                              <p className="text-sage-700 leading-relaxed">
                                {rec.recommendedClinicalDosage}
                              </p>
                            </div>

                            <div className="rounded-2xl bg-sand-50 border border-sage-100 p-3">
                              <div className="font-bold text-sage-900 flex items-center gap-1.5 mb-1">
                                <Award className="w-3.5 h-3.5 text-amber-600" />
                                4. Quality of Available Evidence
                              </div>
                              <p className="text-sage-700 leading-relaxed">
                                {rec.evidenceQualityAssessment}
                              </p>
                            </div>
                          </div>

                          <div className="rounded-2xl bg-amber-50/70 border border-amber-200 p-3 text-xs">
                            <div className="font-bold text-amber-950 flex items-center gap-1.5 mb-1">
                              <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
                              5. Safety Considerations &amp; Drug Interactions
                            </div>
                            <p className="text-sage-900 leading-relaxed">
                              {rec.safetyAndInteractions}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-xs text-sage-600 pl-12">
              <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
              Synthesizing clinical trials &amp; screening interactions...
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Quick-Reply Chips + Input Bar */}
        <div className="p-4 bg-white border-t border-sage-200 space-y-3">
          {suggestedReplies.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {suggestedReplies.map((chip, idx) => (
                <button
                  key={idx}
                  onClick={() => sendTurn(chip)}
                  className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-sand-100 hover:bg-emerald-50 hover:border-emerald-300 text-sage-900 border border-sage-200 transition"
                >
                  {chip}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendTurn();
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Share your goals, age, medications, diet—or ask about any supplement..."
              className="flex-1 rounded-2xl border border-sage-300 bg-sand-50 px-4 py-3 text-xs sm:text-sm text-sage-950 focus:outline-none focus:ring-2 focus:ring-sage-700"
            />
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-sage-900 hover:bg-sage-800 text-white font-bold px-5 py-3 text-xs sm:text-sm transition shrink-0"
            >
              <Send className="w-4 h-4" /> Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
