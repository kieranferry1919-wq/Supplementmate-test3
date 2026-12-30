import { NextRequest, NextResponse } from "next/server";
import {
  answerSupplementQueryLocal,
  analyzeLabelText,
  AIAdvisorResponse,
} from "@/lib/clinicalEngine";
import { SUPPLEMENTS } from "@/data/supplements";

export const runtime = "nodejs";

function detectConfiguredProvider(): "openai" | "gemini" | "anthropic" | "clinical-engine" {
  if (process.env.OPENAI_API_KEY?.trim()) return "openai";
  if (process.env.GEMINI_API_KEY?.trim()) return "gemini";
  if (process.env.ANTHROPIC_API_KEY?.trim()) return "anthropic";
  return "clinical-engine";
}

export async function GET() {
  const provider = detectConfiguredProvider();
  return NextResponse.json({
    ok: true,
    service: "Supplement Sage – SuppleMate Clinical API",
    provider,
    monographsLoaded: SUPPLEMENTS.length,
  });
}

const SYSTEM_PROMPT = `You are Supplement Sage (SuppleMate), an evidence-based clinical nutrition & pharmacology advisor.
Your job is to give brutally honest, scientifically rigorous, consumer-friendly evaluations of dietary supplements:
1. Distinguish Grade A/B human RCT evidence from rodent/in-vitro hype and influencer marketing.
2. Explicitly call out proprietary blends, low-bioavailability salts (like Magnesium Oxide), gummy sugar traps, and dangerous megadoses (like >50mg Vitamin B6 neuropathy or >5mg Melatonin hangovers).
3. Always screen for drug-supplement interactions (SSRIs, anticoagulants, thyroid meds, diabetes meds, statins, pregnancy).
4. Respond STRICTLY as valid JSON matching this schema:
{
  "headline": "string",
  "verdictBadge": "Worth Taking" | "Context-Dependent" | "Proceed With Caution" | "Save Your Money",
  "confidenceGrade": "Grade A Evidence" | "Grade B Evidence" | "Grade C Emerging" | "Grade D Hype Alert",
  "directAnswer": "string (2-3 crisp sentences)",
  "efficacyBreakdown": ["string", "string", "string"],
  "safetyAndInteractions": ["string", "string"],
  "smartProtocol": "string (exact dose, chemical form, timing, or healthier alternative)",
  "recommendedIds": ["subset of valid ids: creatine-monohydrate, vitamin-d3, magnesium-glycinate, omega-3-epa-dha, psyllium-husk, l-theanine, ashwagandha-ksm66, berberine-hcl, melatonin-microdose, curcumin-phytosome, coq10-ubiquinol, vitamin-b12, rhodiola-rosea, collagen-peptides, iron-bisglycinate, zinc-picolinate, lions-mane"]
}`;

async function callLLMIfConfigured(
  query: string,
  medications: string[]
): Promise<AIAdvisorResponse | null> {
  const provider = detectConfiguredProvider();
  if (provider === "clinical-engine") return null;

  const userPrompt = `User Question: "${query}"\nUser Active Medications/Conditions: ${
    medications.length > 0 ? medications.join(", ") : "None reported"
  }`;

  try {
    if (provider === "openai") {
      const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model,
          response_format: { type: "json_object" },
          temperature: 0.2,
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: userPrompt },
          ],
        }),
      });
      if (!res.ok) return null;
      const data = await res.json();
      const parsed = JSON.parse(data.choices?.[0]?.message?.content || "{}");
      if (parsed.headline && parsed.directAnswer) {
        return {
          ...parsed,
          engineSource: `SuppleMate Live AI (${model}) + Clinical Monograph Guardrails`,
        };
      }
    }

    if (provider === "gemini") {
      const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            generationConfig: {
              responseMimeType: "application/json",
              temperature: 0.2,
            },
            contents: [
              {
                role: "user",
                parts: [{ text: `${SYSTEM_PROMPT}\n\n${userPrompt}` }],
              },
            ],
          }),
        }
      );
      if (!res.ok) return null;
      const data = await res.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
      const parsed = JSON.parse(text);
      if (parsed.headline && parsed.directAnswer) {
        return {
          ...parsed,
          engineSource: `SuppleMate Live AI (${model}) + Clinical Monograph Guardrails`,
        };
      }
    }

    if (provider === "anthropic") {
      const model = process.env.ANTHROPIC_MODEL || "claude-3-5-haiku-latest";
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": process.env.ANTHROPIC_API_KEY || "",
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model,
          max_tokens: 900,
          system: SYSTEM_PROMPT,
          messages: [{ role: "user", content: userPrompt }],
        }),
      });
      if (!res.ok) return null;
      const data = await res.json();
      const rawText = data.content?.[0]?.text || "{}";
      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      const parsed = JSON.parse(jsonMatch ? jsonMatch[0] : rawText);
      if (parsed.headline && parsed.directAnswer) {
        return {
          ...parsed,
          engineSource: `SuppleMate Live AI (${model}) + Clinical Monograph Guardrails`,
        };
      }
    }
  } catch {
    // Graceful fallback to built-in deterministic clinical engine
    return null;
  }
  return null;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const mode = body?.mode || "ask";

    if (mode === "label") {
      const labelText = String(body?.labelText || "").trim();
      if (!labelText) {
        return NextResponse.json(
          { error: "Please paste a supplement label or select a preset." },
          { status: 400 }
        );
      }
      const analysis = analyzeLabelText(labelText);
      return NextResponse.json({ ok: true, mode: "label", result: analysis });
    }

    const query = String(body?.query || "").trim();
    const medications: string[] = Array.isArray(body?.medications) ? body.medications : [];

    if (!query) {
      return NextResponse.json(
        { error: "Please enter a supplement question or claim to evaluate." },
        { status: 400 }
      );
    }

    const llmResponse = await callLLMIfConfigured(query, medications);
    const result = llmResponse ?? answerSupplementQueryLocal(query, medications);

    return NextResponse.json({ ok: true, mode: "ask", result });
  } catch {
    return NextResponse.json(
      { error: "Unable to analyze request right now. Please try again." },
      { status: 500 }
    );
  }
}
