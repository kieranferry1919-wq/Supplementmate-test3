import { SUPPLEMENTS, Supplement, MEDICATION_OPTIONS } from "@/data/supplements";

export interface StackInteraction {
  severity: "Major" | "Moderate" | "Timing";
  title: string;
  involved: string[];
  mechanism: string;
  action: string;
}

export interface StackSynergy {
  title: string;
  involved: string[];
  benefit: string;
}

export interface StackEvaluation {
  selectedSupplements: Supplement[];
  overallSafetyStatus: "Safe & Clean" | "Review Timing / Dose" | "Action Required — High Risk";
  averageWorthScore: number;
  totalMonthlyCost: number;
  wastedMonthlySpend: number;
  interactions: StackInteraction[];
  synergies: StackSynergy[];
  schedule: {
    morning: { name: string; dose: string; note: string }[];
    withMeals: { name: string; dose: string; note: string }[];
    evening: { name: string; dose: string; note: string }[];
  };
}

const SPECIFIC_DRUG_RULES: Record<
  string,
  Record<
    string,
    { severity: "Major" | "Moderate" | "Timing"; mechanism: string; action: string }
  >
> = {
  "ashwagandha-ksm66": {
    ssri: {
      severity: "Moderate",
      mechanism: "Additive serotonergic / GABAergic modulation may heighten sedation, emotional blunting, or rare serotonin-related symptoms alongside SSRIs/SNRIs.",
      action: "Consult your prescribing clinician before combining; stop immediately if apathy, restlessness, or unusual sweating occurs.",
    },
    thyroid: {
      severity: "Major",
      mechanism: "Ashwagandha stimulates thyroid hormone synthesis (T3 & T4), risking iatrogenic hyperthyroidism or destabilizing Levothyroxine dosing.",
      action: "Avoid unless your endocrinologist actively monitors TSH and Free T4 after 4–6 weeks.",
    },
    pregnancy: {
      severity: "Major",
      mechanism: "Classified as a potential abortifacient / uterine stimulant in traditional pharmacopeias and European regulatory advisories.",
      action: "Strictly avoid during pregnancy and while trying to conceive.",
    },
    antidiabetic: {
      severity: "Moderate",
      mechanism: "Modestly lowers blood glucose, adding to prescription glucose-lowering agents.",
      action: "Monitor fasting glucose for hypoglycemia.",
    },
  },
  "berberine-hcl": {
    antidiabetic: {
      severity: "Major",
      mechanism: "Activates AMPK and enhances insulin sensitivity; combining blindly with Metformin, Sulfonylureas, or Insulin can trigger symptomatic hypoglycemia and amplified GI distress.",
      action: "Only co-administer under physician supervision with blood glucose tracking and potential medication dose adjustment.",
    },
    statin: {
      severity: "Major",
      mechanism: "Berberine inhibits hepatic CYP3A4, CYP2D6, and P-glycoprotein, significantly elevating plasma concentrations of statins (simvastatin/lovastatin) and cyclosporine.",
      action: "High risk of myopathy or drug toxicity—consult pharmacist before combining with CYP3A4-metabolized drugs.",
    },
    anticoagulant: {
      severity: "Major",
      mechanism: "CYP2C9 inhibition plus mild antiplatelet activity can alter Warfarin INR and increase bleeding risk.",
      action: "Avoid with Warfarin or direct oral anticoagulants unless cleared by your anticoagulation clinic.",
    },
    pregnancy: {
      severity: "Major",
      mechanism: "Crosses placenta and breast milk, displacing bilirubin from albumin—risk of neonatal jaundice and brain-damaging kernicterus.",
      action: "Contraindicated in pregnancy and breastfeeding.",
    },
    antihypertensive: {
      severity: "Moderate",
      mechanism: "Additive vasodilation and blood-pressure lowering.",
      action: "Check home blood pressure readings during week 1–2.",
    },
  },
  "omega-3-epa-dha": {
    anticoagulant: {
      severity: "Moderate",
      mechanism: "EPA/DHA reduce thromboxane A2 platelet aggregation; doses >2–3 g/day alongside Warfarin, Eliquis, or Clopidogrel may prolong bleeding time.",
      action: "Keep combined EPA+DHA <=1–2 g/day and notify your cardiologist/prescriber.",
    },
    antihypertensive: {
      severity: "Moderate",
      mechanism: "Mild hypotensive synergy (~2–3 mmHg drop).",
      action: "Generally beneficial, just monitor for lightheadedness.",
    },
  },
  "curcumin-phytosome": {
    anticoagulant: {
      severity: "Major",
      mechanism: "Curcuminoids inhibit platelet aggregation and prostacyclin signaling, raising bruising and GI bleeding risk with anticoagulants/antiplatelets.",
      action: "Avoid high-dose curcumin extracts if taking prescription blood thinners.",
    },
    statin: {
      severity: "Moderate",
      mechanism: "Black-pepper (Piperine) enhanced curcumin inhibits CYP3A4 and P-gp drug efflux pumps, raising statin exposure.",
      action: "Choose piperine-free Phytosome forms and verify with your pharmacist.",
    },
    pregnancy: {
      severity: "Moderate",
      mechanism: "Culinary turmeric is safe, concentrated medicinal curcumin extracts lack pregnancy safety trials and may stimulate uterine smooth muscle.",
      action: "Stick to culinary amounts during pregnancy.",
    },
  },
  "magnesium-glycinate": {
    thyroid: {
      severity: "Timing",
      mechanism: "Divalent magnesium cations chelate Levothyroxine in the gut, cutting thyroid hormone absorption by up to 40%.",
      action: "Separate Magnesium (evening) and Levothyroxine (early morning) by at least 4 hours.",
    },
    antihypertensive: {
      severity: "Moderate",
      mechanism: "Acts as a mild physiological calcium-channel blocker, slightly enhancing blood pressure medications.",
      action: "Safe for most patients; monitor BP occasionally.",
    },
  },
  "iron-bisglycinate": {
    thyroid: {
      severity: "Timing",
      mechanism: "Iron forms insoluble complexes with Levothyroxine in the GI tract, causing hypothyroidism relapse.",
      action: "Space Iron at least 4 hours apart from morning thyroid medication.",
    },
  },
  "psyllium-husk": {
    thyroid: {
      severity: "Timing",
      mechanism: "Viscous soluble fiber gel traps oral medications and slows intestinal transit absorption.",
      action: "Take Psyllium at lunch/dinner—at least 2 to 4 hours away from morning Levothyroxine.",
    },
    antidiabetic: {
      severity: "Timing",
      mechanism: "Blunts post-meal glucose spikes and may slightly slow oral Metformin absorption if swallowed at the exact same minute.",
      action: "Space oral diabetes tablets by 1–2 hours and monitor improved blood sugar.",
    },
  },
  "rhodiola-rosea": {
    ssri: {
      severity: "Major",
      mechanism: "Rhodiola exhibits mild monoamine oxidase (MAO-A/B) inhibition; combining with SSRIs/SNRIs carries serotonergic overstimulation, anxiety, or tachycardia risk.",
      action: "Avoid combining Rhodiola with prescription antidepressants.",
    },
    pregnancy: {
      severity: "Moderate",
      mechanism: "Insufficient human reproductive toxicology data.",
      action: "Avoid during pregnancy and lactation.",
    },
  },
  "detox-cleanse-teas": {
    pregnancy: {
      severity: "Major",
      mechanism: "Senna anthraquinones stimulate pelvic/bowel contractions and cause fluid/electrolyte loss.",
      action: "Do not use detox/senna teas in pregnancy.",
    },
    antihypertensive: {
      severity: "Major",
      mechanism: "Stimulant laxative diarrhea depletes serum potassium, worsening diuretic-induced hypokalemia and arrhythmia risk.",
      action: "Discontinue senna cleanse teas immediately.",
    },
  },
  "proprietary-fat-burners": {
    ssri: {
      severity: "Major",
      mechanism: "Yohimbine & synephrine surge norepinephrine/serotonin signaling, risking severe anxiety, hypertension, and tachycardia alongside antidepressants.",
      action: "Strictly avoid thermogenic stimulant blends.",
    },
    antihypertensive: {
      severity: "Major",
      mechanism: "Sympathomimetic stimulants directly antagonize blood pressure control and spike heart rate.",
      action: "Strictly avoid.",
    },
    pregnancy: {
      severity: "Major",
      mechanism: "High caffeine + vasoconstrictive botanicals impair uteroplacental blood flow.",
      action: "Strictly contraindicated.",
    },
  },
};

export function evaluateStack(
  supplementIds: string[],
  medicationIds: string[]
): StackEvaluation {
  const selected = SUPPLEMENTS.filter((s) => supplementIds.includes(s.id));
  const interactions: StackInteraction[] = [];
  const synergies: StackSynergy[] = [];

  // 1. Check Drug-Supplement Interactions
  for (const supp of selected) {
    for (const medId of medicationIds) {
      const medObj = MEDICATION_OPTIONS.find((m) => m.id === medId);
      const medLabel = medObj ? medObj.label : medId;
      const customRule = SPECIFIC_DRUG_RULES[supp.id]?.[medId];

      if (customRule) {
        interactions.push({
          severity: customRule.severity,
          title: `${supp.name} + ${medLabel}`,
          involved: [supp.name, medLabel],
          mechanism: customRule.mechanism,
          action: customRule.action,
        });
      } else if (supp.medicationFlags.includes(medId)) {
        interactions.push({
          severity: medId === "pregnancy" || medId === "anticoagulant" ? "Major" : "Moderate",
          title: `${supp.name} + ${medLabel}`,
          involved: [supp.name, medLabel],
          mechanism: `${supp.name} has documented clinical caution or metabolic overlap with ${medLabel.toLowerCase()}.`,
          action: "Verify dose and appropriateness with your physician or pharmacist before starting.",
        });
      }
    }

    // Warn if Grade D unsafe item is in stack even without meds
    if (supp.evidenceGrade === "D") {
      interactions.push({
        severity: supp.safetyScore < 40 ? "Major" : "Moderate",
        title: `Low-Evidence / Hype Alert: ${supp.name}`,
        involved: [supp.name],
        mechanism: `${supp.name} carries a Grade D clinical rating (Worth Score ${supp.worthScore}/100). ${supp.tldr}`,
        action: `Remove ${supp.name} to save $${supp.monthlyCostUSD}/month and lower unnecessary side-effect risk.`,
      });
    }
  }

  // 2. Check Supplement-to-Supplement Conflicts
  const has = (id: string) => supplementIds.includes(id);

  if (has("iron-bisglycinate") && (has("magnesium-glycinate") || has("zinc-picolinate"))) {
    const blockers = [
      has("magnesium-glycinate") ? "Magnesium" : null,
      has("zinc-picolinate") ? "Zinc" : null,
    ].filter(Boolean) as string[];
    interactions.push({
      severity: "Timing",
      title: `Mineral Transporter Competition: Iron vs ${blockers.join(" & ")}`,
      involved: ["Iron Bisglycinate", ...blockers],
      mechanism: "Divalent minerals compete for DMT1 intestinal uptake, cutting iron absorption by 30–50% when swallowed together.",
      action: "Take Iron in the morning (alternate days) and take Magnesium/Zinc with dinner or before bed.",
    });
  }

  if (has("iron-bisglycinate") && has("curcumin-phytosome")) {
    interactions.push({
      severity: "Timing",
      title: "Curcumin Chelates Dietary & Supplemental Iron",
      involved: ["Iron Bisglycinate", "Curcumin"],
      mechanism: "Curcumin polyphenols bind ferric/ferrous ions in the gut lumen, impairing ferritin recovery.",
      action: "Separate Morning Iron and Mealtime Curcumin by at least 3–4 hours.",
    });
  }

  if (has("omega-3-epa-dha") && has("curcumin-phytosome")) {
    interactions.push({
      severity: "Moderate",
      title: "Additive Mild Antiplatelet Effect",
      involved: ["Omega-3 EPA/DHA", "Curcumin Phytosome"],
      mechanism: "Great anti-inflammatory joint synergy, but both mildly reduce platelet aggregation.",
      action: "Safe for healthy adults; pause high doses 7 days prior to elective surgery and watch for easy bruising.",
    });
  }

  if (has("ashwagandha-ksm66") && has("rhodiola-rosea")) {
    interactions.push({
      severity: "Timing",
      title: "Dual Adaptogen Timing Split",
      involved: ["Rhodiola Rosea", "Ashwagandha"],
      mechanism: "Rhodiola is an energizing morning Catecholamine/AMPK adaptogen, while Ashwagandha is GABAergic and calming.",
      action: "Take Rhodiola strictly in the AM and Ashwagandha in the evening—or test one adaptogen for 4 weeks first so you know which works.",
    });
  }

  // 3. Check Clinical Synergies
  if (has("vitamin-d3") && has("magnesium-glycinate")) {
    synergies.push({
      title: "Enzymatic Vitamin D Activation Pair",
      involved: ["Vitamin D3", "Magnesium"],
      benefit: "Hepatic 25-hydroxylase and renal 1-alpha-hydroxylase require Magnesium as an obligatory cofactor to convert Vitamin D3 into active calcitriol.",
    });
  }

  if (has("l-theanine") && has("magnesium-glycinate")) {
    synergies.push({
      title: "Restorative Parasympathetic Evening Stack",
      involved: ["Magnesium Bisglycinate", "L-Theanine"],
      benefit: "Complementary GABA-receptor and alpha-wave support for sleep quality without hormone receptor desensitization.",
    });
  }

  if (has("berberine-hcl") && has("psyllium-husk")) {
    synergies.push({
      title: "Dual-Pathway Lipid & Glycemic Control",
      involved: ["Psyllium Husk", "Berberine"],
      benefit: "Psyllium traps bile acids in the gut lumen while Berberine inhibits hepatic PCSK9 and activates AMPK (space doses by 60–90 min so fiber gel doesn't trap berberine).",
    });
  }

  if (has("creatine-monohydrate") && has("vitamin-d3")) {
    synergies.push({
      title: "Neuromuscular & Bone Preservation Duo",
      involved: ["Creatine Monohydrate", "Vitamin D3"],
      benefit: "Gold-standard combination for preserving fast-twitch muscle fiber power, bone mineral stimulus, and fall prevention across lifespan.",
    });
  }

  // 4. Build Optimized Daily Schedule
  const schedule: StackEvaluation["schedule"] = {
    morning: [],
    withMeals: [],
    evening: [],
  };

  for (const supp of selected) {
    if (supp.evidenceGrade === "D") continue; // Don't schedule unsafe/skip items
    const item = {
      name: supp.name,
      dose: supp.optimalDose,
      note: supp.timingDetail,
    };
    if (supp.timingTip === "Morning" || supp.timingTip === "Pre-Workout / Anytime") {
      schedule.morning.push(item);
    } else if (supp.timingTip === "With Meals") {
      schedule.withMeals.push(item);
    } else {
      schedule.evening.push(item);
    }
  }

  const totalMonthlyCost = selected.reduce((sum, s) => sum + s.monthlyCostUSD, 0);
  const wastedMonthlySpend = selected
    .filter((s) => s.evidenceGrade === "D" || s.worthScore < 55)
    .reduce((sum, s) => sum + s.monthlyCostUSD, 0);

  const averageWorthScore =
    selected.length > 0
      ? Math.round(selected.reduce((sum, s) => sum + s.worthScore, 0) / selected.length)
      : 0;

  const hasMajor = interactions.some((i) => i.severity === "Major");
  const hasModerateOrTiming = interactions.length > 0;

  // Sort Major first
  interactions.sort((a, b) => {
    const rank = { Major: 0, Moderate: 1, Timing: 2 };
    return rank[a.severity] - rank[b.severity];
  });

  return {
    selectedSupplements: selected,
    overallSafetyStatus: hasMajor
      ? "Action Required — High Risk"
      : hasModerateOrTiming
      ? "Review Timing / Dose"
      : "Safe & Clean",
    averageWorthScore,
    totalMonthlyCost,
    wastedMonthlySpend,
    interactions,
    synergies,
    schedule,
  };
}

export interface LabelFlag {
  type: "danger" | "warning" | "positive";
  title: string;
  detail: string;
}

export interface LabelAnalysisResult {
  honestyScore: number; // 0-100
  verdict: "Worth Buying — Clean Clinical Formula" | "Mixed — Suboptimal Forms or Dosing" | "Skip — Underdosed / Safety Red Flags";
  summary: string;
  flags: LabelFlag[];
  betterAlternativeTip: string;
}

export function analyzeLabelText(rawText: string): LabelAnalysisResult {
  const text = rawText.toLowerCase();
  const flags: LabelFlag[] = [];
  let score = 82;

  // 1. Proprietary Blend Detection
  if (text.includes("proprietary blend") || text.includes("matrix") || text.includes("complex:")) {
    score -= 28;
    const mgMatch = rawText.match(/(?:blend|matrix)[^0-9]*([0-9,]+)\s*mg/i);
    const blendMg = mgMatch ? parseInt(mgMatch[1].replace(/,/g, ""), 10) : null;
    flags.push({
      type: "danger",
      title: "Opaque Proprietary Blend ('Pixie-Dusting' Trap)",
      detail: blendMg
        ? `Hides individual ingredient doses inside a ${blendMg} mg total blend. Manufacturers legally list cheap fillers/caffeine first while sprinkling <10 mg of expensive actives—far below clinical RCT thresholds.`
        : "Hides exact milligram amounts per ingredient, making it impossible to verify clinical efficacy or stimulant safety.",
    });
  }

  // 2. Vitamin B6 Pyridoxine Megadose Check
  const b6Match = rawText.match(/(?:vitamin\s*b6|pyridoxine)[^0-9]*([0-9.]+)\s*mg/i);
  if (b6Match && parseFloat(b6Match[1]) >= 25) {
    const dose = parseFloat(b6Match[1]);
    score -= dose >= 50 ? 25 : 12;
    flags.push({
      type: dose >= 50 ? "danger" : "warning",
      title: `Excess Vitamin B6 (${dose} mg Pyridoxine) — Neuropathy Risk`,
      detail:
        "European EFSA lowered the safe Vitamin B6 Upper Limit to 12 mg/day (and Therapeutic Goods regulators warn >=50 mg/day causes cumulative sensory peripheral neuropathy: tingling/numbness in hands and feet).",
    });
  }

  // 3. Cheap Magnesium Oxide
  if (text.includes("magnesium oxide")) {
    score -= 16;
    flags.push({
      type: "warning",
      title: "Low-Bioavailability Form: Magnesium Oxide",
      detail:
        "Magnesium Oxide has ~4% fractional intestinal absorption; companies use it because it packs small into capsules cheaply, but most stays unabsorbed in the bowel.",
    });
  }

  // 4. Yohimbine / Synephrine / Senna Danger
  if (text.includes("yohimbine") || text.includes("yohimbe")) {
    score -= 26;
    flags.push({
      type: "danger",
      title: "High-Risk Sympathomimetic: Yohimbine",
      detail:
        "Alpha-2 adrenergic antagonist linked to acute panic attacks, blood pressure spikes, tachycardia, and notorious commercial label inaccuracy (25%–300% of stated dose).",
    });
  }

  if (text.includes("senna") || text.includes("cascara sagrada")) {
    score -= 30;
    flags.push({
      type: "danger",
      title: "Stimulant Laxative Disguised as 'Detox' (Senna)",
      detail:
        "Senna irritates intestinal mucosa to force bowel evacuation—causing cramping, water/potassium loss, and bowel dependency with zero fat loss or liver 'detox'.",
    });
  }

  // 5. Mushroom Mycelium on Grain
  if (text.includes("mycelium on oats") || text.includes("myceliated") || text.includes("mycelium biomass")) {
    score -= 14;
    flags.push({
      type: "warning",
      title: "Grain-Starch Diluted Mushroom (Mycelium on Oats/Grain)",
      detail:
        "Grown on grain substrate that cannot be separated at harvest—typically 50–70% alpha-glucan oat/rice starch rather than active fungal beta-glucans.",
    });
  }

  // 6. Gummy Sugar / ACV Gummy Trap
  const sugarMatch = rawText.match(/([0-9.]+)\s*g\s*(?:added\s*sugars|total\s*sugars)/i);
  if (text.includes("gumm") || text.includes("glucose syrup") || (sugarMatch && parseFloat(sugarMatch[1]) >= 3)) {
    score -= 18;
    flags.push({
      type: "warning",
      title: "Gummy Delivery Degradation & Added Sugar",
      detail:
        "Gummies pack 3–5 g sugar per serving, suffer rapid heat/moisture potency degradation on shelves, and rarely fit clinically effective gram-scale doses.",
    });
  }

  // 7. Melatonin Megadose vs Microdose
  const melMatch = rawText.match(/melatonin[^0-9]*([0-9.]+)\s*(mg|mcg)/i);
  if (melMatch) {
    const val = parseFloat(melMatch[1]);
    const unit = melMatch[2].toLowerCase();
    const mg = unit === "mcg" ? val / 1000 : val;
    if (mg >= 5) {
      score -= 16;
      flags.push({
        type: "warning",
        title: `Supraphysiological Melatonin Dose (${mg} mg)`,
        detail:
          "5–10 mg is 15–30x higher than physiological nocturnal secretion (0.3 mg), increasing next-morning grogginess and vivid dreams.",
      });
    } else if (mg <= 1) {
      score += 10;
      flags.push({
        type: "positive",
        title: `Physiological Microdose Melatonin (${mg} mg)`,
        detail: "Matches MIT clinical circadian research (0.3–1 mg) for effective sleep phase alignment without morning hangover.",
      });
    }
  }

  // 8. Artificial Dyes / Titanium Dioxide
  if (text.includes("titanium dioxide") || text.includes("red #40") || text.includes("yellow #")) {
    score -= 8;
    flags.push({
      type: "warning",
      title: "Cosmetic Dyes / Titanium Dioxide Excipients",
      detail:
        "Titanium dioxide (banned in EU food/supplements since 2022 over genotoxicity concerns) and synthetic dyes add zero therapeutic value.",
    });
  }

  // 9. Positive Signals
  if (
    text.includes("bisglycinate") ||
    text.includes("suntheanine") ||
    text.includes("creapure") ||
    text.includes("meriva") ||
    text.includes("ksm-66") ||
    text.includes("kaneka")
  ) {
    score += 9;
    flags.push({
      type: "positive",
      title: "Clinically Validated Chelated / Branded Raw Material",
      detail:
        "Uses bioavailable forms matching peer-reviewed human trials rather than bargain commodity salts.",
    });
  }

  if (text.includes("usp") || text.includes("nsf") || text.includes("ifos") || text.includes("informed-sport")) {
    score += 10;
    flags.push({
      type: "positive",
      title: "Independent Third-Party Purity Certification",
      detail:
        "USP / NSF / IFOS verification confirms label potency accuracy and screens against heavy metals and banned contaminants.",
    });
  }

  if (flags.length === 0) {
    flags.push({
      type: "warning",
      title: "Check Individual Doses & Third-Party Seals",
      detail:
        "No obvious toxic adulterants detected, but verify that every active ingredient reveals its exact milligram weight and carries USP, NSF, or ConsumerLab testing.",
    });
  }

  const clampedScore = Math.max(4, Math.min(98, score));
  const verdict: LabelAnalysisResult["verdict"] =
    clampedScore >= 75
      ? "Worth Buying — Clean Clinical Formula"
      : clampedScore >= 48
      ? "Mixed — Suboptimal Forms or Dosing"
      : "Skip — Underdosed / Safety Red Flags";

  const summary =
    clampedScore >= 75
      ? "Transparent, clinically dosed label using bioavailable forms with minimal excipient baggage."
      : clampedScore >= 48
      ? "Contains some recognizable actives, but suffers from suboptimal chemical forms, gummy sugars, or questionable dosing efficiency."
      : "High marketing-to-science ratio: hides doses behind proprietary blends, relies on poorly absorbed fillers, or includes risky stimulants/megadoses.";

  const betterAlternativeTip =
    clampedScore >= 75
      ? "Solid formulation! Confirm it aligns with an actual nutritional gap or clinical goal before subscribing monthly."
      : "Skip multi-ingredient proprietary blends—buy single-ingredient, USP/NSF-tested staples (e.g., Magnesium Bisglycinate, Creatine Monohydrate, or L-Theanine) at 1/3 the monthly cost.";

  return {
    honestyScore: clampedScore,
    verdict,
    summary,
    flags,
    betterAlternativeTip,
  };
}

export interface AIAdvisorResponse {
  headline: string;
  verdictBadge: "Worth Taking" | "Context-Dependent" | "Proceed With Caution" | "Save Your Money";
  confidenceGrade: "Grade A Evidence" | "Grade B Evidence" | "Grade C Emerging" | "Grade D Hype Alert";
  directAnswer: string;
  efficacyBreakdown: string[];
  safetyAndInteractions: string[];
  smartProtocol: string;
  recommendedIds: string[];
  engineSource: string;
}

export function answerSupplementQueryLocal(
  query: string,
  userMeds: string[] = []
): AIAdvisorResponse {
  const q = query.toLowerCase();

  // Direct supplement match
  const matchedSupps = SUPPLEMENTS.filter((s) => {
    const firstWord = s.name.toLowerCase().split(" ")[0].replace(/[^a-z0-9-]/g, "");
    return (
      q.includes(s.id.replace(/-/g, " ")) ||
      (firstWord.length >= 4 && q.includes(firstWord)) ||
      (s.id === "berberine-hcl" && q.includes("ozempic")) ||
      (s.id === "acv-gummies" && (q.includes("apple cider") || q.includes("acv"))) ||
      (s.id === "nmn-nr-nad" && (q.includes("nmn") || q.includes("nad"))) ||
      (s.id === "coq10-ubiquinol" && (q.includes("coq10") || q.includes("statin")))
    );
  });

  if (matchedSupps.length > 0) {
    const primary = matchedSupps[0];
    const medWarnings: string[] = [];
    for (const m of userMeds) {
      const rule = SPECIFIC_DRUG_RULES[primary.id]?.[m];
      if (rule) {
        medWarnings.push(`ACTIVE MEDICATION ALERT (${m.toUpperCase()}): ${rule.mechanism} -> ${rule.action}`);
      }
    }

    const badgeMap: Record<string, AIAdvisorResponse["verdictBadge"]> = {
      A: "Worth Taking",
      B: primary.safetyScore < 72 ? "Proceed With Caution" : "Context-Dependent",
      C: "Context-Dependent",
      D: "Save Your Money",
    };

    const gradeMap: Record<string, AIAdvisorResponse["confidenceGrade"]> = {
      A: "Grade A Evidence",
      B: "Grade B Evidence",
      C: "Grade C Emerging",
      D: "Grade D Hype Alert",
    };

    return {
      headline: `${primary.name}: ${primary.worthVerdict} (${primary.worthScore}/100)`,
      verdictBadge: badgeMap[primary.evidenceGrade],
      confidenceGrade: gradeMap[primary.evidenceGrade],
      directAnswer: primary.tldr,
      efficacyBreakdown: primary.outcomes.map(
        (o) => `${o.condition} [${o.effectMagnitude} — ${o.score}/100]: ${o.trialSummary}`
      ),
      safetyAndInteractions: [
        ...medWarnings,
        `Safety Profile: ${primary.safetyTier} (${primary.safetyScore}/100) | Upper Limit: ${primary.upperLimit}`,
        ...primary.sideEffects.map((se) => `Watch out for: ${se}`),
        ...(primary.whoShouldSkip.length > 0 ? [`Who should skip: ${primary.whoShouldSkip.join("; ")}`] : []),
      ],
      smartProtocol: `Optimal Dose: ${primary.optimalDose}. Best Form: ${primary.bestForms.join(" or ")}. Avoid: ${primary.formsToAvoid[0]}. Timing: ${primary.timingDetail}`,
      recommendedIds: matchedSupps.slice(0, 3).map((s) => s.id),
      engineSource: "SuppleMate Clinical Evidence Engine (Peer-Reviewed Monograph Synthesis)",
    };
  }

  // Topic-based intelligent synthesis
  if (q.includes("sleep") || q.includes("insomnia") || q.includes("wake up")) {
    return {
      headline: "Evidence-Based Sleep Stack (Without High-Dose Melatonin Hangovers)",
      verdictBadge: "Worth Taking",
      confidenceGrade: "Grade A Evidence",
      directAnswer:
        "For deeper restorative sleep, behavioral light hygiene comes first—followed by gentle GABAergic/mineral support rather than drugstore 10 mg melatonin gummies (which desensitize receptors and cause morning fog).",
      efficacyBreakdown: [
        "Magnesium Bisglycinate [200–350 mg elemental]: Improves slow-wave sleep quality and nocturnal muscle relaxation, especially in the ~50% of adults with suboptimal dietary intake.",
        "L-Theanine [200 mg]: Quiets racing pre-bed thoughts via alpha-wave modulation without sedation or dependence.",
        "Microdose Melatonin [0.3 mg / 300 mcg]: Reserve specifically for jet lag, shift work, or shifting a late body clock earlier.",
      ],
      safetyAndInteractions: [
        "Avoid Magnesium Oxide (causes nighttime cramps/diarrhea instead of calm sleep).",
        "Separate Magnesium by 4 hours from morning thyroid medications.",
        "Skip Ashwagandha for sleep if you have hyperthyroidism, pregnancy, or take SSRIs without doctor clearance.",
      ],
      smartProtocol:
        "Take 200–300 mg Magnesium Bisglycinate + 200 mg L-Theanine 45–60 minutes before bed in dim light. Cost: ~$0.75/night.",
      recommendedIds: ["magnesium-glycinate", "l-theanine", "melatonin-microdose"],
      engineSource: "SuppleMate Clinical Evidence Engine (Sleep & Circadian Protocol)",
    };
  }

  if (q.includes("hair") || q.includes("skin") || q.includes("nail") || q.includes("biotin")) {
    return {
      headline: "Hair, Skin & Nails Gummies: Mostly Overhyped Unless Deficient",
      verdictBadge: "Context-Dependent",
      confidenceGrade: "Grade B Evidence",
      directAnswer:
        "Megadose Biotin (5,000–10,000 mcg) in beauty gummies has ZERO human RCT evidence for growing hair in non-deficient adults—and carries an urgent FDA warning because high blood biotin falsifies emergency hospital Troponin heart-attack and Thyroid lab tests! Check Ferritin, Vitamin D, and Zinc first.",
      efficacyBreakdown: [
        "Iron / Ferritin (if <30–40 ng/mL): Correcting hidden iron deficiency stops telogen effluvium hair shedding reliably.",
        "Hydrolyzed Collagen Peptides [10–15 g/day]: 26 RCTs confirm modest, real improvements in skin elasticity and dermal hydration—unlike 100 mg gummy sprinkles.",
        "Biotin [>5,000 mcg]: Ineffective unless you have rare biotinidase deficiency; dangerous lab-test interference.",
      ],
      safetyAndInteractions: [
        "FDA Safety Alert: Stop high-dose Biotin 72 hours before ANY bloodwork (skews TSH, Free T4, and cardiac Troponin).",
        "High-dose Vitamin B12 or B6 in beauty pills frequently triggers cystic jawline acne.",
      ],
      smartProtocol:
        "Order a blood panel for Ferritin, TSH, and 25(OH)D before buying hair pills. For skin elasticity, use 10 g pure Collagen Peptides powder + daily SPF 50.",
      recommendedIds: ["collagen-peptides", "vitamin-d3", "iron-bisglycinate"],
      engineSource: "SuppleMate Clinical Evidence Engine (Dermatology & Lab Safety)",
    };
  }

  if (q.includes("weight") || q.includes("fat") || q.includes("lose") || q.includes("metabolism")) {
    return {
      headline: "Weight Loss & Metabolism: Skip 'Fat Burners', Use Viscous Fiber",
      verdictBadge: "Save Your Money",
      confidenceGrade: "Grade D Hype Alert",
      directAnswer:
        "No legal over-the-counter supplement melts substantial body fat on its own. Thermogenic 'fat burners' and ACV gummies are high-margin traps (and top causes of supplement liver injury). However, Viscous Fiber (Psyllium) + high dietary protein genuinely enhance satiety and glycemic control safely.",
      efficacyBreakdown: [
        "Psyllium Husk [5–10 g pre-meal]: Expands in the stomach to boost fullness, lowers LDL-C by ~10%, and flattens post-meal glucose crashes.",
        "Berberine [1,000–1,500 mg/day]: Improves insulin resistance/HbA1c in prediabetes, though average weight loss is modest (~2 kg over 12 weeks).",
        "Thermogenic Fat Burners / Detox Teas: Negligible fat loss (<1 kg) with dangerous cardiovascular and hepatic side effects.",
      ],
      safetyAndInteractions: [
        "Avoid Yohimbine, Bitter Orange (Synephrine), Senna Teas, and concentrated EGCG pills (>800 mg).",
        "Keep Psyllium 2 hours away from prescription medications and drink with >=300 ml water.",
      ],
      smartProtocol:
        "5 g Whole Psyllium Husk in tall water 15 min before lunch & dinner + 3–5 g Creatine Monohydrate with resistance training to preserve metabolic lean muscle.",
      recommendedIds: ["psyllium-husk", "creatine-monohydrate", "berberine-hcl"],
      engineSource: "SuppleMate Clinical Evidence Engine (Metabolic & Obesity Evidence)",
    };
  }

  if (q.includes("focus") || q.includes("brain") || q.includes("memory") || q.includes("adhd") || q.includes("nootropic")) {
    return {
      headline: "Cognitive & Focus Nootropics: What Beats Placebo?",
      verdictBadge: "Worth Taking",
      confidenceGrade: "Grade A Evidence",
      directAnswer:
        "Most $70/month 'Limitless Brain Stacks' hide underdosed herbs in proprietary blends. The three sharpest, safest cognitive interventions in peer-reviewed human trials cost under $25/month combined.",
      efficacyBreakdown: [
        "L-Theanine (200 mg) + Caffeine (100 mg): Gold-standard acute focus synergy—improves task-switching accuracy while eliminating caffeine jitters.",
        "Creatine Monohydrate (5 g/day): Buffers brain phosphocreatine; proven to rescue working memory and executive function during mental fatigue and sleep restriction.",
        "Omega-3 EPA/DHA (1–2 g/day): Structural neuronal membrane support for long-term brain aging.",
      ],
      safetyAndInteractions: [
        "Rhodiola Rosea (200–300 mg AM) helps burnout fatigue, but MUST NOT be combined with SSRI/SNRI antidepressants.",
        "Lion's Mane shows promise in older adults with mild cognitive impairment, though acute focus data in young adults is still mixed.",
      ],
      smartProtocol:
        "Morning: 100 mg Caffeine (coffee/matcha) + 200 mg L-Theanine + 5 g Creatine Monohydrate daily.",
      recommendedIds: ["l-theanine", "creatine-monohydrate", "rhodiola-rosea"],
      engineSource: "SuppleMate Clinical Evidence Engine (Cognitive Neuroscience)",
    };
  }

  // General foundational fallback ("what supplements are actually worth taking?")
  return {
    headline: "The Evidence Pyramid: Only ~4 Foundational Supplements Earn Universal Consideration",
    verdictBadge: "Worth Taking",
    confidenceGrade: "Grade A Evidence",
    directAnswer:
      "Out of thousands of supplements on store shelves, over 80% lack robust independent human RCTs. Rather than guessing with a generic multivitamin (which overdoses cheap A/E/B6 while underdosing Magnesium and Omega-3), evidence-based medicine prioritizes targeted gap-filling.",
    efficacyBreakdown: [
      "Creatine Monohydrate (3–5 g/day) — Grade A: Unmatched strength, lean mass, and cognitive ATP support across 700+ trials.",
      "Vitamin D3 (1,000–2,000 IU/day with fat) — Grade A: High value for indoor workers or serum 25(OH)D <30 ng/mL.",
      "Magnesium Bisglycinate (200–350 mg PM) — Grade A: Addresses widespread dietary shortfall for sleep, migraines, and Vitamin D activation.",
      "Omega-3 EPA+DHA (1–2 g/day) — Grade A: Essential if eating fatty fish fewer than twice weekly (or B12 if plant-based).",
    ],
    safetyAndInteractions: [
      "Always test blood biomarkers (25(OH)D, Ferritin, B12, Lipids) before high-dose single-nutrient therapy.",
      "Look for USP, NSF Certified for Sport, or IFOS seals—supplements are regulated post-market under DSHEA, not pre-approved like drugs.",
    ],
    smartProtocol:
      "Start one supplement at a time for 2–3 weeks so you can accurately attribute any benefit or side effect.",
    recommendedIds: [
      "creatine-monohydrate",
      "vitamin-d3",
      "magnesium-glycinate",
      "omega-3-epa-dha",
    ],
    engineSource: "SuppleMate Clinical Evidence Engine (Core Triage)",
  };
}

export interface QuizInput {
  goals: string[];
  diet: "omnivore-low-fish" | "omnivore-fish" | "plant-based";
  lifestyle: "indoor" | "outdoor";
  budget: "lean" | "moderate" | "comprehensive";
  medications: string[];
}

export function generatePersonalizedPlan(input: QuizInput) {
  const picks: { supplement: Supplement; reason: string; priority: "Core Tier 1" | "Targeted Tier 2" }[] = [];
  const skipList: { name: string; whySkip: string }[] = [];

  const addPick = (id: string, reason: string, priority: "Core Tier 1" | "Targeted Tier 2") => {
    if (picks.some((p) => p.supplement.id === id)) return;
    const supp = SUPPLEMENTS.find((s) => s.id === id);
    if (!supp) return;
    // Block unsafe picks against user's meds
    const hasMajorConflict = input.medications.some(
      (m) => SPECIFIC_DRUG_RULES[id]?.[m]?.severity === "Major"
    );
    if (hasMajorConflict) {
      skipList.push({
        name: supp.name,
        whySkip: `Automatically excluded for your safety due to a Major interaction with your selected medication/condition profile.`,
      });
      return;
    }
    picks.push({ supplement: supp, reason, priority });
  };

  // Diet & Lifestyle Core Gaps
  if (input.diet === "plant-based") {
    addPick(
      "vitamin-b12",
      "Essential on a plant-based diet—unfortified plant foods contain zero bioavailable B12.",
      "Core Tier 1"
    );
    addPick(
      "creatine-monohydrate",
      "Plant-based eaters have 20–30% lower baseline muscle & brain creatine stores, yielding an even larger strength & cognitive response.",
      "Core Tier 1"
    );
  }

  if (input.lifestyle === "indoor") {
    addPick(
      "vitamin-d3",
      "Indoor daytime routine limits UVB skin synthesis; 1,000–2,000 IU/day safely protects bone & immune baseline.",
      "Core Tier 1"
    );
  }

  if (input.diet !== "omnivore-fish") {
    addPick(
      "omega-3-epa-dha",
      input.diet === "plant-based"
        ? "Choose Microalgae EPA+DHA (500–1,000 mg) since plant flax/chia ALA converts <5% to DHA."
        : "With <2 fatty fish meals/week, 1–2 g EPA+DHA supports triglycerides and cell membranes.",
      "Core Tier 1"
    );
  }

  // Goal-Driven Additions
  if (input.goals.includes("strength")) {
    addPick(
      "creatine-monohydrate",
      "700+ human RCTs confirm 5–15% higher power output and superior lean muscle retention.",
      "Core Tier 1"
    );
    skipList.push({
      name: "Turkesterone & BCAA Powders",
      whySkip: "Zero meaningful hypertrophy over whole protein + Creatine; saves ~$65/month.",
    });
  }

  if (input.goals.includes("sleep")) {
    addPick(
      "magnesium-glycinate",
      "Calms NMDA/GABA signaling for restorative sleep without melatonin grogginess.",
      "Core Tier 1"
    );
    addPick(
      "l-theanine",
      "Quiets evening mental chatter (or pairs with morning coffee for calm focus).",
      "Targeted Tier 2"
    );
    skipList.push({
      name: "10 mg Melatonin Gummies",
      whySkip: "30x higher than natural melatonin levels; causes morning fog and label inaccuracy.",
    });
  }

  if (input.goals.includes("focus")) {
    addPick(
      "l-theanine",
      "200 mg paired with morning coffee sharpens attention switching while eliminating jitters.",
      "Core Tier 1"
    );
    addPick(
      "creatine-monohydrate",
      "Fuels cerebral ATP turnover under heavy cognitive load and short sleep.",
      "Targeted Tier 2"
    );
    if (!input.medications.includes("ssri")) {
      addPick(
        "rhodiola-rosea",
        "Fast-acting morning adaptogen for occupational burnout and mental stamina.",
        "Targeted Tier 2"
      );
    }
  }

  if (input.goals.includes("metabolic")) {
    addPick(
      "psyllium-husk",
      "Lowers LDL cholesterol by ~7–10% and flattens post-meal blood glucose curves for ~$12/mo.",
      "Core Tier 1"
    );
    addPick(
      "berberine-hcl",
      "Targeted AMPK support if managing insulin resistance or prediabetes (verify with labs).",
      "Targeted Tier 2"
    );
    skipList.push({
      name: "ACV Gummies & 'Thermogenic Fat Burners'",
      whySkip: "Sugary candies or hepatotoxic stimulant blends that fail long-term weight trials.",
    });
  }

  if (input.goals.includes("joints")) {
    addPick(
      "curcumin-phytosome",
      "Meriva® phytosome curcumin reduces osteoarthritis joint stiffness without NSAID gastric irritation.",
      "Targeted Tier 2"
    );
    addPick(
      "collagen-peptides",
      "10–15 g hydrolyzed peptides + Vitamin C supports tendon matrix remodeling and skin elasticity.",
      "Targeted Tier 2"
    );
  }

  if (input.medications.includes("statin")) {
    addPick(
      "coq10-ubiquinol",
      "Replenishes CoQ10 depleted along the HMG-CoA statin pathway to support muscle comfort.",
      "Targeted Tier 2"
    );
  }

  // Trim to budget
  const budgetCap = input.budget === "lean" ? 3 : input.budget === "moderate" ? 4 : 6;
  const finalPicks = picks.slice(0, budgetCap);

  if (skipList.length === 0) {
    skipList.push({
      name: "Generic One-A-Day Gummy Multivitamins",
      whySkip: "Usually omit Magnesium & Omega-3 while adding sugar and degraded spray-on vitamins.",
    });
  }

  return {
    picks: finalPicks,
    skipList,
    estimatedMonthlyTotal: finalPicks.reduce((s, p) => s + p.supplement.monthlyCostUSD, 0),
  };
}
