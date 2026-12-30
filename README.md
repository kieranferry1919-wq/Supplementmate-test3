# Supplement Sage – SuppleMate

**Modern AI-Powered Dietary Supplement Evidence, Worth-It & Safety Web App**

Built with **Next.js 14 (App Router)**, **TypeScript**, **Tailwind CSS**, and **Vercel Serverless Functions** (`/api/analyze`).

---

## Core Capabilities

1. **Clinical Evidence Explorer (Grades A–D)**
   - 20+ peer-reviewed clinical monographs covering foundational staples (*Creatine Monohydrate, Vitamin D3, Magnesium Bisglycinate, Omega-3 EPA/DHA, Psyllium Husk, L-Theanine*) alongside targeted compounds (*Berberine, Ashwagandha, Microdose Melatonin, Curcumin Phytosome, CoQ10*) and overhyped Grade D money-wasters (*Turkesterone, ACV Gummies, Detox Senna Teas, Proprietary Fat Burners*).
   - Displays **Worth-It Score**, **Clinical Efficacy**, **Safety Score**, **Bioavailable Forms vs. Cheap Salts to Avoid**, **Upper Safe Limits**, and **Recommended Blood Biomarkers**.

2. **Ask Sage AI & Bottle Label Decoder (`/api/analyze`)**
   - **Ask Sage AI**: Evaluates viral supplement claims against human RCTs while screening against the user's active medication profile. Works out-of-the-box via SuppleMate's deterministic Clinical Evidence Engine and automatically upgrades to live LLM synthesis when `OPENAI_API_KEY`, `GEMINI_API_KEY`, or `ANTHROPIC_API_KEY` is added in Vercel Environment Variables.
   - **Label & Proprietary Blend Decoder**: Audits pasted Supplement Facts panels for *pixie-dusted proprietary blends*, *Pyridoxine (Vitamin B6) neuropathy megadoses*, *Magnesium Oxide fillers*, *gummy sugar degradation*, and *Yohimbine / Senna risks*.

3. **Stack Builder & Drug–Supplement Interaction Checker**
   - Screens daily stacks against 7 major medication/life-stage classes (*SSRIs/SNRIs, Blood Thinners, Diabetes Meds, Thyroid Levothyroxine, Blood Pressure Meds, Statins, Pregnancy/Lactation*).
   - Flags mineral competition (*Iron vs. Magnesium/Zinc*), highlights clinical synergies (*Vitamin D3 + Magnesium*), calculates monthly wasted hype spend, and generates an **AM / Mealtime / Evening Absorption Schedule**.

4. **60-Second Personalized Worth-It Triage Quiz**
   - Matches goals, weekly fish/plant diet, sun exposure, budget, and medications into a prioritized Tier-1 protocol plus an explicit **Skip List**.

---

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

---

## Deploying to Vercel with a Real Custom Domain

See **[VERCEL_DEPLOYMENT_GUIDE.md](./VERCEL_DEPLOYMENT_GUIDE.md)** for full step-by-step GitHub/CLI deployment, DNS `A` & `CNAME` records, SSL verification, and environment variable setup.
