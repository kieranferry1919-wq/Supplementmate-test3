"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import {
  Camera,
  CameraOff,
  ScanBarcode,
  Sparkles,
  Upload,
  ShieldCheck,
  AlertTriangle,
  Lock,
  Crown,
  CheckCircle2,
  Loader2,
  Search,
  RefreshCw,
} from "lucide-react";
import { BrowserMultiFormatReader } from "@zxing/library";
import { BRANDED_PRODUCTS, BrandedProduct } from "@/data/products";
import { gradeColors } from "./SupplementModal";

interface BarcodeScannerPanelProps {
  autoRequestCamera?: boolean;
  isPro: boolean;
  onOpenProModal: () => void;
  onInspectMonograph: (supplementId: string) => void;
}

export default function BarcodeScannerPanel({
  autoRequestCamera = false,
  isPro,
  onOpenProModal,
  onInspectMonograph,
}: BarcodeScannerPanelProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const readerRef = useRef<BrowserMultiFormatReader | null>(null);

  const [cameraState, setCameraState] = useState<
    "idle" | "requesting" | "active" | "denied" | "unsupported"
  >("idle");
  const [cameraError, setCameraError] = useState<string | null>(null);

  const [manualBarcode, setManualBarcode] = useState("");
  const [scanningApi, setScanningApi] = useState(false);
  const [scannedProduct, setScannedProduct] = useState<BrandedProduct | null>(
    BRANDED_PRODUCTS[0]
  );
  const [scanSourceLabel, setScanSourceLabel] = useState<string>(
    "Sample Loaded • Scan any barcode or tap a product below"
  );
  const [visionNote, setVisionNote] = useState<string | null>(null);

  const stopCamera = useCallback(() => {
    if (readerRef.current) {
      try {
        readerRef.current.reset();
      } catch {}
      readerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraState((prev) => (prev === "active" ? "idle" : prev));
  }, []);

  const lookupBarcodeWithGemini = useCallback(
    async (payload: { barcode?: string; imageBase64?: string; mimeType?: string }) => {
      setScanningApi(true);
      setVisionNote(null);
      try {
        const res = await fetch("/api/barcode", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (res.ok && data?.product) {
          setScannedProduct(data.product);
          setScanSourceLabel(data.source || "Gemini Barcode Analysis");
          if (data.visionPreviewNote) {
            setVisionNote(data.visionPreviewNote);
          }
        }
      } catch {
        // ignore transient network error
      } finally {
        setScanningApi(false);
      }
    },
    []
  );

  const requestAndActivateCamera = useCallback(async () => {
    setCameraError(null);
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setCameraState("unsupported");
      setCameraError(
        "Camera API requires HTTPS or a device with a camera. Use Photo Upload or Instant Barcode Lookup below."
      );
      return;
    }

    setCameraState("requesting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      streamRef.current = stream;
      setCameraState("active");

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});

        // Attach ZXing real-time 1D UPC/EAN/Code128 barcode reader
        const codeReader = new BrowserMultiFormatReader();
        readerRef.current = codeReader;
        codeReader
          .decodeFromVideoDevice(null, videoRef.current, (result) => {
            if (result) {
              const codeText = result.getText();
              if (codeText) {
                stopCamera();
                setManualBarcode(codeText);
                lookupBarcodeWithGemini({ barcode: codeText });
              }
            }
          })
          .catch(() => {
            // Keep video stream alive for frame capture even if ZXing stream attach has a hiccup
          });
      }
    } catch (err: unknown) {
      setCameraState("denied");
      const msg =
        err instanceof Error && err.name === "NotAllowedError"
          ? "Camera permission was declined or blocked by your browser/iframe settings. Allow camera access in your address bar, snap a bottle photo, or enter a UPC code below."
          : "No active camera detected on this device—upload a barcode/bottle photo or test a real supplement UPC below.";
      setCameraError(msg);
    }
  }, [lookupBarcodeWithGemini, stopCamera]);

  // Prompt camera access automatically when Scanner launches with autoRequestCamera=true
  useEffect(() => {
    if (autoRequestCamera) {
      requestAndActivateCamera();
    }
    return () => {
      stopCamera();
    };
  }, [autoRequestCamera, requestAndActivateCamera, stopCamera]);

  function captureVideoFrameToGemini() {
    if (!videoRef.current) return;
    const canvas = document.createElement("canvas");
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 480;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
    stopCamera();
    lookupBarcodeWithGemini({ imageBase64: dataUrl, mimeType: "image/jpeg" });
  }

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = String(reader.result || "");
      lookupBarcodeWithGemini({
        imageBase64: base64,
        mimeType: file.type || "image/jpeg",
      });
    };
    reader.readAsDataURL(file);
  }

  const colors = scannedProduct ? gradeColors(scannedProduct.evidenceGrade) : null;

  return (
    <div className="grid lg:grid-cols-12 gap-6">
      {/* Left Column: Live Camera Viewfinder + Photo / UPC Controls */}
      <div className="lg:col-span-5 space-y-5">
        <div className="rounded-3xl bg-sage-950 text-white p-6 shadow-elevated space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold mb-2">
                <Sparkles className="w-3.5 h-3.5" /> Gemini API Barcode &amp; Vision Scanner
              </span>
              <h2 className="text-xl sm:text-2xl font-bold">In-Store Barcode Scanner</h2>
              <p className="text-xs text-sage-300 mt-1">
                Point your camera at any supplement barcode (UPC/EAN) or bottle label to instantly
                audit ingredient efficacy, clinical dosing, and safety.
              </p>
            </div>
          </div>

          {/* Live Camera Viewport */}
          <div className="relative rounded-2xl overflow-hidden bg-black/70 border border-sage-700 aspect-[4/3] flex flex-col items-center justify-center">
            <video
              ref={videoRef}
              playsInline
              muted
              className={`w-full h-full object-cover ${
                cameraState === "active" ? "block" : "hidden"
              }`}
            />

            {cameraState === "active" && (
              <>
                {/* Viewfinder Targeting Reticle */}
                <div className="pointer-events-none absolute inset-6 border-2 border-emerald-400/80 rounded-2xl flex items-center justify-center">
                  <div className="w-full h-0.5 bg-emerald-400 shadow-[0_0_12px_#34d399] animate-pulse" />
                </div>
                <div className="absolute bottom-3 inset-x-3 flex items-center justify-between gap-2">
                  <button
                    onClick={captureVideoFrameToGemini}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-sage-950 font-bold text-xs py-2.5 px-3 shadow-lg transition"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Capture Bottle to Gemini Vision
                  </button>
                  <button
                    onClick={stopCamera}
                    className="rounded-xl bg-sage-900/90 hover:bg-sage-800 text-white text-xs font-semibold py-2.5 px-3 border border-sage-700"
                  >
                    Stop
                  </button>
                </div>
              </>
            )}

            {cameraState !== "active" && (
              <div className="p-6 text-center space-y-3 max-w-xs">
                {cameraState === "denied" || cameraState === "unsupported" ? (
                  <CameraOff className="w-10 h-10 text-amber-400 mx-auto" />
                ) : (
                  <ScanBarcode className="w-11 h-11 text-emerald-400 mx-auto" />
                )}

                <div className="text-sm font-bold text-white">
                  {cameraState === "requesting"
                    ? "Requesting Camera Permission..."
                    : cameraState === "denied"
                    ? "Camera Access Needed or Unavailable"
                    : "Ready to Scan Supplement Barcodes"}
                </div>

                {cameraError ? (
                  <p className="text-xs text-amber-200/90 leading-relaxed">{cameraError}</p>
                ) : (
                  <p className="text-xs text-sage-300">
                    Tap below to grant camera permission and activate real-time UPC/EAN barcode
                    scanning.
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  <button
                    onClick={requestAndActivateCamera}
                    disabled={cameraState === "requesting"}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-sage-950 font-bold text-xs sm:text-sm px-4 py-2.5 transition shadow-md"
                  >
                    {cameraState === "requesting" ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" /> Prompting Camera...
                      </>
                    ) : (
                      <>
                        <Camera className="w-4 h-4" />{" "}
                        {cameraState === "denied" ? "Retry Camera Permission" : "Scan Barcode"}
                      </>
                    )}
                  </button>

                  <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl bg-sage-800 hover:bg-sage-700 text-white font-semibold text-xs px-3.5 py-2.5 border border-sage-700 transition">
                    <Upload className="w-3.5 h-3.5 text-emerald-300" />
                    Snap / Upload Photo
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            )}
          </div>

          {/* Manual UPC Entry */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (manualBarcode.trim()) {
                lookupBarcodeWithGemini({ barcode: manualBarcode.trim() });
              }
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={manualBarcode}
              onChange={(e) => setManualBarcode(e.target.value)}
              placeholder="Or type UPC / EAN barcode (e.g. 693749005254)..."
              className="flex-1 rounded-xl bg-sage-900 border border-sage-700 px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder:text-sage-400 focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
            <button
              type="submit"
              disabled={scanningApi}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-sand-100 text-sage-950 font-bold text-xs px-4 py-2.5 transition shrink-0"
            >
              {scanningApi ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Search className="w-3.5 h-3.5" />
              )}
              Lookup
            </button>
          </form>
        </div>

        {/* Instant Store Barcode Presets for Desktop Testing */}
        <div className="rounded-3xl bg-white border border-sage-200 p-5 shadow-soft">
          <div className="text-xs font-bold uppercase tracking-wider text-sage-600 mb-2.5">
            Instant In-Store Barcode Test (Tap Any Real UPC)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {BRANDED_PRODUCTS.slice(0, 6).map((prod) => (
              <button
                key={prod.id}
                onClick={() => {
                  setManualBarcode(prod.barcode);
                  lookupBarcodeWithGemini({ barcode: prod.barcode });
                }}
                className={`text-left rounded-2xl border p-3 transition ${
                  scannedProduct?.barcode === prod.barcode
                    ? "bg-sage-50 border-emerald-500 ring-1 ring-emerald-500"
                    : "bg-sand-50 border-sage-200/80 hover:bg-sage-50"
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono text-[10px] text-sage-500">UPC {prod.barcode}</span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-sage-200 text-sage-900">
                    Grade {prod.evidenceGrade}
                  </span>
                </div>
                <div className="text-xs font-bold text-sage-950 mt-0.5 truncate">
                  {prod.brand} — {prod.productName}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right Column: Instant Scientific Product & Ingredient Analysis */}
      <div className="lg:col-span-7">
        {scanningApi ? (
          <div className="rounded-3xl bg-white border border-sage-200 p-12 text-center shadow-soft space-y-3">
            <Loader2 className="w-9 h-9 text-emerald-600 animate-spin mx-auto" />
            <div className="text-base font-bold text-sage-950">
              Analyzing Product Barcode &amp; Clinical Ingredient Doses...
            </div>
            <p className="text-xs text-sage-600 max-w-md mx-auto">
              Cross-referencing active ingredients, salt bioavailability, and clinical RCT dosage
              thresholds via SuppleMate + Gemini API.
            </p>
          </div>
        ) : scannedProduct && colors ? (
          <div className="rounded-3xl bg-white border border-sage-200 p-6 sm:p-8 shadow-soft space-y-6">
            {visionNote && (
              <div className="rounded-2xl bg-sky-50 border border-sky-200 px-4 py-3 text-xs text-sky-900">
                {visionNote}
              </div>
            )}

            {/* Header */}
            <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-sage-100">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-extrabold ${colors.pill}`}>
                    GRADE {scannedProduct.evidenceGrade}
                  </span>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold border ${colors.bg} ${colors.text} ${colors.border}`}
                  >
                    {scannedProduct.verdictBadge}
                  </span>
                  <span className="font-mono text-xs text-sage-500 bg-sand-100 px-2.5 py-1 rounded-full">
                    UPC: {scannedProduct.barcode}
                  </span>
                </div>
                <div className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                  {scannedProduct.brand} • {scannedProduct.category}
                </div>
                <h3 className="text-2xl font-extrabold text-sage-950 mt-0.5">
                  {scannedProduct.productName}
                </h3>
                <div className="text-xs text-sage-600 mt-1">
                  Source: {scanSourceLabel} • ~${scannedProduct.retailPriceUSD} (
                  {scannedProduct.servingsPerContainer} servings) •{" "}
                  <strong>{scannedProduct.thirdPartyCertification}</strong>
                </div>
              </div>

              <div className="rounded-2xl bg-sand-50 border border-sage-200 px-5 py-3 text-center shrink-0">
                <div className="text-[10px] font-bold uppercase tracking-wider text-sage-500">
                  Worth-It Score
                </div>
                <div className="text-3xl font-extrabold text-sage-950">
                  {scannedProduct.overallWorthScore}
                  <span className="text-sm font-normal text-sage-500">/100</span>
                </div>
                <div className="text-[11px] font-semibold text-emerald-700">
                  {scannedProduct.safetyTier}
                </div>
              </div>
            </div>

            {/* Scientific Consensus */}
            <div className={`rounded-2xl p-4 border ${colors.bg} ${colors.border}`}>
              <div className={`text-xs font-bold uppercase tracking-wider mb-1 ${colors.text}`}>
                Scientific Consensus &amp; Clinical Effectiveness
              </div>
              <p className="text-sm text-sage-950 leading-relaxed font-medium">
                {scannedProduct.scientificConsensus}
              </p>
            </div>

            {/* Per-Ingredient Efficacy & Dose Breakdown */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-sage-700 mb-3">
                Ingredient-by-Ingredient Clinical Dose &amp; Safety Audit
              </h4>
              <div className="space-y-3">
                {scannedProduct.ingredients.map((ing, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-sage-200/90 bg-sand-50/70 p-4 space-y-2"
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
                        <span className="text-sage-500 font-medium">Label Amount: </span>
                        <strong className="text-sage-950">{ing.amountPerServing}</strong>
                      </div>
                      <div>
                        <span className="text-sage-500 font-medium">Clinical Study Dose: </span>
                        <strong className="text-emerald-800">{ing.clinicalBenchmarkDose}</strong>
                      </div>
                    </div>

                    <p className="text-xs text-sage-800 leading-relaxed">
                      <strong className="text-sage-950">Science: </strong>
                      {ing.scienceSummary}
                    </p>
                    <p className="text-xs text-amber-900 leading-relaxed flex items-start gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                      <span>
                        <strong>Safety:</strong> {ing.safetyNote}
                      </span>
                    </p>

                    {ing.linkedSupplementId && (
                      <button
                        onClick={() => onInspectMonograph(ing.linkedSupplementId!)}
                        className="text-xs font-bold text-emerald-700 hover:underline inline-flex items-center gap-1 pt-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Open Full Clinical Study Monograph
                        &rarr;
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Drug Interaction Warnings */}
            <div className="rounded-2xl bg-amber-50/70 border border-amber-200 p-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-amber-900 flex items-center gap-1.5 mb-2">
                <AlertTriangle className="w-4 h-4 text-amber-600" /> Medication &amp; Contraindication
                Screening
              </h4>
              <ul className="space-y-1 text-xs text-sage-900">
                {scannedProduct.drugInteractionWarnings.map((w, i) => (
                  <li key={i}>• {w}</li>
                ))}
              </ul>
            </div>

            {/* Premium Pro Advanced Pharmacology & Cost-Per-Gram Audit */}
            <div className="rounded-2xl border border-sage-800 bg-sage-950 text-white p-5">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
                  <Crown className="w-4 h-4 text-amber-400" /> SuppleMate Pro • Lab Purity &amp;
                  Cost-Per-Effective-Gram Audit
                </span>
                {isPro && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                    PRO UNLOCKED
                  </span>
                )}
              </div>

              {isPro ? (
                <p className="text-xs sm:text-sm text-sage-100 leading-relaxed">
                  {scannedProduct.advancedProInsight}
                </p>
              ) : (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                  <p className="text-xs text-sage-300">
                    Unlock deep cost-per-active-gram comparisons, TOTOX/heavy-metal CoA audits, and
                    cheaper USP-verified swaps with a one-time SuppleMate Pro pass.
                  </p>
                  <button
                    onClick={onOpenProModal}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-sage-950 font-bold text-xs px-4 py-2.5 shrink-0 transition"
                  >
                    <Lock className="w-3.5 h-3.5" /> Unlock Pro ($29 One-Time)
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
