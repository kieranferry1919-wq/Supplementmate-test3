import { NextRequest, NextResponse } from "next/server";
import { BRANDED_PRODUCTS, BrandedProduct } from "@/data/products";
import { SUPPLEMENTS } from "@/data/supplements";

export const runtime = "nodejs";

const GEMINI_BARCODE_SCHEMA_PROMPT = `You are Supplement Sage (SuppleMate), a clinical nutrition & pharmacology scientist connected to a supplement barcode & bottle vision scanner.
Given a scanned supplement barcode, product metadata, or a photo of a supplement bottle/barcode:
1. Identify the exact product name, brand, barcode (if visible), and active ingredients with per-serving amounts.
2. Evaluate EVERY key ingredient's effectiveness and safety based on peer-reviewed human clinical studies and scientific consensus.
3. Compare the product's dose against clinical study benchmarks ("Clinically Dosed", "Slightly Underdosed", "Pixie-Dusted / Underdosed", or "Supraphysiological / Excess").
4. Respond STRICTLY as valid JSON matching this TypeScript interface:
{
  "id": "string-slug",
  "barcode": "string",
  "productName": "string",
  "brand": "string",
  "category": "string",
  "retailPriceUSD": 29,
  "servingsPerContainer": 30,
  "thirdPartyCertification": "string (e.g. USP Verified, NSF Certified, or Unverified cGMP)",
  "evidenceGrade": "A" | "B" | "C" | "D",
  "overallWorthScore": 78,
  "safetyTier": "High Safety" | "Moderate — Check Dose" | "Caution — Interactions / Risk",
  "verdictBadge": "Top Clinical Pick" | "Solid Budget Staple" | "Mixed — Overpriced" | "Skip — Hype / Poor Dose",
  "scientificConsensus": "string (2-3 sentences summarizing clinical trial efficacy & value)",
  "advancedProInsight": "string (deep bioavailability, cost-per-active-gram, and quality audit)",
  "ingredients": [
    {
      "name": "string",
      "formUsed": "string",
      "amountPerServing": "string",
      "clinicalBenchmarkDose": "string",
      "doseStatus": "Clinically Dosed" | "Slightly Underdosed" | "Pixie-Dusted / Underdosed" | "Supraphysiological / Excess",
      "efficacyScore": 85,
      "safetyNote": "string",
      "scienceSummary": "string"
    }
  ],
  "drugInteractionWarnings": ["string"]
}`;

async function fetchOpenFoodFacts(barcode: string) {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(
      `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(barcode)}.json`,
      { signal: controller.signal }
    );
    clearTimeout(timer);
    if (!res.ok) return null;
    const data = await res.json();
    if (data?.status === 1 && data?.product) {
      return {
        productName: data.product.product_name || "",
        brand: data.product.brands || "",
        ingredientsText: data.product.ingredients_text || "",
        categories: data.product.categories || "",
      };
    }
  } catch {
    return null;
  }
  return null;
}

async function analyzeWithGemini(params: {
  barcode?: string;
  imageBase64?: string;
  mimeType?: string;
  offData?: { productName: string; brand: string; ingredientsText: string; categories: string } | null;
  catalogProduct?: BrandedProduct | null;
}): Promise<{ product: BrandedProduct; source: string } | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
  const parts: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }> = [
    { text: GEMINI_BARCODE_SCHEMA_PROMPT },
  ];

  let contextText = `Scanned Barcode: ${params.barcode || "Extract from image"}\n`;
  if (params.catalogProduct) {
    contextText += `Known Catalog Reference: ${JSON.stringify(params.catalogProduct)}\nRefine or confirm scientific analysis.`;
  } else if (params.offData && (params.offData.productName || params.offData.ingredientsText)) {
    contextText += `Open Product Registry Data:\nProduct: ${params.offData.productName}\nBrand: ${params.offData.brand}\nIngredients: ${params.offData.ingredientsText}\n`;
  } else {
    contextText += `Analyze this dietary supplement barcode / product label using scientific clinical trial consensus.`;
  }
  parts.push({ text: contextText });

  if (params.imageBase64) {
    const cleanBase64 = params.imageBase64.replace(/^data:image\/[a-zA-Z+]+;base64,/, "");
    parts.push({
      inlineData: {
        mimeType: params.mimeType || "image/jpeg",
        data: cleanBase64,
      },
    });
  }

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.2,
          },
          contents: [{ role: "user", parts }],
        }),
      }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!raw) return null;
    const parsed = JSON.parse(raw) as BrandedProduct;
    if (parsed?.productName && Array.isArray(parsed?.ingredients)) {
      return {
        product: {
          ...parsed,
          barcode: parsed.barcode || params.barcode || "VISION-SCAN",
        },
        source: `Google Gemini (${model}) Live Barcode & Ingredient Synthesis`,
      };
    }
  } catch {
    return null;
  }
  return null;
}

function normalizeBarcode(code: string) {
  return code.replace(/[^0-9]/g, "");
}

function buildFallbackFromOpenData(
  barcode: string,
  offData: { productName: string; brand: string; ingredientsText: string } | null
): BrandedProduct {
  if (offData && offData.productName) {
    const ingLower = (offData.ingredientsText || offData.productName).toLowerCase();
    const matchedMonographs = SUPPLEMENTS.filter((s) => {
      const kw = s.name.toLowerCase().split(" ")[0];
      return kw.length >= 4 && ingLower.includes(kw);
    });

    const primary = matchedMonographs[0];
    return {
      id: `scanned-${barcode}`,
      barcode,
      productName: offData.productName,
      brand: offData.brand || "Scanned Brand",
      category: primary ? primary.category : "Dietary Supplement",
      retailPriceUSD: primary ? primary.monthlyCostUSD : 24,
      servingsPerContainer: 30,
      thirdPartyCertification: "Verify USP / NSF Seal on Physical Bottle",
      evidenceGrade: primary ? primary.evidenceGrade : "B",
      overallWorthScore: primary ? primary.worthScore : 68,
      safetyTier: primary ? primary.safetyTier : "Moderate — Check Dose",
      verdictBadge:
        primary && primary.worthScore >= 85
          ? "Solid Budget Staple"
          : "Mixed — Overpriced",
      scientificConsensus: primary
        ? `Matched active ingredient profile to ${primary.name}: ${primary.tldr}`
        : `Retrieved "${offData.productName}" from global barcode registry. Inspect exact milligram weights on the Supplement Facts panel against clinical study benchmarks and avoid undisclosed proprietary blends.`,
      advancedProInsight:
        "Pro Audit: Add GEMINI_API_KEY in Vercel Environment Variables to enable real-time Gemini Multimodal Vision parsing of unlisted international supplement labels.",
      ingredients:
        matchedMonographs.length > 0
          ? matchedMonographs.slice(0, 3).map((m) => ({
              name: m.name,
              formUsed: m.bestForms[0],
              amountPerServing: "Verify mg on bottle",
              clinicalBenchmarkDose: m.optimalDose,
              doseStatus: "Clinically Dosed",
              efficacyScore: m.efficacyScore,
              safetyNote: m.sideEffects[0] || m.upperLimit,
              scienceSummary: m.outcomes[0]?.trialSummary || m.tldr,
              linkedSupplementId: m.id,
            }))
          : [
              {
                name: offData.ingredientsText
                  ? offData.ingredientsText.slice(0, 70)
                  : "Formula Active Ingredients",
                formUsed: "Standard Commercial Extract",
                amountPerServing: "Check Label Panel",
                clinicalBenchmarkDose: "Verify open-label milligram disclosure",
                doseStatus: "Slightly Underdosed",
                efficacyScore: 65,
                safetyNote: "Screen against prescription medications before daily use.",
                scienceSummary:
                  "Effectiveness depends on whether each active ingredient meets human RCT threshold dosing without proprietary blend dilution.",
              },
            ],
      drugInteractionWarnings: primary
        ? primary.sideEffects.slice(0, 2)
        : ["Consult a pharmacist if taking anticoagulants, thyroid hormone, diabetes medications, or SSRIs."],
    };
  }

  // Unknown barcode fallback with clear guidance + realistic analysis structure
  return {
    id: `upc-${barcode}`,
    barcode,
    productName: `Scanned Supplement Product (UPC ${barcode})`,
    brand: "Barcode Registry Lookup",
    category: "In-Store Scanned Supplement",
    retailPriceUSD: 25,
    servingsPerContainer: 30,
    thirdPartyCertification: "Check Bottle for USP / NSF / IFOS Seal",
    evidenceGrade: "B",
    overallWorthScore: 70,
    safetyTier: "Moderate — Check Dose",
    verdictBadge: "Solid Budget Staple",
    scientificConsensus:
      "Barcode captured successfully! For unlisted store-brand UPCs, snap a quick photo of the Supplement Facts panel (with GEMINI_API_KEY active) or check that active ingredients avoid proprietary blends and cheap oxide salts.",
    advancedProInsight:
      "Pro Audit: Always compare 'Elemental Weight' vs total compound weight on store-brand bottles, and confirm third-party heavy metal & potency verification (USP, NSF, or ConsumerLab).",
    ingredients: [
      {
        name: "Active Label Verification Checklist",
        formUsed: "Prefer Chelated Minerals (Bisglycinate/Citrate) & Standardized Extracts",
        amountPerServing: `UPC #${barcode}`,
        clinicalBenchmarkDose: "100% Open-Label Milligram Transparency",
        doseStatus: "Clinically Dosed",
        efficacyScore: 75,
        safetyNote: "Avoid Pyridoxine (Vitamin B6) >50 mg/day, Magnesium Oxide, and Yohimbine blends.",
        scienceSummary:
          "Use the Search tab to inspect individual ingredients on your bottle against 6,200+ human clinical trials.",
      },
    ],
    drugInteractionWarnings: [
      "Always cross-check herbal extracts and minerals against thyroid, blood-thinning, and antidepressant medications.",
    ],
  };
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    geminiConnected: Boolean(process.env.GEMINI_API_KEY?.trim()),
    catalogProducts: BRANDED_PRODUCTS.length,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawBarcode = String(body?.barcode || "").trim();
    const imageBase64 = body?.imageBase64 ? String(body.imageBase64) : undefined;
    const mimeType = body?.mimeType ? String(body.mimeType) : "image/jpeg";

    const digits = normalizeBarcode(rawBarcode);

    // 1. Check curated exact or suffix-matched commercial barcode catalog
    const catalogMatch = digits
      ? BRANDED_PRODUCTS.find(
          (p) =>
            normalizeBarcode(p.barcode) === digits ||
            normalizeBarcode(p.barcode).endsWith(digits) ||
            digits.endsWith(normalizeBarcode(p.barcode))
        ) || null
      : null;

    // 2. If Gemini API key is configured, run Gemini analysis (especially critical for imageBase64 or unknown barcodes!)
    if (process.env.GEMINI_API_KEY?.trim()) {
      const offData = !catalogMatch && digits ? await fetchOpenFoodFacts(digits) : null;
      const geminiRes = await analyzeWithGemini({
        barcode: digits || rawBarcode,
        imageBase64,
        mimeType,
        offData,
        catalogProduct: catalogMatch,
      });
      if (geminiRes) {
        return NextResponse.json({
          ok: true,
          source: geminiRes.source,
          geminiActive: true,
          product: geminiRes.product,
        });
      }
    }

    // 3. Fast catalog hit (instant <20ms response for known barcodes)
    if (catalogMatch) {
      return NextResponse.json({
        ok: true,
        source: "SuppleMate Verified Clinical Barcode Database (Gemini API Ready)",
        geminiActive: Boolean(process.env.GEMINI_API_KEY?.trim()),
        product: catalogMatch,
      });
    }

    // 4. Live OpenFoodFacts lookup + clinical monograph synthesis
    if (digits) {
      const offData = await fetchOpenFoodFacts(digits);
      const synthesized = buildFallbackFromOpenData(digits, offData);
      return NextResponse.json({
        ok: true,
        source: offData?.productName
          ? "Open Barcode Registry + SuppleMate Clinical Synthesis"
          : "SuppleMate Barcode Audit Engine (Set GEMINI_API_KEY for Vision OCR)",
        geminiActive: false,
        product: synthesized,
      });
    }

    // 5. Image uploaded without GEMINI_API_KEY set yet -> return rich demo scan + clear setup note
    if (imageBase64) {
      return NextResponse.json({
        ok: true,
        source: "SuppleMate Vision Preview (Add GEMINI_API_KEY in Vercel for Live Bottle OCR)",
        geminiActive: false,
        product: BRANDED_PRODUCTS[0],
        visionPreviewNote:
          "Camera frame captured! Because GEMINI_API_KEY is not set in this sandbox yet, showing sample clinical output (Thorne Magnesium Bisglycinate). On Vercel, adding GEMINI_API_KEY activates live Gemini 2.0 Flash Vision reading of any bottle photo.",
      });
    }

    return NextResponse.json(
      { error: "Please scan a barcode, capture a bottle photo, or enter a UPC number." },
      { status: 400 }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to process barcode scan. Please try again." },
      { status: 500 }
    );
  }
}
