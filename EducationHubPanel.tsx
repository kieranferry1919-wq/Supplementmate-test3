"use client";

import React, { useState } from "react";
import {
  GraduationCap,
  Crown,
  Lock,
  Clock,
  CheckCircle2,
  BookOpen,
} from "lucide-react";
import { EDUCATIONAL_ARTICLES } from "@/data/education";

interface EducationHubPanelProps {
  isPro: boolean;
  onOpenProModal: () => void;
}

export default function EducationHubPanel({
  isPro,
  onOpenProModal,
}: EducationHubPanelProps) {
  const [selectedId, setSelectedId] = useState<string>(EDUCATIONAL_ARTICLES[0].id);

  const activeArticle =
    EDUCATIONAL_ARTICLES.find((a) => a.id === selectedId) || EDUCATIONAL_ARTICLES[0];

  const locked = activeArticle.isProExclusive && !isPro;

  return (
    <div className="grid lg:grid-cols-12 gap-6">
      {/* Left Article Selector */}
      <div className="lg:col-span-5 space-y-4">
        <div className="rounded-3xl bg-white border border-sage-200 p-6 shadow-soft">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sage-100 text-sage-800 text-xs font-bold mb-2">
            <GraduationCap className="w-3.5 h-3.5" /> Supplement Science Academy
          </div>
          <h2 className="text-2xl font-bold text-sage-950">
            Evidence &amp; Effectiveness Guides
          </h2>
          <p className="text-xs sm:text-sm text-sage-600 mt-1">
            Learn how clinical researchers separate proven nutraceuticals from expensive marketing
            tricks—whether you are standing in a pharmacy aisle or reviewing bloodwork at home.
          </p>

          <div className="space-y-2.5 mt-5">
            {EDUCATIONAL_ARTICLES.map((art) => {
              const isSelected = art.id === selectedId;
              return (
                <button
                  key={art.id}
                  onClick={() => setSelectedId(art.id)}
                  className={`w-full text-left rounded-2xl border p-4 transition ${
                    isSelected
                      ? "bg-sage-950 text-white border-sage-950 shadow-md"
                      : "bg-sand-50 text-sage-950 border-sage-200 hover:bg-sage-50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        art.isProExclusive
                          ? "bg-amber-400 text-sage-950"
                          : isSelected
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-sage-200 text-sage-800"
                      }`}
                    >
                      {art.isProExclusive ? "Pro Exclusive" : art.tag}
                    </span>
                    <span
                      className={`text-[11px] flex items-center gap-1 ${
                        isSelected ? "text-sage-300" : "text-sage-500"
                      }`}
                    >
                      <Clock className="w-3 h-3" /> {art.readTime}
                    </span>
                  </div>
                  <div className="text-sm font-bold leading-snug mt-1 flex items-start justify-between gap-2">
                    <span>{art.title}</span>
                    {art.isProExclusive && !isPro && (
                      <Lock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right Article Reader */}
      <div className="lg:col-span-7">
        <article className="rounded-3xl bg-white border border-sage-200 p-6 sm:p-8 shadow-soft space-y-6">
          <div className="pb-5 border-b border-sage-100">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  activeArticle.isProExclusive
                    ? "bg-amber-100 text-amber-950"
                    : "bg-emerald-100 text-emerald-900"
                }`}
              >
                {activeArticle.tag}
              </span>
              <span className="text-xs text-sage-500 flex items-center gap-1">
                <BookOpen className="w-3.5 h-3.5" /> {activeArticle.readTime}
              </span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-sage-950 leading-tight">
              {activeArticle.title}
            </h3>
            <p className="text-sm sm:text-base text-sage-700 mt-2 leading-relaxed">
              {activeArticle.subtitle}
            </p>
          </div>

          {/* Key Takeaways */}
          <div className="rounded-2xl bg-sand-50 border border-sage-200 p-5">
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-800 mb-3">
              Key Scientific Takeaways
            </div>
            <ul className="space-y-2">
              {activeArticle.keyTakeaways.map((kt, idx) => (
                <li key={idx} className="text-xs sm:text-sm text-sage-900 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{kt}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Body Content or Stripe Pro Gate */}
          {locked ? (
            <div className="rounded-3xl bg-sage-950 text-white p-7 text-center space-y-4">
              <Crown className="w-10 h-10 text-amber-400 mx-auto" />
              <h4 className="text-xl font-extrabold">
                Exclusive SuppleMate Pro Clinical Masterclass
              </h4>
              <p className="text-xs sm:text-sm text-sage-300 max-w-md mx-auto leading-relaxed">
                Unlock full access to our Bloodwork Biomarker Reference Guide, Pharmacist&apos;s
                CYP450 Drug–Herb Playbook, and Advanced Barcode Lab Audits with a single one-time
                payment—no recurring subscription.
              </p>
              <button
                onClick={onOpenProModal}
                className="inline-flex items-center gap-2 rounded-2xl bg-amber-400 hover:bg-amber-300 text-sage-950 font-extrabold text-sm px-6 py-3.5 transition shadow-md"
              >
                <Lock className="w-4 h-4" /> Unlock Lifetime Pro Access ($29 One-Time)
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {activeArticle.bodySections.map((sec, idx) => (
                <div key={idx} className="space-y-2">
                  <h4 className="text-base sm:text-lg font-bold text-sage-950">{sec.heading}</h4>
                  <p className="text-sm text-sage-800 leading-relaxed">{sec.content}</p>
                </div>
              ))}
            </div>
          )}
        </article>
      </div>
    </div>
  );
}
