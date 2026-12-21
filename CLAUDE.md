# NutriGoal ground rules

- Read AGENTS.md first: this is Next.js 16 with breaking changes. Check node_modules/next/dist/docs before using any Next API.
- Database changes only through a new entry at the end of src/lib/migrations.ts (append-only; never edit a shipped migration). The latest is v18.
- Prices and clinician pay live only in src/lib/domain.ts (PRICES, CLINICIAN_PAYOUT_CENTS, INTAKE_REVIEW_PAYOUT_CENTS). Never hard-code a price in copy; render it from these constants.
- Member-facing copy says "registered dietitian" or "dietitian", never "nutritionist". Internal role names (nutritionist_id, role "nutritionist") stay as they are.
- Every plan is written and signed by a licensed MD/DO or RD. AI may format wording only, with the existing disclosure. No AI-written plans, ever.
- No third-party ad or analytics trackers on any page that collects or shows health information.
- Keep the web app and the Expo app in mobile/ in step: any member-facing change gets its mobile equivalent or a TODO in the PR description.
- Before finishing: npm run typecheck, npm run lint, npm run build all pass; update README.md for anything user-visible; never commit .env files or secrets.
