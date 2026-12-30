"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Leaf,
  Search,
  Sparkles,
  ShieldCheck,
  Layers,
  Rocket,
  SlidersHorizontal,
  Plus,
  Check,
  AlertTriangle,
  FlaskConical,
  ArrowUpRight,
  BookOpen,
  ScanBarcode,
  Bot,
  GraduationCap,
  Crown,
  Package,
  Camera,
  Download,
} from "lucide-react";
import { SUPPLEMENTS, Supplement, EvidenceGrade } from "@/data/supplements";
import { BRANDED_PRODUCTS, BrandedProduct } from "@/data/products";
import SupplementModal, { gradeColors } from "@/components/SupplementModal";
import ProductModal from "@/components/ProductModal";
import BarcodeScannerPanel from "@/components/BarcodeScannerPanel";
import AiConsultantChat from "@/components/AiConsultantChat";
import AiSagePanel from "@/components/AiSagePanel";
import StackCheckerPanel from "@/components/StackCheckerPanel";
import EducationHubPanel from "@/components/EducationHubPanel";
import StripeProModal from "@/components/StripeProModal";
import DomainDeployModal from "@/components/DomainDeployModal";
import { evaluateStack } from "@/lib/clinicalEngine";

type ActiveTab = "database" | "scanner" | "consultant" | "label" | "stack" | "academy";

const CATEGORIES: ("All" | Supplement["category"])[] = [
  "All",
  "Foundational",
  "Cognition & Focus",
  "Sleep & Stress",
  "Metabolic & Heart",
  "Performance & Recovery",
  "Gut & Longevity",
  "Overhyped / Watchlist",
];

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("database");
  const [scannerAutoStart, setScannerAutoStart] = useState(false);
  const [cameraPermissionStatus, setCameraPermissionStatus] = useState<
    "prompting" | "granted" | "blocked" | "idle"
  >("idle");

  // Unified Database Search & Filters (Product Name, Brand, Barcode, or Ingredient)
  const [searchQuery, setSearchQuery] = useState("");
  const [viewFilter, setViewFilter] = useState<"all" | "ingredients" | "products">("all");
  const [selectedCategory, setSelectedCategory] =
    useState<"All" | Supplement["category"]>("All");
  const [selectedGrade, setSelectedGrade] = useState<"All" | EvidenceGrade>("All");
  const [sortBy, setSortBy] = useState<"worth" | "safety" | "cost" | "trials">("worth");

  // User Stack, Meds & Pro Lifetime State
  const [stackIds, setStackIds] = useState<string[]>([
    "creatine-monohydrate",
    "vitamin-d3",
    "magnesium-glycinate",
  ]);
  const [medicationIds, setMedicationIds] = useState<string[]>([]);
  const [isPro, setIsPro] = useState(false);
  const [paymentBanner, setPaymentBanner] = useState<string | null>(null);

  // Modals
  const [inspectedSupplementId, setInspectedSupplementId] = useState<string | null>(null);
  const [inspectedProduct, setInspectedProduct] = useState<BrandedProduct | null>(null);
  const [proModalOpen, setProModalOpen] = useState(false);
  const [deployModalOpen, setDeployModalOpen] = useState(false);
  const [zipDownloadAvailable, setZipDownloadAvailable] = useState(false);

  // 1. Hydrate state + Verify Stripe Return URL + Request Camera Permission on App Launch
  useEffect(() => {
    try {
      const savedStack = localStorage.getItem("supplemate_stack_v1");
      const savedMeds = localStorage.getItem("supplemate_meds_v1");
      const savedPro = localStorage.getItem("supplemate_pro_unlocked_v1");
      if (savedStack) setStackIds(JSON.parse(savedStack));
      if (savedMeds) setMedicationIds(JSON.parse(savedMeds));
      if (savedPro === "true") setIsPro(true);
    } catch {}

    // Verify Stripe Checkout return (?payment=success&session_id=...)
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const payment = params.get("payment");
      const sessionId = params.get("session_id");
      if (payment === "success" && sessionId) {
        fetch(`/api/stripe/verify?session_id=${encodeURIComponent(sessionId)}`)
          .then((r) => r.json())
          .then((d) => {
            if (d?.verified) {
              setIsPro(true);
              try {
                localStorage.setItem("supplemate_pro_unlocked_v1", "true");
              } catch {}
              setPaymentBanner(
                "Payment Verified! SuppleMate Pro Lifetime Access is now unlocked."
              );
              window.history.replaceState({}, "", window.location.pathname);
            }
          })
          .catch(() => {});
      }
    }

    // Prompt device camera permission on app launch (releases probe stream immediately until Scanner opens)
    if (
      typeof navigator !== "undefined" &&
      navigator.mediaDevices &&
      typeof navigator.mediaDevices.getUserMedia === "function"
    ) {
      setCameraPermissionStatus("prompting");
      navigator.mediaDevices
        .getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false })
        .then((stream) => {
          stream.getTracks().forEach((track) => track.stop());
          setCameraPermissionStatus("granted");
        })
        .catch(() => {
          setCameraPermissionStatus("blocked");
        });
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("supplemate_stack_v1", JSON.stringify(stackIds));
    } catch {}
  }, [stackIds]);

  useEffect(() => {
    try {
      localStorage.setItem("supplemate_meds_v1", JSON.stringify(medicationIds));
    } catch {}
  }, [medicationIds]);

  function handleUnlockProSuccess() {
    setIsPro(true);
    try {
      localStorage.setItem("supplemate_pro_unlocked_v1", "true");
    } catch {}
    setPaymentBanner(
      "Welcome to SuppleMate Pro! Advanced lab audits, personalized protocols & Pro masterclasses are now unlocked."
    );
  }

  function openBarcodeScannerWithCamera() {
    setScannerAutoStart(true);
    setActiveTab("scanner");
  }

  function toggleStack(id: string) {
    setStackIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function toggleMedication(id: string) {
    setMedicationIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  const stackSummary = useMemo(
    () => evaluateStack(stackIds, medicationIds),
    [stackIds, medicationIds]
  );

  // Filter Branded Products (Search by Product Name, Brand, Barcode, or Ingredient!)
  const filteredProducts = useMemo(() => {
    if (viewFilter === "ingredients") return [];
    const q = searchQuery.trim().toLowerCase();
    return BRANDED_PRODUCTS.filter((p) => {
      if (selectedGrade !== "All" && p.evidenceGrade !== selectedGrade) return false;
      if (!q) return true;
      return (
        p.productName.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.barcode.includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.ingredients.some(
          (i) =>
            i.name.toLowerCase().includes(q) || i.formUsed.toLowerCase().includes(q)
        )
      );
    }).sort((a, b) => b.overallWorthScore - a.overallWorthScore);
  }, [searchQuery, viewFilter, selectedGrade]);

  // Filter Ingredient Monographs
  const filteredSupplements = useMemo(() => {
    if (viewFilter === "products") return [];
    const q = searchQuery.trim().toLowerCase();
    return SUPPLEMENTS.filter((s) => {
      if (selectedCategory !== "All" && s.category !== selectedCategory) return false;
      if (selectedGrade !== "All" && s.evidenceGrade !== selectedGrade) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.subtitle.toLowerCase().includes(q) ||
        s.tldr.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.bestForms.some((f) => f.toLowerCase().includes(q)) ||
        s.outcomes.some((o) => o.condition.toLowerCase().includes(q))
      );
    }).sort((a, b) => {
      if (sortBy === "worth") return b.worthScore - a.worthScore;
      if (sortBy === "safety") return b.safetyScore - a.safetyScore;
      if (sortBy === "cost") return a.monthlyCostUSD - b.monthlyCostUSD;
      return b.humanTrialsCount - a.humanTrialsCount;
    });
  }, [searchQuery, viewFilter, selectedCategory, selectedGrade, sortBy]);

  const inspectedSupplement = useMemo(
    () => SUPPLEMENTS.find((s) => s.id === inspectedSupplementId) || null,
    [inspectedSupplementId]
  );

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Clinical Status & Vercel/Stripe Bar */}
      <div className="bg-sage-950 text-sage-100 text-xs py-2 px-4 border-b border-sage-800">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>
                <strong>Independent Evidence Reviews:</strong> Zero brand sponsorships • 6,200+
                Human RCTs indexed
              </span>
            </span>
            {cameraPermissionStatus === "granted" && (
              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-semibold">
                <Camera className="w-3 h-3" /> Camera Ready
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            {zipDownloadAvailable && (
              <a
                href="/api/download"
                download="supplemate-vercel-ready.zip"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500 hover:bg-emerald-400 text-sage-950 font-extrabold text-xs transition shadow-sm"
              >
                <Download className="w-3.5 h-3.5" /> Download Vercel .ZIP
              </a>
            )}
            <button
              onClick={() => setDeployModalOpen(true)}
              className="inline-flex items-center gap-1 text-sage-300 hover:text-white font-medium"
            >
              <Rocket className="w-3.5 h-3.5 text-emerald-400" /> Vercel + Domain Guide
            </button>
          </div>
        </div>
      </div>

      {/* Payment Confirmation Banner */}
      {paymentBanner && (
        <div className="bg-emerald-600 text-white text-xs sm:text-sm font-semibold py-2.5 px-4 text-center flex items-center justify-center gap-3">
          <Crown className="w-4 h-4 text-amber-300 shrink-0" />
          <span>{paymentBanner}</span>
          <button
            onClick={() => setPaymentBanner(null)}
            className="underline text-emerald-100 hover:text-white text-xs"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Sticky Main Header */}
      <header className="sticky top-0 z-40 bg-sand-50/95 backdrop-blur-md border-b border-sage-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Brand Logo */}
          <button
            onClick={() => setActiveTab("database")}
            className="flex items-center gap-2.5 text-left group"
          >
            <div className="w-10 h-10 rounded-2xl bg-sage-900 text-white flex items-center justify-center shadow-sm group-hover:bg-sage-800 transition">
              <Leaf className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <div className="text-base sm:text-lg font-extrabold tracking-tight text-sage-950 leading-none">
                Supplement Sage
              </div>
              <div className="text-[11px] font-semibold text-emerald-700 tracking-wide mt-0.5">
                SuppleMate • AI &amp; Barcode Science
              </div>
            </div>
          </button>

          {/* Navigation Tabs */}
          <nav className="flex flex-wrap items-center gap-1 bg-sand-100 p-1.5 rounded-2xl border border-sage-200/80">
            <button
              onClick={() => setActiveTab("database")}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition ${
                activeTab === "database"
                  ? "bg-white text-sage-950 shadow-sm"
                  : "text-sage-700 hover:text-sage-950"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 text-sage-600" />
              Database
            </button>

            <button
              onClick={openBarcodeScannerWithCamera}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition ${
                activeTab === "scanner"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-emerald-800 bg-emerald-50/80 hover:bg-emerald-100"
              }`}
            >
              <ScanBarcode className="w-3.5 h-3.5" />
              Scan Barcode
            </button>

            <button
              onClick={() => setActiveTab("consultant")}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition ${
                activeTab === "consultant"
                  ? "bg-white text-sage-950 shadow-sm"
                  : "text-sage-700 hover:text-sage-950"
              }`}
            >
              <Bot className="w-3.5 h-3.5 text-emerald-600" />
              AI Consultant
            </button>

            <button
              onClick={() => setActiveTab("label")}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition ${
                activeTab === "label"
                  ? "bg-white text-sage-950 shadow-sm"
                  : "text-sage-700 hover:text-sage-950"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-sky-600" />
              Label Audit
            </button>

            <button
              onClick={() => setActiveTab("stack")}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition ${
                activeTab === "stack"
                  ? "bg-white text-sage-950 shadow-sm"
                  : "text-sage-700 hover:text-sage-950"
              }`}
            >
              <Layers className="w-3.5 h-3.5 text-indigo-600" />
              Stack
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                  stackSummary.interactions.some((i) => i.severity === "Major")
                    ? "bg-rose-600 text-white"
                    : "bg-sage-200 text-sage-900"
                }`}
              >
                {stackIds.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab("academy")}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition ${
                activeTab === "academy"
                  ? "bg-white text-sage-950 shadow-sm"
                  : "text-sage-700 hover:text-sage-950"
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5 text-amber-600" />
              Learn
            </button>
          </nav>

          {/* Stripe One-Time Pro Unlock CTA */}
          <button
            onClick={() => setProModalOpen(true)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-extrabold transition shadow-sm ${
              isPro
                ? "bg-amber-100 text-amber-950 border border-amber-300"
                : "bg-sage-950 hover:bg-sage-800 text-amber-300"
            }`}
          >
            <Crown className="w-3.5 h-3.5 text-amber-400" />
            {isPro ? "PRO LIFETIME" : "Unlock Pro • $29"}
          </button>
        </div>
      </header>

      {/* Hero Section (Compact & Action-Oriented for Both In-Store Shopping & Home Research) */}
      {activeTab === "database" && (
        <section className="relative overflow-hidden border-b border-sage-200/70 bg-gradient-to-b from-sage-50/90 via-sand-50 to-sand-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-12">
            <div className="grid lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-8">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100/80 border border-emerald-200 text-emerald-900 text-xs font-bold mb-3">
                  <FlaskConical className="w-3.5 h-3.5 text-emerald-700" />
                  In-Store Barcode Scanner + Clinical Research Engine
                </div>
                <h1 className="text-3xl sm:text-5xl font-extrabold text-sage-950 tracking-tight leading-[1.12]">
                  Make smarter supplement decisions{" "}
                  <span className="text-emerald-700 underline decoration-emerald-300/80 decoration-4 underline-offset-4">
                    backed by clinical science
                  </span>
                  .
                </h1>
                <p className="text-sm sm:text-base text-sage-700 mt-3.5 leading-relaxed max-w-2xl">
                  Scan any bottle barcode in-store with Gemini AI, search products by{" "}
                  <strong>brand, name, or ingredient</strong>, or chat with our{" "}
                  <strong>AI Health Consultant</strong> for dosages and drug–interaction safety
                  tailored to your goals, age, diet, and medications.
                </p>

                <div className="flex flex-wrap items-center gap-3 mt-6">
                  <button
                    onClick={openBarcodeScannerWithCamera}
                    className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-5 py-3.5 text-sm shadow-sm transition"
                  >
                    <ScanBarcode className="w-4 h-4" />
                    Scan Barcode (Camera)
                  </button>
                  <button
                    onClick={() => setActiveTab("consultant")}
                    className="inline-flex items-center gap-2 rounded-2xl bg-sage-900 hover:bg-sage-800 text-white font-bold px-5 py-3.5 text-sm shadow-sm transition"
                  >
                    <Bot className="w-4 h-4 text-emerald-400" />
                    Start AI Health Consultation
                  </button>
                  <button
                    onClick={() => setActiveTab("academy")}
                    className="inline-flex items-center gap-1.5 rounded-2xl bg-white hover:bg-sage-50 text-sage-900 border border-sage-300 font-semibold px-4 py-3.5 text-xs sm:text-sm transition"
                  >
                    <GraduationCap className="w-4 h-4 text-amber-600" />
                    How to Read Labels
                  </button>
                </div>
              </div>

              {/* Quick Shopping vs Home Mode Card */}
              <div className="lg:col-span-4 rounded-3xl bg-white border border-sage-200 p-5 shadow-soft space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                  Built For Every Moment
                </div>
                <div className="rounded-2xl bg-sand-50 border border-sage-100 p-3.5">
                  <div className="text-xs font-bold text-sage-950">Shopping In-Store?</div>
                  <p className="text-[11px] text-sage-600 mt-0.5">
                    Tap <strong>Scan Barcode</strong> to check clinical study doses, proprietary
                    blends &amp; third-party USP/NSF seals in 3 seconds.
                  </p>
                </div>
                <div className="rounded-2xl bg-sand-50 border border-sage-100 p-3.5">
                  <div className="text-xs font-bold text-sage-950">Researching At Home?</div>
                  <p className="text-[11px] text-sage-600 mt-0.5">
                    Chat with the <strong>AI Health Consultant</strong> &amp; screen your daily
                    stack against 7 prescription medication classes.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Main Dynamic Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === "database" && (
          <div className="space-y-8">
            {/* Unified Search & Filter Control Panel */}
            <div className="rounded-3xl bg-white border border-sage-200 p-5 shadow-soft space-y-4">
              <div className="flex flex-col md:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-sage-500 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by product name, brand, barcode, or ingredient (e.g., Thorne, AG1, Goli, Magnesium, Creatine, Sleep)..."
                    className="w-full rounded-2xl border border-sage-200 bg-sand-50 pl-11 pr-4 py-3.5 text-sm text-sage-950 placeholder:text-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-600"
                  />
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <SlidersHorizontal className="w-4 h-4 text-sage-600 hidden sm:block" />
                  <select
                    aria-label="Sort supplements"
                    value={sortBy}
                    onChange={(e) =>
                      setSortBy(e.target.value as "worth" | "safety" | "cost" | "trials")
                    }
                    className="rounded-2xl border border-sage-200 bg-sand-50 px-3.5 py-3.5 text-xs sm:text-sm font-semibold text-sage-900 focus:outline-none focus:ring-2 focus:ring-sage-600"
                  >
                    <option value="worth">Sort: Highest Worth-It Score</option>
                    <option value="safety">Sort: Highest Safety Score</option>
                    <option value="trials">Sort: Most Clinical Trials</option>
                    <option value="cost">Sort: Lowest Monthly Cost</option>
                  </select>
                </div>
              </div>

              {/* View Type + Evidence Grade Pills */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-sage-100">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      {
                        id: "all",
                        label: `All (${
                          filteredProducts.length + filteredSupplements.length
                        })`,
                      },
                      {
                        id: "products",
                        label: `Branded Products (${BRANDED_PRODUCTS.length})`,
                      },
                      {
                        id: "ingredients",
                        label: `Ingredients (${SUPPLEMENTS.length})`,
                      },
                    ] as const
                  ).map((v) => (
                    <button
                      key={v.id}
                      onClick={() => setViewFilter(v.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                        viewFilter === v.id
                          ? "bg-emerald-600 text-white"
                          : "bg-sand-100 text-sage-800 hover:bg-sage-100"
                      }`}
                    >
                      {v.label}
                    </button>
                  ))}

                  <span className="text-sage-300 mx-1">|</span>

                  {(
                    [
                      { id: "All", label: "All Grades" },
                      { id: "A", label: "Grade A • Strong" },
                      { id: "B", label: "Grade B • Targeted" },
                      { id: "C", label: "Grade C • Mixed" },
                      { id: "D", label: "Grade D • Skip" },
                    ] as const
                  ).map((g) => (
                    <button
                      key={g.id}
                      onClick={() => setSelectedGrade(g.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                        selectedGrade === g.id
                          ? "bg-sage-900 text-white"
                          : "bg-sand-100 text-sage-800 hover:bg-sage-100"
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>

                {(selectedGrade !== "All" ||
                  selectedCategory !== "All" ||
                  viewFilter !== "all" ||
                  searchQuery) && (
                  <button
                    onClick={() => {
                      setSelectedGrade("All");
                      setSelectedCategory("All");
                      setViewFilter("all");
                      setSearchQuery("");
                    }}
                    className="text-xs font-bold text-emerald-700 hover:underline"
                  >
                    Reset All
                  </button>
                )}
              </div>

              {/* Category Filter */}
              {viewFilter !== "products" && (
                <div className="flex flex-wrap gap-1.5">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition ${
                        selectedCategory === cat
                          ? "bg-sage-900 text-white border-sage-900"
                          : "bg-white text-sage-700 border-sage-200 hover:bg-sand-50"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Section 1: Branded Commercial Products (Searchable by Brand, Product Name, Barcode, Ingredient) */}
            {filteredProducts.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-extrabold text-sage-950 flex items-center gap-2">
                    <Package className="w-5 h-5 text-emerald-700" />
                    Commercial Branded Products ({filteredProducts.length})
                  </h2>
                  <span className="text-xs text-sage-600">
                    Click any bottle to inspect per-ingredient clinical doses &amp; UPC audit
                  </span>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredProducts.map((prod) => {
                    const c = gradeColors(prod.evidenceGrade);
                    return (
                      <article
                        key={prod.id}
                        onClick={() => setInspectedProduct(prod)}
                        className="cursor-pointer group rounded-3xl bg-white border border-sage-200 hover:border-emerald-500 shadow-soft hover:shadow-elevated transition p-5 flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2.5">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${c.pill}`}
                            >
                              GRADE {prod.evidenceGrade}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${c.bg} ${c.text} ${c.border}`}
                            >
                              {prod.verdictBadge}
                            </span>
                          </div>

                          <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                            {prod.brand}
                          </div>
                          <h3 className="text-base font-extrabold text-sage-950 group-hover:text-emerald-800 transition flex items-center gap-1 mt-0.5">
                            {prod.productName}
                            <ArrowUpRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition text-emerald-700 shrink-0" />
                          </h3>

                          <p className="text-xs text-sage-700 mt-2 line-clamp-2 leading-relaxed">
                            {prod.scientificConsensus}
                          </p>
                        </div>

                        <div className="mt-4 pt-3 border-t border-sage-100 flex items-center justify-between text-xs">
                          <span className="font-mono text-[11px] text-sage-500">
                            UPC {prod.barcode}
                          </span>
                          <span className="font-bold text-sage-950">
                            Worth {prod.overallWorthScore}/100 • ${prod.retailPriceUSD}
                          </span>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Section 2: Evidence-Based Ingredient Monographs */}
            {filteredSupplements.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-lg font-extrabold text-sage-950 flex items-center gap-2">
                  <FlaskConical className="w-5 h-5 text-emerald-700" />
                  Evidence-Based Ingredient Monographs ({filteredSupplements.length})
                </h2>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {filteredSupplements.map((supp) => {
                    const colors = gradeColors(supp.evidenceGrade);
                    const inStack = stackIds.includes(supp.id);
                    const hasUserMedConflict = medicationIds.some((m) =>
                      supp.medicationFlags.includes(m)
                    );

                    return (
                      <article
                        key={supp.id}
                        className="group rounded-3xl bg-white border border-sage-200/90 hover:border-sage-400 shadow-soft hover:shadow-elevated transition flex flex-col justify-between p-6"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-3">
                            <span
                              className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold tracking-wide ${colors.pill}`}
                            >
                              GRADE {supp.evidenceGrade}
                            </span>
                            <span
                              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${colors.bg} ${colors.text} ${colors.border}`}
                            >
                              {supp.worthVerdict}
                            </span>
                          </div>

                          <button
                            onClick={() => setInspectedSupplementId(supp.id)}
                            className="text-left group/title"
                          >
                            <h3 className="text-lg font-bold text-sage-950 group-hover/title:text-emerald-800 transition flex items-center gap-1">
                              {supp.name}
                              <ArrowUpRight className="w-4 h-4 opacity-0 group-hover/title:opacity-100 transition text-emerald-700 shrink-0" />
                            </h3>
                          </button>
                          <p className="text-xs text-sage-600 mt-0.5 line-clamp-1">
                            {supp.subtitle}
                          </p>

                          <p className="text-xs sm:text-sm text-sage-800 mt-3 leading-relaxed line-clamp-3">
                            {supp.tldr}
                          </p>

                          <div className="mt-4 pt-4 border-t border-sage-100 space-y-2.5">
                            <div>
                              <div className="flex justify-between text-xs mb-1">
                                <span className="font-semibold text-sage-700">
                                  Clinical Efficacy
                                </span>
                                <span className="font-bold text-sage-950">
                                  {supp.efficacyScore}/100
                                </span>
                              </div>
                              <div className="h-1.5 w-full rounded-full bg-sand-200 overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${
                                    supp.efficacyScore >= 80
                                      ? "bg-emerald-600"
                                      : supp.efficacyScore >= 60
                                      ? "bg-sky-600"
                                      : "bg-rose-500"
                                  }`}
                                  style={{ width: `${Math.max(6, supp.efficacyScore)}%` }}
                                />
                              </div>
                            </div>

                            <div>
                              <div className="flex justify-between text-xs mb-1">
                                <span className="font-semibold text-sage-700">Safety Profile</span>
                                <span className="font-bold text-sage-950">
                                  {supp.safetyScore}/100 • {supp.safetyTier.split(" —")[0]}
                                </span>
                              </div>
                              <div className="h-1.5 w-full rounded-full bg-sand-200 overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${
                                    supp.safetyScore >= 85
                                      ? "bg-emerald-500"
                                      : supp.safetyScore >= 70
                                      ? "bg-amber-500"
                                      : "bg-rose-600"
                                  }`}
                                  style={{ width: `${Math.max(6, supp.safetyScore)}%` }}
                                />
                              </div>
                            </div>
                          </div>

                          {hasUserMedConflict && (
                            <div className="mt-3 rounded-xl bg-rose-50 border border-rose-200 px-3 py-1.5 text-[11px] font-semibold text-rose-800 flex items-center gap-1.5">
                              <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                              Interaction flag with your active medication filter
                            </div>
                          )}
                        </div>

                        <div className="mt-5 pt-3.5 border-t border-sage-100 flex items-center justify-between gap-2">
                          <div className="text-xs text-sage-600">
                            <span className="font-bold text-sage-950">
                              ${supp.monthlyCostUSD}/mo
                            </span>{" "}
                            • {supp.humanTrialsCount} RCTs
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => setInspectedSupplementId(supp.id)}
                              className="px-3 py-2 rounded-xl text-xs font-semibold bg-sand-100 hover:bg-sage-100 text-sage-900 transition"
                            >
                              Review
                            </button>
                            <button
                              onClick={() => toggleStack(supp.id)}
                              className={`inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                                inStack
                                  ? "bg-emerald-100 text-emerald-900 border border-emerald-300"
                                  : "bg-sage-900 hover:bg-sage-800 text-white"
                              }`}
                            >
                              {inStack ? (
                                <>
                                  <Check className="w-3.5 h-3.5" /> Stacked
                                </>
                              ) : (
                                <>
                                  <Plus className="w-3.5 h-3.5" /> Stack
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            )}

            {filteredProducts.length === 0 && filteredSupplements.length === 0 && (
              <div className="rounded-3xl bg-white border border-sage-200 p-12 text-center space-y-3">
                <p className="text-base font-bold text-sage-950">
                  No exact database match for &ldquo;{searchQuery}&rdquo;.
                </p>
                <p className="text-xs sm:text-sm text-sage-600">
                  Scan its barcode with Gemini AI or ask our AI Health Consultant for an instant
                  evidence review!
                </p>
                <div className="flex justify-center gap-3 pt-2">
                  <button
                    onClick={openBarcodeScannerWithCamera}
                    className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 text-white px-5 py-2.5 text-xs font-bold"
                  >
                    <ScanBarcode className="w-4 h-4" /> Scan Product Barcode
                  </button>
                  <button
                    onClick={() => setActiveTab("consultant")}
                    className="inline-flex items-center gap-2 rounded-2xl bg-sage-900 text-white px-5 py-2.5 text-xs font-bold"
                  >
                    <Bot className="w-4 h-4" /> Ask AI Health Consultant
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === "scanner" && (
          <BarcodeScannerPanel
            autoRequestCamera={scannerAutoStart}
            isPro={isPro}
            onOpenProModal={() => setProModalOpen(true)}
            onInspectMonograph={(id) => setInspectedSupplementId(id)}
          />
        )}

        {activeTab === "consultant" && (
          <AiConsultantChat
            stackIds={stackIds}
            onToggleStack={toggleStack}
            onInspectMonograph={(id) => setInspectedSupplementId(id)}
            isPro={isPro}
            onOpenProModal={() => setProModalOpen(true)}
          />
        )}

        {activeTab === "label" && (
          <AiSagePanel
            userMedications={medicationIds}
            stackIds={stackIds}
            onToggleStack={toggleStack}
            onInspectSupplement={(id) => setInspectedSupplementId(id)}
          />
        )}

        {activeTab === "stack" && (
          <StackCheckerPanel
            stackIds={stackIds}
            onToggleStack={toggleStack}
            onSetStack={setStackIds}
            medicationIds={medicationIds}
            onToggleMedication={toggleMedication}
            onInspectSupplement={(id) => setInspectedSupplementId(id)}
          />
        )}

        {activeTab === "academy" && (
          <EducationHubPanel
            isPro={isPro}
            onOpenProModal={() => setProModalOpen(true)}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-sage-950 text-sage-200 border-t border-sage-800 mt-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 text-white font-extrabold text-lg">
                <Leaf className="w-5 h-5 text-emerald-400" />
                Supplement Sage – SuppleMate
              </div>
              <p className="text-xs text-sage-300 mt-1.5 max-w-xl">
                Science-based supplement intelligence: Gemini AI barcode scanning, clinical trial
                reviews, personalized AI consultations, and medication safety screening.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              {!isPro && (
                <button
                  onClick={() => setProModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-sage-950 text-xs font-extrabold px-4 py-2.5 transition"
                >
                  <Crown className="w-3.5 h-3.5" /> Unlock Pro Lifetime ($29 One-Time)
                </button>
              )}
              <button
                onClick={() => setDeployModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-sage-800 hover:bg-sage-700 text-white text-xs font-semibold px-4 py-2.5 transition"
              >
                <Rocket className="w-3.5 h-3.5 text-emerald-400" /> Vercel + Domain Checklist
              </button>
            </div>
          </div>

          <div className="pt-5 border-t border-sage-800 text-[11px] text-sage-400 leading-relaxed flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="max-w-4xl">
              <strong className="text-sage-200">Medical Disclaimer:</strong> Educational synthesis
              only; not a substitute for professional medical diagnosis or advice. Always consult
              your physician or pharmacist before starting or combining dietary supplements with
              prescription medications.
            </p>
            <div className="shrink-0">© {new Date().getFullYear()} Supplement Sage · SuppleMate</div>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <SupplementModal
        supplement={inspectedSupplement}
        onClose={() => setInspectedSupplementId(null)}
        inStack={inspectedSupplement ? stackIds.includes(inspectedSupplement.id) : false}
        onToggleStack={toggleStack}
      />

      <ProductModal
        product={inspectedProduct}
        onClose={() => setInspectedProduct(null)}
        isPro={isPro}
        onOpenProModal={() => setProModalOpen(true)}
        onInspectMonograph={(id) => setInspectedSupplementId(id)}
      />

      <StripeProModal
        open={proModalOpen}
        onClose={() => setProModalOpen(false)}
        isPro={isPro}
        onUnlockSuccess={handleUnlockProSuccess}
      />

      <DomainDeployModal
        open={deployModalOpen}
        onClose={() => setDeployModalOpen(false)}
      />
    </div>
  );
}
