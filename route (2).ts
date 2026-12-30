import { NextRequest, NextResponse } from "next/server";
import { SUPPLEMENTS, MEDICATION_OPTIONS } from "@/data/supplements";

export const runtime = "nodejs";

export interface ConsultantProfile {
  goals: string[];
  ageGroup: string;
  medications: string[];
  dietaryRestrictions: string;
  lifestyle: string;
}

export interface ConsultantRecommendationCard {
  supplementId: string;
  name: string;
  evidenceGrade: "A" | "B" | "C" | "D";
  tailoredWhyForYou: string;
  scientificResearchBacking: string;
  safetyAndInteractions: string;
  recommendedClinicalDosage: string;
  evidenceQualityAssessment: string;
  scienceBehindClaims: string;
  monthlyCostUSD: number;
}

export interface ConsultantTurnResponse {
  replyText: string;
  updatedProfile: ConsultantProfile;
  nextSuggestedReplies: string[];
  profileComplete: boolean;
  recommendations: ConsultantRecommendationCard[];
  engineLabel: string;
}

function parseProfileFromMessages(
  current: ConsultantProfile,
  latestUserText: string
): ConsultantProfile {
  const txt = latestUserText.toLowerCase();
  const updated: ConsultantProfile = {
    goals: [...current.goals],
    ageGroup: current.ageGroup,
    medications: [...current.medications],
    dietaryRestrictions: current.dietaryRestrictions,
    lifestyle: current.lifestyle,
  };

  // Detect goals
  const goalMap: Array<[string, string[]]> = [
    ["Energy & Fatigue", ["energy", "tired", "fatigue", "exhaust", "burnout", "afternoon crash"]],
    ["Deep Sleep", ["sleep", "insomnia", "wake up", "melatonin", "restless"]],
    ["Muscle & Strength", ["muscle", "strength", "gym", "lift", "workout", "athletic", "recovery", "hypertrophy"]],
    ["Stress & Cortisol", ["stress", "anxiet", "calm", "cortisol", "overwhelm"]],
    ["Focus & Brain", ["focus", "brain", "memory", "concentrat", "cognition", "study"]],
    ["Heart, Lipids & Glucose", ["cholesterol", "ldl", "blood sugar", "glucose", "heart", "triglyceride", "metabolic", "pcos"]],
    ["Joints, Skin & Hair", ["joint", "knee", "tendon", "skin", "hair", "collagen", "arthritis"]],
    ["Gut & Digestion", ["gut", "bloat", "ibs", "constipat", "digestion", "microbiome"]],
  ];

  for (const [label, keywords] of goalMap) {
    if (keywords.some((k) => txt.includes(k)) && !updated.goals.includes(label)) {
      updated.goals.push(label);
    }
  }

  // Detect age
  const ageNumMatch = txt.match(/\b(1[89]|[2-8][0-9]|90)\b/);
  if (ageNumMatch) {
    const age = parseInt(ageNumMatch[1], 10);
    updated.ageGroup =
      age < 35 ? `${age} (18–34)` : age <= 50 ? `${age} (35–50)` : age <= 64 ? `${age} (51–64)` : `${age} (65+)`;
  } else if (txt.includes("18–34") || txt.includes("20s") || txt.includes("30s")) {
    updated.ageGroup = "18–34";
  } else if (txt.includes("35–50") || txt.includes("40s")) {
    updated.ageGroup = "35–50";
  } else if (txt.includes("51–64") || txt.includes("50s")) {
    updated.ageGroup = "51–64";
  } else if (txt.includes("65+") || txt.includes("senior") || txt.includes("older")) {
    updated.ageGroup = "65+";
  }

  // Detect medications
  if (txt.includes("no med") || txt.includes("none") || txt.includes("nothing prescribed")) {
    if (updated.medications.length === 0) updated.medications = ["none"];
  }
  const medKeywords: Array<[string, string[]]> = [
    ["ssri", ["ssri", "snri", "antidepressant", "zoloft", "lexapro", "prozac", "sertraline", "escitalopram"]],
    ["anticoagulant", ["blood thinner", "warfarin", "eliquis", "apixaban", "plavix", "aspirin", "anticoagulant"]],
    ["thyroid", ["thyroid", "levothyroxine", "synthroid", "hypothyroid"]],
    ["antidiabetic", ["metformin", "insulin", "diabetes", "ozempic", "semaglutide", "glp-1"]],
    ["antihypertensive", ["blood pressure", "lisinopril", "amlodipine", "losartan", "hypertension"]],
    ["statin", ["statin", "atorvastatin", "lipitor", "crestor", "simvastatin"]],
    ["pregnancy", ["pregnant", "pregnancy", "breastfeeding", "nursing", "trying to conceive"]],
  ];
  for (const [id, kws] of medKeywords) {
    if (kws.some((k) => txt.includes(k))) {
      updated.medications = updated.medications.filter((m) => m !== "none");
      if (!updated.medications.includes(id)) updated.medications.push(id);
    }
  }

  // Detect diet
  if (txt.includes("vegan")) updated.dietaryRestrictions = "Vegan (100% Plant-Based)";
  else if (txt.includes("vegetarian")) updated.dietaryRestrictions = "Vegetarian";
  else if (txt.includes("no fish") || txt.includes("low fish") || txt.includes("rarely eat fish"))
    updated.dietaryRestrictions = "Omnivore (Low/No Fatty Fish)";
  else if (txt.includes("omnivore") || txt.includes("no dietary") || txt.includes("eat everything"))
    updated.dietaryRestrictions = "Omnivore (Balanced)";
  else if (txt.includes("dairy-free") || txt.includes("lactose"))
    updated.dietaryRestrictions = "Dairy-Free";

  // Detect lifestyle
  if (txt.includes("indoor") || txt.includes("desk") || txt.includes("office") || txt.includes("remote"))
    updated.lifestyle = "Indoor / Desk Work";
  else if (txt.includes("active") || txt.includes("lift") || txt.includes("athlete") || txt.includes("train"))
    updated.lifestyle = "Active / Regular Training";
  else if (txt.includes("shift") || txt.includes("night") || txt.includes("high stress") || txt.includes("busy"))
    updated.lifestyle = "High Stress / Irregular Hours";

  return updated;
}

function buildCardFromMonograph(
  id: string,
  tailoredWhy: string,
  profile: ConsultantProfile
): ConsultantRecommendationCard | null {
  const s = SUPPLEMENTS.find((x) => x.id === id);
  if (!s) return null;

  const activeMedLabels = profile.medications
    .filter((m) => m !== "none")
    .map((m) => MEDICATION_OPTIONS.find((opt) => opt.id === m)?.label || m);

  const medConflict = profile.medications.some((m) => s.medicationFlags.includes(m));

  const evidenceQualityMap: Record<string, string> = {
    A: `High-Certainty Evidence (Grade A • ${s.humanTrialsCount}+ Human RCTs): Backed by multiple replicated, double-blind, placebo-controlled trials and systematic meta-analyses with narrow confidence intervals.`,
    B: `Moderate-to-Strong Targeted Evidence (Grade B • ${s.humanTrialsCount}+ Human RCTs): Consistent human clinical trial efficacy in targeted subgroups, though standardization and patient selection matter.`,
    C: `Emerging / Conditional Evidence (Grade C • ${s.humanTrialsCount} Human Trials): Mechanistically plausible with promising pilot trials, but smaller sample sizes or mixed secondary endpoints.`,
    D: `Weak / Contradicted Evidence (Grade D): Fails independent placebo-controlled human trials despite heavy commercial marketing.`,
  };

  const mechanismMap: Record<string, string> = {
    "creatine-monohydrate":
      "Increases intracellular phosphocreatine pools in skeletal muscle and cerebral neurons, donating a high-energy phosphate group to regenerate ATP within milliseconds during intense physical or cognitive demand.",
    "magnesium-glycinate":
      "Serves as an obligatory cofactor for >300 enzymatic reactions, acting as a physiological NMDA-receptor gatekeeper to prevent neuronal hyper-excitability while potentiating calming GABAergic signaling.",
    "vitamin-d3":
      "Converts hepatically to 25(OH)D and renally (requiring magnesium!) to calcitriol, a steroid hormone regulating >200 genes governing calcium absorption, bone remodeling, and innate T-cell/cathelicidin immunity.",
    "omega-3-epa-dha":
      "Incorporates directly into phospholipid cell bilayers, displacing pro-inflammatory arachidonic acid, generating specialized pro-resolving mediators (resolvins), and inhibiting hepatic VLDL triglyceride synthesis.",
    "l-theanine":
      "Crosses the blood-brain barrier via the leucine-preferring amino acid transporter within 30–45 minutes, dampening glutamate excitotoxicity and increasing cortical alpha-band (8–12 Hz) relaxed alertness.",
    "psyllium-husk":
      "Forms a non-fermentable viscous arabinoxylan mucilage gel in the small intestine that entraps bile acids—forcing the liver to pull circulating LDL/ApoB cholesterol out of blood—while slowing glucose diffusion.",
    "vitamin-b12":
      "Essential methyl-donor coenzyme for methionine synthase and methylmalonyl-CoA mutase; without it, homocysteine accumulates and neuronal myelin sheaths demyelinate.",
    "ashwagandha-ksm66":
      "Standardized withanolides modulate hypothalamic-pituitary-adrenal (HPA) axis signaling and mimic GABAergic tone, measurably attenuating morning serum cortisol in chronically stressed adults.",
    "rhodiola-rosea":
      "Salidroside and rosavins modulate stress-activated protein kinases (JNK), nitric oxide, and monoamine turnover to sustain prefrontal mental stamina during burnout without beta-adrenergic jitters.",
    "berberine-hcl":
      "Activates AMP-activated protein kinase (AMPK—the cellular fuel gauge) to translocate GLUT4 glucose transporters while downregulating hepatic PCSK9 to enhance LDL receptor clearance.",
    "curcumin-phytosome":
      "Downregulates nuclear factor-kappa B (NF-kB), COX-2, and pro-inflammatory cytokines (IL-6, TNF-alpha) in synovial joint tissue; phytosome phospholipid binding solves raw curcumin's poor gut solubility.",
    "collagen-peptides":
      "Enzymatically cleaved Hydroxyproline-Proline dipeptides resist peptidase breakdown, enter circulation intact, and act as chemotactic signals stimulating dermal and tendon fibroblasts to synthesize extracellular matrix.",
    "coq10-ubiquinol":
      "Shuttles electrons between Complexes I/II and III in the inner mitochondrial membrane; replenishes ubiquinol pools depleted when statins inhibit upstream HMG-CoA reductase.",
  };

  return {
    supplementId: s.id,
    name: s.name,
    evidenceGrade: s.evidenceGrade,
    tailoredWhyForYou: tailoredWhy,
    scientificResearchBacking: `${s.outcomes
      .map((o) => `${o.condition} (${o.effectMagnitude}): ${o.trialSummary}`)
      .join(" ")} [${s.keyCitationNote}]`,
    safetyAndInteractions: `${s.safetyTier} (${s.safetyScore}/100). Upper Limit: ${s.upperLimit}. ${
      medConflict
        ? `⚠️ Tailored Medication Note (${activeMedLabels.join(", ")}): Screen timing/interactions carefully—${s.sideEffects[0]}`
        : activeMedLabels.length > 0
        ? `Compatible with your reported profile (${activeMedLabels.join(", ")}) at clinical doses. Watch out for: ${s.sideEffects[0]}`
        : `Side-effect watch: ${s.sideEffects[0]}`
    }`,
    recommendedClinicalDosage: `${s.optimalDose} • Preferred Form: ${s.bestForms[0]} (Avoid: ${s.formsToAvoid[0]}) • Timing: ${s.timingDetail}`,
    evidenceQualityAssessment: evidenceQualityMap[s.evidenceGrade],
    scienceBehindClaims: mechanismMap[s.id] || s.tldr,
    monthlyCostUSD: s.monthlyCostUSD,
  };
}

function generateRecommendationsForProfile(
  profile: ConsultantProfile
): ConsultantRecommendationCard[] {
  const cards: ConsultantRecommendationCard[] = [];
  const add = (id: string, why: string) => {
    if (cards.some((c) => c.supplementId === id)) return;
    const s = SUPPLEMENTS.find((x) => x.id === id);
    if (!s) return;
    // Exclude severe contraindications automatically!
    if (
      (id === "ashwagandha-ksm66" &&
        (profile.medications.includes("pregnancy") || profile.medications.includes("thyroid"))) ||
      (id === "rhodiola-rosea" && profile.medications.includes("ssri")) ||
      (id === "berberine-hcl" &&
        (profile.medications.includes("pregnancy") || profile.medications.includes("statin")))
    ) {
      return;
    }
    const card = buildCardFromMonograph(id, why, profile);
    if (card) cards.push(card);
  };

  // Diet-specific foundation
  if (
    profile.dietaryRestrictions.toLowerCase().includes("vegan") ||
    profile.dietaryRestrictions.toLowerCase().includes("vegetarian")
  ) {
    add(
      "vitamin-b12",
      `Because your diet is ${profile.dietaryRestrictions}, supplemental B12 is non-negotiable for cellular energy, red blood cells, and nerve myelin protection.`
    );
  }

  // Age / Lifestyle Vitamin D
  if (
    profile.lifestyle.toLowerCase().includes("indoor") ||
    profile.ageGroup.includes("51") ||
    profile.ageGroup.includes("65")
  ) {
    add(
      "vitamin-d3",
      `Tailored to your ${profile.lifestyle || "daily"} routine and ${
        profile.ageGroup || "adult"
      } profile to maintain 30–50 ng/mL 25(OH)D bone & immune sufficiency.`
    );
  }

  // Goal-driven clinical matching
  const goalsJoined = profile.goals.join(" ").toLowerCase();

  if (goalsJoined.includes("sleep") || goalsJoined.includes("stress")) {
    add(
      "magnesium-glycinate",
      "Directly targets your sleep/stress priority without causing melatonin receptor desensitization or morning brain fog."
    );
    if (
      goalsJoined.includes("stress") &&
      !profile.medications.includes("thyroid") &&
      !profile.medications.includes("pregnancy") &&
      !profile.medications.includes("ssri")
    ) {
      add(
        "ashwagandha-ksm66",
        "Selected for your stress/cortisol goal—clinically lowers perceived stress and serum cortisol in 8-week cycles."
      );
    } else {
      add(
        "l-theanine",
        "Safe, non-sedating amino acid ideal for calming evening mental chatter or smoothing daytime caffeine focus—with clean medication compatibility."
      );
    }
  }

  if (goalsJoined.includes("muscle") || goalsJoined.includes("energy") || goalsJoined.includes("focus")) {
    add(
      "creatine-monohydrate",
      `Supports your ${profile.goals.join(" & ")} goals by buffering both skeletal muscle AND brain phosphocreatine ATP turnover${
        profile.dietaryRestrictions.toLowerCase().includes("plant") ||
        profile.dietaryRestrictions.toLowerCase().includes("vegan")
          ? " (especially impactful on plant-based diets with lower baseline stores)"
          : ""
      }.`
    );
  }

  if (goalsJoined.includes("focus") || goalsJoined.includes("energy")) {
    if (!profile.medications.includes("ssri")) {
      add(
        "rhodiola-rosea",
        "Targets mental fatigue and burnout stamina rapidly in the morning without heavy stimulant crashes."
      );
    }
    add(
      "l-theanine",
      "Sharpens attention accuracy and eliminates jitteriness when paired 2:1 with morning coffee or tea."
    );
  }

  if (goalsJoined.includes("heart") || goalsJoined.includes("glucose")) {
    add(
      "psyllium-husk",
      "First-line soluble viscous fiber lowering LDL/ApoB by ~7–10% and smoothing post-meal blood glucose spikes safely."
    );
    add(
      "omega-3-epa-dha",
      "Provides direct marine/algal EPA+DHA to lower fasting triglycerides and support vascular endothelial health."
    );
  }

  if (goalsJoined.includes("joint")) {
    if (!profile.medications.includes("anticoagulant")) {
      add(
        "curcumin-phytosome",
        "Bio-enhanced Meriva® curcumin relieves joint stiffness on par with mild NSAIDs without gastric lining irritation."
      );
    }
    add(
      "collagen-peptides",
      "Supplies intact Pro-Hyp dipeptides to support tendon remodeling and dermal skin elasticity."
    );
  }

  if (profile.medications.includes("statin")) {
    add(
      "coq10-ubiquinol",
      "Specifically added because statin therapy lowers endogenous CoQ10 synthesis along the mevalonate pathway."
    );
  }

  // Ensure at least 3 high-value recommendations when complete
  if (cards.length < 3 && !profile.dietaryRestrictions.toLowerCase().includes("2+ fatty fish")) {
    add(
      "omega-3-epa-dha",
      "Covers the most common cardiometabolic & neuroprotective fatty acid gap in modern Western diets."
    );
  }
  if (cards.length < 3) {
    add(
      "magnesium-glycinate",
      "Covers widespread dietary magnesium insufficiency while supporting Vitamin D activation and sleep recovery."
    );
  }

  return cards.slice(0, 4);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const latestMessage = String(body?.message || "").trim();
    const incomingProfile: ConsultantProfile = body?.profile || {
      goals: [],
      ageGroup: "",
      medications: [],
      dietaryRestrictions: "",
      lifestyle: "",
    };

    const updatedProfile = parseProfileFromMessages(incomingProfile, latestMessage);

    // Check if user asked directly about a specific supplement by name!
    const lower = latestMessage.toLowerCase();
    const directSupp = SUPPLEMENTS.find((s) => {
      const first = s.name.toLowerCase().split(" ")[0].replace(/[^a-z0-9]/g, "");
      return first.length >= 4 && lower.includes(first);
    });

    if (directSupp) {
      const card = buildCardFromMonograph(
        directSupp.id,
        `Direct scientific breakdown requested for ${directSupp.name} (${directSupp.worthVerdict}).`,
        updatedProfile
      );
      return NextResponse.json({
        ok: true,
        result: {
          replyText: `Here is the complete clinical evidence review for **${directSupp.name}**—covering human trial backing, mechanisms behind its claims, clinical dosing, evidence quality, and safety interactions:`,
          updatedProfile,
          nextSuggestedReplies: [
            "Build my full personalized stack",
            "Check interactions with medications",
            "What supplements should I skip?",
          ],
          profileComplete: Boolean(
            updatedProfile.goals.length > 0 && updatedProfile.medications.length > 0
          ),
          recommendations: card ? [card] : [],
          engineLabel: process.env.GEMINI_API_KEY?.trim()
            ? "SuppleMate AI Health Consultant (Gemini + Clinical Database)"
            : "SuppleMate AI Health Consultant (Clinical Decision Engine)",
        } satisfies ConsultantTurnResponse,
      });
    }

    // Guided Conversational Intake Steps
    if (updatedProfile.goals.length === 0) {
      return NextResponse.json({
        ok: true,
        result: {
          replyText:
            "I'd love to build an evidence-backed supplement plan tailored specifically to you! First, what are your **top 1–2 health goals** right now? (For example: *Deep Sleep, Sustained Energy, Muscle Building, Stress Relief, Cognitive Focus, Cholesterol/Blood Sugar, or Joint Health*)",
          updatedProfile,
          nextSuggestedReplies: [
            "Deep sleep & lower stress",
            "Energy, focus & muscle recovery",
            "Heart, LDL cholesterol & blood sugar",
            "Joint comfort, skin & healthy aging",
          ],
          profileComplete: false,
          recommendations: [],
          engineLabel: "SuppleMate Guided Intake",
        } satisfies ConsultantTurnResponse,
      });
    }

    if (!updatedProfile.ageGroup) {
      return NextResponse.json({
        ok: true,
        result: {
          replyText: `Got it—focusing on **${updatedProfile.goals.join(", ")}**. Next, what is your **age (or age range)** and **typical daily lifestyle** (e.g., indoor desk work, regular strength training, shift work)? Age changes B12, Vitamin D, and CoQ10 absorption needs.`,
          updatedProfile,
          nextSuggestedReplies: [
            "28, indoor desk job & gym 3x/week",
            "42, high-stress busy schedule, mostly indoors",
            "56, active walking & prioritizing longevity",
            "67, focused on mobility & heart health",
          ],
          profileComplete: false,
          recommendations: [],
          engineLabel: "SuppleMate Guided Intake",
        } satisfies ConsultantTurnResponse,
      });
    }

    if (updatedProfile.medications.length === 0) {
      return NextResponse.json({
        ok: true,
        result: {
          replyText:
            "Important safety check before I recommend anything: are you currently taking any **prescription medications** (such as *SSRIs/antidepressants, blood thinners, thyroid hormone, metformin/diabetes meds, blood pressure meds, or statins*), or **pregnant/nursing**?",
          updatedProfile,
          nextSuggestedReplies: [
            "No medications",
            "Taking an SSRI antidepressant",
            "Taking Thyroid medication (Levothyroxine)",
            "Taking a Statin & Blood Pressure meds",
          ],
          profileComplete: false,
          recommendations: [],
          engineLabel: "SuppleMate Pharmacology Safety Screen",
        } satisfies ConsultantTurnResponse,
      });
    }

    if (!updatedProfile.dietaryRestrictions) {
      return NextResponse.json({
        ok: true,
        result: {
          replyText:
            "Last quick question! Do you have any **dietary restrictions** or patterns (e.g., *Vegan, Vegetarian, Dairy-Free, Omnivore who rarely eats fatty fish, or Omnivore eating salmon/sardines 2+ times/week*)?",
          updatedProfile,
          nextSuggestedReplies: [
            "Omnivore, rarely eat fatty fish",
            "Vegan / 100% Plant-Based",
            "Vegetarian",
            "Omnivore, eat fatty fish 2+ times/week",
          ],
          profileComplete: false,
          recommendations: [],
          engineLabel: "SuppleMate Nutritional Gap Screen",
        } satisfies ConsultantTurnResponse,
      });
    }

    // Profile is complete -> Generate full personalized recommendations!
    const recs = generateRecommendationsForProfile(updatedProfile);

    // Optional Gemini conversational intro enrichment if GEMINI_API_KEY is present
    let customIntro = `Based on your complete profile (**Goals:** ${updatedProfile.goals.join(
      ", "
    )} • **Age:** ${updatedProfile.ageGroup} • **Diet:** ${
      updatedProfile.dietaryRestrictions
    } • **Medications:** ${updatedProfile.medications.join(
      ", "
    )}), I screened our clinical database, filtered out any unsafe drug–herb interactions, and selected **${
      recs.length
    } high-evidence supplements** tailored to your physiology. Expand or inspect each card below for clinical trial backing, exact study dosages, evidence quality, and the biochemistry behind its claims:`;

    if (process.env.GEMINI_API_KEY?.trim()) {
      try {
        const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
        const gRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [
                {
                  role: "user",
                  parts: [
                    {
                      text: `Write a warm, concise 3-sentence clinical nutritionist summary explaining why [${recs
                        .map((r) => r.name)
                        .join(", ")}] fit a person with Profile: ${JSON.stringify(
                        updatedProfile
                      )} and user's latest note "${latestMessage}". Mention medication safety awareness. Plain text only.`,
                    },
                  ],
                },
              ],
            }),
          }
        );
        if (gRes.ok) {
          const gData = await gRes.json();
          const gText = gData?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
          if (gText) customIntro = gText;
        }
      } catch {
        // keep deterministic clinical intro
      }
    }

    return NextResponse.json({
      ok: true,
      result: {
        replyText: customIntro,
        updatedProfile,
        nextSuggestedReplies: [
          "Tell me about Berberine",
          "Tell me about Lion's Mane",
          "Which hyped supplements should I avoid?",
          "Reset & start a new consultation",
        ],
        profileComplete: true,
        recommendations: recs,
        engineLabel: process.env.GEMINI_API_KEY?.trim()
          ? "SuppleMate AI Consultant (Gemini 2.0 + Pharmacology Guardrails)"
          : "SuppleMate AI Consultant (Clinical Personalization Engine)",
      } satisfies ConsultantTurnResponse,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to process consultation turn right now." },
      { status: 500 }
    );
  }
}
