# DME49A Group 05 — HT Freshwater Circulation Pump Support Bracket Simulator

Interactive marine engineering simulator and ANSYS verification dashboard for the **Design Improvement of a High-Temperature (HT) Freshwater Circulation Pump Support Bracket** (`DME49A_Group05_AI_Bracket_CaseStudy`).

## Team Members (Group 05)
- **S1:** JUBAYER RAHMAN (`ALAMO124367`) — Geometry & Model Development
- **S2:** KAESAAV A/L SELVAMANIKAM (`ALAM024149`) — Simulation & Verification
- **S3:** KHERSVIND RAVANAN (`ALAM024082`) — Animation & Communication

## Local Setup & Development
```bash
npm install
npm run dev
```

## Production Build
```bash
npm run build
```
The production bundle is output to `dist/` with `base: './'` configured in `vite.config.ts`.

## Deployment

### Netlify (Drag-and-Drop)
1. Run `npm run build` to generate the `dist/` folder.
2. Open Netlify Drop (`https://app.netlify.com/drop`) and drag-and-drop the `dist/` folder directly onto the page.

### Vercel
1. Run `npm i -g vercel` (or connect this GitHub repository in the Vercel dashboard).
2. Run `vercel --prod` with build command `npm run build` and output directory `dist`.
