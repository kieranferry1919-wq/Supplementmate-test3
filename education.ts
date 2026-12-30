export interface EducationalArticle {
  id: string;
  title: string;
  subtitle: string;
  readTime: string;
  tag: string;
  isProExclusive: boolean;
  keyTakeaways: string[];
  bodySections: { heading: string; content: string }[];
}

export const EDUCATIONAL_ARTICLES: EducationalArticle[] = [
  {
    id: "how-to-read-supplement-facts",
    title: "The 30-Second In-Store Bottle Audit: Spotting 'Pixie-Dusting' & Cheap Salts",
    subtitle: "How supplement marketers legally put 'Clinically Proven Ingredients' on the front while putting 5% of the study dose on the back.",
    readTime: "4 min read",
    tag: "In-Store Shopping Guide",
    isProExclusive: false,
    keyTakeaways: [
      "Never buy a bottle that hides active milligram amounts inside a 'Proprietary Blend' or 'Matrix'.",
      "Check the chemical salt form: 'Magnesium (as Magnesium Oxide)' absorbs ~4%, whereas 'Magnesium Bisglycinate' absorbs via amino-acid channels.",
      "Verify 'Elemental Weight' vs 'Compound Weight'—1,000 mg of Fish Oil often holds only 300 mg actual EPA+DHA.",
    ],
    bodySections: [
      {
        heading: "1. The Proprietary Blend Loophole",
        content:
          "Under US DSHEA regulations, brands can group 10 ingredients under a '600 mg Focus Matrix' without disclosing individual weights—so long as ingredients are listed in descending order by weight. Unscrupulous brands pack 550 mg of cheap caffeine/taurine first and sprinkle 2 mg each of Lion's Mane, Bacopa, and L-Theanine ('pixie-dusting'). Always demand open-label milligram transparency.",
      },
      {
        heading: "2. Bioavailability & Chemical Forms",
        content:
          "Minerals and botanicals behave radically differently depending on what molecule they are bound to. Raw Turmeric powder has <2% oral bioavailability, whereas lecithin-bound Curcumin Phytosome (Meriva®) increases plasma absorption nearly 29-fold without needing black pepper (piperine) that alters prescription drug clearance.",
      },
      {
        heading: "3. Third-Party Seals That Actually Mean Something",
        content:
          "'Lab Tested' or 'GMP Facility' printed in a gold font by the brand itself is unverified marketing. Look for independent seals: USP Verified®, NSF Certified for Sport®, Informed-Choice®, or IFOS 5-Star (for fish oil oxidation and mercury).",
      },
    ],
  },
  {
    id: "human-rcts-vs-hype",
    title: "Mouse Studies Are Not Human Medicine: Understanding Evidence Grades (A–D)",
    subtitle: "Why 90% of 'longevity' and 'anabolic' breakthroughs on podcasts fail randomized human trials.",
    readTime: "5 min read",
    tag: "Scientific Literacy",
    isProExclusive: false,
    keyTakeaways: [
      "Petri-dish (in vitro) and rodent studies are hypothesis-generating only—over 85% fail to translate to humans.",
      "Surrogate biomarkers (like raising blood NAD+ or antioxidant capacity) do not automatically equal longer life, muscle gain, or disease protection.",
      "Double-blind, placebo-controlled human RCTs and Cochrane/systematic meta-analyses sit at the top of the clinical pyramid.",
    ],
    bodySections: [
      {
        heading: "The Translation Gap",
        content:
          "Rodents have a ~7x higher mass-specific metabolic rate than humans and synthesize their own Vitamin C. Compounds like Resveratrol and Turkesterone produced dramatic headlines in cell cultures and caged mice, yet rigorous human randomized controlled trials showed negligible clinical effect on strength or cardiometabolic outcomes.",
      },
      {
        heading: "Why Placebo Controls Matter for Energy, Sleep & Focus",
        content:
          "Subjective endpoints—fatigue, brain fog, stress, joint pain—show a 30–45% placebo improvement in clinical trials simply from the ritual of taking an expensive capsule. SuppleMate only awards Grade A or B when an ingredient consistently beats an identical-looking placebo across multiple independent laboratories.",
      },
    ],
  },
  {
    id: "pro-bloodwork-biomarker-playbook",
    title: "Test, Don't Guess: The Complete Supplement Bloodwork & Biomarker Reference Guide",
    subtitle: "Optimal clinical target ranges (not just broad lab 'normal' intervals) before and 90 days after starting any stack.",
    readTime: "8 min read",
    tag: "Pro Clinical Masterclass",
    isProExclusive: true,
    keyTakeaways: [
      "Target 30–50 ng/mL (75–125 nmol/L) for 25(OH)D; >60 ng/mL offers no extra immunity and raises hypercalciuria risk.",
      "Standard Serum Magnesium misses intracellular depletion—order RBC Magnesium (optimal: 5.2–6.5 mg/dL).",
      "Never supplement Iron unless Serum Ferritin is <30–45 ng/mL, and stop Biotin 72 hours before Thyroid or Troponin bloodwork!",
    ],
    bodySections: [
      {
        heading: "1. Vitamin D, Iron & B12 Precision Thresholds",
        content:
          "Lab reference intervals reflect statistical population averages, including deficient populations. For hair shedding, restless legs, and endurance VO2 max, Ferritin <30 ng/mL indicates depleted marrow iron stores even if Hemoglobin is 'normal'. Conversely, supplementing iron when Ferritin is >100 ng/mL drives Fenton-reaction oxidative stress. For B12, values between 200–400 pg/mL lie in a grey zone—confirm cellular sufficiency with Methylmalonic Acid (MMA).",
      },
      {
        heading: "2. Creatine & Kidney Bloodwork Myth-Busting",
        content:
          "Creatine Monohydrate breaks down slowly into serum creatinine, frequently nudging lab Creatinine from 1.0 to 1.25 mg/dL and causing automated eGFR formulas to flag 'mild kidney decline' in healthy lifters. Ask your physician for a Cystatin-C test—a kidney filtration marker completely unaffected by muscle mass or creatine intake.",
      },
      {
        heading: "3. Hepatic Safety Check (ALT, AST, GGT)",
        content:
          "Herbal extracts—especially concentrated Green Tea EGCG, Ashwagandha, Kava, Black Cohosh, and multi-ingredient weight-loss blends—can trigger idiosyncratic herb-induced liver injury. Checking baseline and 6-week ALT/AST provides objective organ safety assurance.",
      },
    ],
  },
  {
    id: "pro-cyp450-drug-herb-guide",
    title: "CYP450 Liver Enzymes & Chelation: The Pharmacist's Drug–Supplement Playbook",
    subtitle: "How 'natural' herbs silently double or halve blood concentrations of statins, antidepressants, blood thinners & birth control.",
    readTime: "7 min read",
    tag: "Pro Pharmacology Guide",
    isProExclusive: true,
    keyTakeaways: [
      "Piperine (Black Pepper Extract added to Turmeric/CoQ10) inhibits CYP3A4 and P-glycoprotein drug pumps—spiking blood levels of statins, beta-blockers, and calcium-channel blockers.",
      "Berberine inhibits CYP2D6, CYP2C9, and CYP3A4 simultaneously—acting like grapefruit juice across dozens of prescriptions.",
      "Divalent cations (Magnesium, Calcium, Iron, Zinc) physically bind Levothyroxine and antibiotics into unabsorbable rocks in the gut unless spaced 4 hours apart.",
    ],
    bodySections: [
      {
        heading: "Phase I Hepatic Metabolism (CYP3A4, CYP2D6, CYP2C9)",
        content:
          "Over 60% of prescription drugs rely on Cytochrome P450 enzymes in the liver and intestinal wall for clearance. St. John's Wort strongly INDUCES CYP3A4—causing oral contraceptives, transplant drugs, and anticoagulants to fail. Conversely, Berberine, Goldenseal, and Piperine INHIBIT CYP3A4/CYP2D6—potentially causing drug toxicity or statin muscle breakdown.",
      },
      {
        heading: "Pharmacodynamic Overlap: Bleeding & Serotonin Syndrome",
        content:
          "Interactions aren't just hepatic. High-dose Omega-3 (>3 g), Curcumin, Ginkgo Biloba, Garlic extract, and Vitamin E all reduce platelet aggregation—multiplying bruising or GI bleeding risk alongside Warfarin, Eliquis, or daily Aspirin. Meanwhile, 5-HTP, St. John's Wort, Rhodiola, and SAMe overlap serotonergically with SSRIs/SNRIs.",
      },
    ],
  },
];
