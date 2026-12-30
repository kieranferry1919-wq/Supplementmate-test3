import { EvidenceGrade, SafetyTier } from "./supplements";

export interface ProductIngredientBreakdown {
  name: string;
  formUsed: string;
  amountPerServing: string;
  clinicalBenchmarkDose: string;
  doseStatus: "Clinically Dosed" | "Slightly Underdosed" | "Pixie-Dusted / Underdosed" | "Supraphysiological / Excess";
  efficacyScore: number; // 0-100
  safetyNote: string;
  scienceSummary: string;
  linkedSupplementId?: string;
}

export interface BrandedProduct {
  id: string;
  barcode: string;
  productName: string;
  brand: string;
  category: string;
  retailPriceUSD: number;
  servingsPerContainer: number;
  thirdPartyCertification: string;
  evidenceGrade: EvidenceGrade;
  overallWorthScore: number; // 0-100
  safetyTier: SafetyTier;
  verdictBadge: "Top Clinical Pick" | "Solid Budget Staple" | "Mixed — Overpriced" | "Skip — Hype / Poor Dose";
  scientificConsensus: string;
  advancedProInsight: string; // Pro-tier deep cost-per-active-gram & lab purity insight
  ingredients: ProductIngredientBreakdown[];
  drugInteractionWarnings: string[];
}

export const BRANDED_PRODUCTS: BrandedProduct[] = [
  {
    id: "thorne-magnesium-bisglycinate",
    barcode: "693749005254",
    productName: "Magnesium Bisglycinate Powder",
    brand: "Thorne",
    category: "Sleep & Recovery",
    retailPriceUSD: 46,
    servingsPerContainer: 60,
    thirdPartyCertification: "NSF Certified for Sport®",
    evidenceGrade: "A",
    overallWorthScore: 94,
    safetyTier: "High Safety",
    verdictBadge: "Top Clinical Pick",
    scientificConsensus:
      "Gold-standard chelated magnesium delivering a full 200 mg of elemental magnesium bound to glycine—maximizing intestinal absorption via dipeptide channels with minimal laxative side effects.",
    advancedProInsight:
      "Pro Audit: Cost per 200 mg effective elemental dose is $0.77. NSF Certified for Sport lot-testing verifies <0.5 ppm heavy metals and zero WADA-banned contaminants. Glycine chelate contributes ~1.4 g calming glycine per scoop.",
    ingredients: [
      {
        name: "Elemental Magnesium",
        formUsed: "Magnesium Bisglycinate Chelate (TRAACS®)",
        amountPerServing: "200 mg",
        clinicalBenchmarkDose: "200–400 mg elemental",
        doseStatus: "Clinically Dosed",
        efficacyScore: 90,
        safetyNote: "Gentle on GI tract; space 4 hours away from Levothyroxine or tetracycline/quinolone antibiotics.",
        scienceSummary: "Supports GABA-A receptor modulation, ATP Mg2+ complexing, and nocturnal parasympathetic tone.",
        linkedSupplementId: "magnesium-glycinate",
      },
    ],
    drugInteractionWarnings: [
      "Levothyroxine (Synthroid): Separate by 4 hours to prevent gut chelation.",
      "Oral Bisphosphonates & Fluoroquinolone Antibiotics: Separate by 2–4 hours.",
    ],
  },
  {
    id: "optimum-nutrition-creatine",
    barcode: "748927023947",
    productName: "Micronized Creatine Powder (Unflavored)",
    brand: "Optimum Nutrition",
    category: "Performance & Brain",
    retailPriceUSD: 28,
    servingsPerContainer: 120,
    thirdPartyCertification: "Informed-Choice® Tested",
    evidenceGrade: "A",
    overallWorthScore: 98,
    safetyTier: "High Safety",
    verdictBadge: "Top Clinical Pick",
    scientificConsensus:
      "Pure 5 g micronized creatine monohydrate per scoop at $0.23/serving. Backed by >700 human RCTs for muscular power, lean tissue retention, and cognitive working memory under sleep loss.",
    advancedProInsight:
      "Pro Audit: Micronization (200 mesh) improves water dispersion without altering chemical bioavailability (~99% absorbed). Outperforms $55 'Creatine HCl' bottles by 3.4x on cost-per-gram of phosphocreatine saturation.",
    ingredients: [
      {
        name: "Creatine",
        formUsed: "Micronized Creatine Monohydrate",
        amountPerServing: "5,000 mg (5 g)",
        clinicalBenchmarkDose: "3,000–5,000 mg daily",
        doseStatus: "Clinically Dosed",
        efficacyScore: 97,
        safetyNote: "Safe in healthy kidneys; benignly elevates serum creatinine lab marker (use Cystatin-C for true kidney eGFR).",
        scienceSummary: "Saturates intramuscular and cerebral phosphocreatine pools for rapid ADP -> ATP regeneration.",
        linkedSupplementId: "creatine-monohydrate",
      },
    ],
    drugInteractionWarnings: [
      "Pre-existing Moderate-to-Severe CKD or nephrotoxic medications (NSAIDs/Cyclosporine): Consult nephrologist.",
    ],
  },
  {
    id: "nordic-naturals-ultimate-omega",
    barcode: "768990017902",
    productName: "Ultimate Omega (Lemon, 1280 mg)",
    brand: "Nordic Naturals",
    category: "Heart, Lipids & Brain",
    retailPriceUSD: 34,
    servingsPerContainer: 30,
    thirdPartyCertification: "Friend of the Sea + Public CoA (Low TOTOX)",
    evidenceGrade: "A",
    overallWorthScore: 91,
    safetyTier: "Moderate — Check Dose",
    verdictBadge: "Top Clinical Pick",
    scientificConsensus:
      "Unlike drugstore fish oils that hide only 300 mg EPA+DHA inside a '1000 mg oil' capsule, Ultimate Omega delivers 1,100 mg combined EPA (650 mg) + DHA (450 mg) in superior re-esterified triglyceride (rTG) form.",
    advancedProInsight:
      "Pro Audit: Re-esterified triglyceride (rTG) form demonstrates ~70% higher bioavailability than standard ethyl esters (Dyerberg et al.). Published lot Certificates of Analysis consistently show TOTOX oxidation values <10 (industry limit <=26).",
    ingredients: [
      {
        name: "EPA (Eicosapentaenoic Acid)",
        formUsed: "Re-esterified Triglyceride (rTG)",
        amountPerServing: "650 mg",
        clinicalBenchmarkDose: "500–2,000 mg combined EPA+DHA",
        doseStatus: "Clinically Dosed",
        efficacyScore: 91,
        safetyNote: "Mild antiplatelet action above 2–3 g/day.",
        scienceSummary: "Competes with arachidonic acid in eicosanoid pathways, lowering serum triglycerides and supporting vascular/mood signaling.",
        linkedSupplementId: "omega-3-epa-dha",
      },
      {
        name: "DHA (Docosahexaenoic Acid)",
        formUsed: "Re-esterified Triglyceride (rTG)",
        amountPerServing: "450 mg",
        clinicalBenchmarkDose: "250–1,000 mg",
        doseStatus: "Clinically Dosed",
        efficacyScore: 89,
        safetyNote: "Take with fat-containing meals.",
        scienceSummary: "Primary structural phospholipid fatty acid in cerebral cortex and retinal photoreceptors.",
        linkedSupplementId: "omega-3-epa-dha",
      },
    ],
    drugInteractionWarnings: [
      "Anticoagulants / Antiplatelets (Warfarin, Eliquis, Plavix): Monitor bleeding risk at doses >2 g/day.",
    ],
  },
  {
    id: "nature-made-d3-2000",
    barcode: "031604026233",
    productName: "Vitamin D3 2000 IU (50 mcg) Softgels",
    brand: "Nature Made",
    category: "Foundational",
    retailPriceUSD: 14,
    servingsPerContainer: 220,
    thirdPartyCertification: "USP Verified®",
    evidenceGrade: "A",
    overallWorthScore: 95,
    safetyTier: "High Safety",
    verdictBadge: "Solid Budget Staple",
    scientificConsensus:
      "At ~$0.06 per day with official USP Pharmacopeia verification, this is one of the highest-value supplements in existence for indoor adults with insufficient 25(OH)D levels.",
    advancedProInsight:
      "Pro Audit: Suspended in soybean oil base to aid chylomicron uptake. USP verification guarantees 90–125% label claim stability through expiration and complete disintegration within 30 minutes.",
    ingredients: [
      {
        name: "Vitamin D3",
        formUsed: "Cholecalciferol in Oil Softgel",
        amountPerServing: "2,000 IU (50 mcg)",
        clinicalBenchmarkDose: "1,000–2,000 IU daily",
        doseStatus: "Clinically Dosed",
        efficacyScore: 93,
        safetyNote: "Well below the 4,000 IU/day unsupervised adult Upper Limit.",
        scienceSummary: "Raises serum 25(OH)D by ~15–20 ng/mL over 8–12 weeks to support intestinal calcium transport and innate cathelicidin immunity.",
        linkedSupplementId: "vitamin-d3",
      },
    ],
    drugInteractionWarnings: [
      "Thiazide Diuretics (Hydrochlorothiazide): Can increase serum calcium retention in predisposed patients.",
    ],
  },
  {
    id: "sports-research-l-theanine",
    barcode: "023249090328",
    productName: "Suntheanine® L-Theanine 200 mg",
    brand: "Sports Research",
    category: "Focus & Calm",
    retailPriceUSD: 21,
    servingsPerContainer: 60,
    thirdPartyCertification: "Informed-Tested + IGEN Non-GMO",
    evidenceGrade: "A",
    overallWorthScore: 89,
    safetyTier: "High Safety",
    verdictBadge: "Top Clinical Pick",
    scientificConsensus:
      "Uses patented enzymatically produced L-isomer Suntheanine®—the exact raw material used in clinical EEG alpha-wave and caffeine-jitter reduction studies.",
    advancedProInsight:
      "Pro Audit: Cheap synthetic theanine often contains 50% D-theanine (a racemic mixture that competes for intestinal peptide transport). Enantiomerically pure L-theanine ensures predictable 40-minute blood-brain barrier uptake.",
    ingredients: [
      {
        name: "L-Theanine",
        formUsed: "Suntheanine® Pure L-Isomer",
        amountPerServing: "200 mg",
        clinicalBenchmarkDose: "100–200 mg",
        doseStatus: "Clinically Dosed",
        efficacyScore: 86,
        safetyNote: "Non-sedating and non-habit forming; mild additive blood pressure lowering.",
        scienceSummary: "Antagonizes NMDA/glutamate excitotoxicity while boosting cortical alpha (8–12 Hz) calm focus waves.",
        linkedSupplementId: "l-theanine",
      },
    ],
    drugInteractionWarnings: [
      "Antihypertensives: Mild additive vasorelaxation (~2–4 mmHg).",
    ],
  },
  {
    id: "ag1-athletic-greens",
    barcode: "850016149004",
    productName: "AG1 Daily Foundational Nutrition Powder",
    brand: "AG1 (Athletic Greens)",
    category: "Greens & Multivitamin",
    retailPriceUSD: 99,
    servingsPerContainer: 30,
    thirdPartyCertification: "NSF Certified for Sport®",
    evidenceGrade: "C",
    overallWorthScore: 46,
    safetyTier: "Moderate — Check Dose",
    verdictBadge: "Mixed — Overpriced",
    scientificConsensus:
      "Clean NSF manufacturing and strong B-vitamin/antioxidant micronutrient coverage—but hides 70+ botanicals, adaptogens, and mushrooms inside 4 opaque Proprietary Complexes at $3.30/day, missing Vitamin D, Iron, and meaningful Magnesium/Omega-3.",
    advancedProInsight:
      "Pro Audit: Dividing the '738 mg Super Mushroom & Adaptogen Complex' across Ashwagandha, Rhodiola, Reishi, Astragalus, and Eleuthero leaves far below clinical RCT thresholds (e.g., Ashwagandha trials use 300–600 mg standalone). A USP Multivitamin + Whole Psyllium + Magnesium Bisglycinate delivers superior clinical dosing for ~$28/mo (saving $850/year).",
    ingredients: [
      {
        name: "Micronutrient Vitamins & Minerals",
        formUsed: "Methylfolate, Methylcobalamin, Chelated Zinc (15 mg)",
        amountPerServing: "100–550% DV",
        clinicalBenchmarkDose: "100% DV gap coverage",
        doseStatus: "Clinically Dosed",
        efficacyScore: 76,
        safetyNote: "Contains ZERO Vitamin D3 (sold separately) and only 26 mg Magnesium (6% DV).",
        scienceSummary: "Solid methylated B-complex and Zinc baseline.",
        linkedSupplementId: "vitamin-b12",
      },
      {
        name: "75-Ingredient Superfood & Adaptogen Proprietary Blends",
        formUsed: "4 Undisclosed Proprietary Complexes (~8.9 g total)",
        amountPerServing: "Undisclosed per herb",
        clinicalBenchmarkDose: "300–600 mg Ashwagandha; 2,000 mg Lion's Mane",
        doseStatus: "Pixie-Dusted / Underdosed",
        efficacyScore: 34,
        safetyNote: "Includes Ashwagandha & Rhodiola trace extracts—screen if pregnant, autoimmune, or on SSRIs.",
        scienceSummary: "Soy lecithin and spirulina/inulin make up the bulk weight of greens blends, leaving sub-clinical amounts of costly adaptogens.",
        linkedSupplementId: "ashwagandha-ksm66",
      },
    ],
    drugInteractionWarnings: [
      "Anticoagulants (Warfarin): Contains Vitamin K2 and botanical extracts.",
      "Pregnancy / Autoimmune / Thyroid: Contains undisclosed amounts of Ashwagandha & Rhodiola.",
    ],
  },
  {
    id: "goli-acv-gummies",
    barcode: "850005469007",
    productName: "Apple Cider Vinegar Gummies",
    brand: "Goli Nutrition",
    category: "Metabolic / Weight",
    retailPriceUSD: 19,
    servingsPerContainer: 30,
    thirdPartyCertification: "cGMP Facility (No USP/NSF Product Seal)",
    evidenceGrade: "D",
    overallWorthScore: 21,
    safetyTier: "High Safety",
    verdictBadge: "Skip — Hype / Poor Dose",
    scientificConsensus:
      "Viral marketing phenomenon, poor clinical translation. Two gummies deliver 1,000 mg of 5% ACV powder (~50 mg acetic acid) alongside 2 g of cane sugar—roughly 15x LESS acetic acid than one tablespoon of $4 liquid grocery vinegar (~750 mg acetic acid).",
    advancedProInsight:
      "Pro Audit: Controlled crossover trial (Johnston et al.) demonstrated that solid vinegar tablets/gummies fail to replicate liquid acetic acid's gastric-emptying and postprandial glucose-blunting effect. Sticky acidic pectin + sucrose also lowers molar plaque pH.",
    ingredients: [
      {
        name: "Apple Cider Vinegar Powder (5% Acetic Acid)",
        formUsed: "Dehydrated Vinegar Powder in Pectin/Sugar Gummy",
        amountPerServing: "1,000 mg (~50 mg Acetic Acid)",
        clinicalBenchmarkDose: "750–1,500 mg Liquid Acetic Acid (15–30 ml vinegar)",
        doseStatus: "Pixie-Dusted / Underdosed",
        efficacyScore: 18,
        safetyNote: "Contains 2 g Added Cane Sugar per 2-gummy dose; rinse mouth with water to protect dental enamel.",
        scienceSummary: "Insufficient free liquid acetic acid to meaningfully inhibit brush-border disaccharidases.",
        linkedSupplementId: "acv-gummies",
      },
    ],
    drugInteractionWarnings: [
      "Minimal systemic drug interactions at gummy doses; watch cumulative added sugar if diabetic.",
    ],
  },
  {
    id: "olly-sleep-gummies",
    barcode: "858158005039",
    productName: "Sleep Blackberry Zen Gummies",
    brand: "OLLY",
    category: "Sleep & Stress",
    retailPriceUSD: 16,
    servingsPerContainer: 25,
    thirdPartyCertification: "NSF Contents Certified",
    evidenceGrade: "B",
    overallWorthScore: 63,
    safetyTier: "Moderate — Check Dose",
    verdictBadge: "Mixed — Overpriced",
    scientificConsensus:
      "NSF-verified label accuracy (crucial for melatonin gummies!), but packs 3 mg Melatonin (10x physiological 0.3 mg secretion) with underdosed L-Theanine (100 mg) and pixie-dusted botanical extracts plus glucose syrup.",
    advancedProInsight:
      "Pro Audit: Taking 1 gummy instead of 2 cuts melatonin to 1.5 mg (fewer morning hangovers), though L-theanine drops to 50 mg (below the 200 mg clinical threshold). Buying standalone 300 mcg Melatonin + 200 mg L-Theanine capsules avoids sugar and lets you cycle melatonin off.",
    ingredients: [
      {
        name: "Melatonin",
        formUsed: "Synthetic Melatonin in Gummy",
        amountPerServing: "3 mg",
        clinicalBenchmarkDose: "0.3–1.0 mg physiological",
        doseStatus: "Supraphysiological / Excess",
        efficacyScore: 78,
        safetyNote: "3 mg can cause morning grogginess or vivid dreams in sensitive metabolizers (CYP1A2).",
        scienceSummary: "Activates suprachiasmatic nucleus MT1/MT2 circadian receptors.",
        linkedSupplementId: "melatonin-microdose",
      },
      {
        name: "L-Theanine",
        formUsed: "L-Theanine",
        amountPerServing: "100 mg",
        clinicalBenchmarkDose: "200 mg",
        doseStatus: "Slightly Underdosed",
        efficacyScore: 68,
        safetyNote: "High safety.",
        scienceSummary: "Modest calming synergy at 100 mg.",
        linkedSupplementId: "l-theanine",
      },
      {
        name: "Chamomile, Passionflower & Lemon Balm Extracts",
        formUsed: "Botanical Blend",
        amountPerServing: "17 mg – 16 mg each",
        clinicalBenchmarkDose: "200–400 mg Chamomile / 300 mg Lemon Balm",
        doseStatus: "Pixie-Dusted / Underdosed",
        efficacyScore: 15,
        safetyNote: "Ragweed allergy cross-reactivity with chamomile.",
        scienceSummary: "16 mg is ~15x below clinical RCT doses—included purely for label appeal.",
      },
    ],
    drugInteractionWarnings: [
      "Sedatives, SSRIs & Anticoagulants: Melatonin can add drowsiness and mildly interact with Warfarin.",
    ],
  },
  {
    id: "thorne-berberine",
    barcode: "693749007333",
    productName: "Berberine (Dual Action Formula)",
    brand: "Thorne",
    category: "Metabolic & Lipids",
    retailPriceUSD: 42,
    servingsPerContainer: 30,
    thirdPartyCertification: "Internal 4-Round Lab Testing",
    evidenceGrade: "B",
    overallWorthScore: 81,
    safetyTier: "Caution — Interactions / Risk",
    verdictBadge: "Top Clinical Pick",
    scientificConsensus:
      "Combines Berberine Phytosome (Berbevis®) with Berberine HCl to solve standard berberine's biggest flaw (<5% gut bioavailability and frequent GI cramping). Clinically relevant for insulin resistance and elevated LDL/ApoB under medical supervision.",
    advancedProInsight:
      "Pro Audit: Pea-protein + grape-seed phytosome matrix boosts berberine plasma AUC ~4x over raw HCl while reducing intestinal P-gp efflux irritation. Still inhibits hepatic CYP2D6/CYP3A4—mandatory pharmacist check if on prescription drugs.",
    ingredients: [
      {
        name: "Berberine Phytosome + Berberine HCl",
        formUsed: "Berbevis® Phytosome (550 mg) + Berberine HCl (450 mg)",
        amountPerServing: "1,000 mg",
        clinicalBenchmarkDose: "1,000–1,500 mg HCl or 550 mg Phytosome",
        doseStatus: "Clinically Dosed",
        efficacyScore: 85,
        safetyNote: "Potent CYP450 enzyme inhibitor; contraindicated in pregnancy/lactation.",
        scienceSummary: "Activates hepatic/muscle AMPK and downregulates PCSK9 to increase LDL receptor recycling.",
        linkedSupplementId: "berberine-hcl",
      },
    ],
    drugInteractionWarnings: [
      "Metformin / Insulin / Sulfonylureas: Additive hypoglycemia risk.",
      "Statins, Cyclosporine & Blood Thinners: CYP3A4 / CYP2C9 inhibition raises drug levels.",
      "Pregnancy & Breastfeeding: Strictly contraindicated (neonatal kernicterus risk).",
    ],
  },
  {
    id: "now-psyllium-husk",
    barcode: "733739059703",
    productName: "Whole Psyllium Husks (Unflavored Powder)",
    brand: "NOW Foods",
    category: "Heart, Fiber & Gut",
    retailPriceUSD: 13,
    servingsPerContainer: 45,
    thirdPartyCertification: "Intertek GMP + In-House ICP-MS Heavy Metal Tested",
    evidenceGrade: "A",
    overallWorthScore: 92,
    safetyTier: "High Safety",
    verdictBadge: "Solid Budget Staple",
    scientificConsensus:
      "Pure gel-forming arabinoxylan soluble fiber without the aspartame, maltodextrin, or Yellow #6 dye found in drugstore orange fiber tubs. Lowers LDL cholesterol by ~7–10% and flattens post-meal glucose spikes.",
    advancedProInsight:
      "Pro Audit: Delivers 6 g soluble fiber per 2-tablespoon serving at $0.29/day—surpassing the FDA cardiovascular health claim threshold (7 g/day soluble fiber from psyllium).",
    ingredients: [
      {
        name: "Organic Whole Psyllium Husk",
        formUsed: "Plantago ovata Seed Husk",
        amountPerServing: "10 g (7 g Dietary Fiber, 6 g Soluble)",
        clinicalBenchmarkDose: "7–10 g daily",
        doseStatus: "Clinically Dosed",
        efficacyScore: 90,
        safetyNote: "Mix with >=300 ml water immediately; take 2 hours away from prescription pills.",
        scienceSummary: "Sequestering bile acids forces hepatic cholesterol conversion via CYP7A1, lowering circulating ApoB/LDL.",
        linkedSupplementId: "psyllium-husk",
      },
    ],
    drugInteractionWarnings: [
      "All Oral Prescription Medications (especially Levothyroxine, Digoxin, Metformin): Space apart by 2+ hours.",
    ],
  },
];
