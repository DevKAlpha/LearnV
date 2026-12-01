# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary:** Spanish-speaking students in Spain, mostly aged 17–25, either finishing *bachillerato* or already at university, who are preparing to apply for the GKS-U (Korean Government Scholarship Program, undergraduate track).
- **Job:** at the same time they must reach the required English and Korean levels (IELTS/TOPIK), follow the yearly GKS cycle and its documents, and prepare the interview.
- **When they use it:** mostly on a phone, in short daily sessions, sometimes on a laptop for longer writing practice.
- **Edge case:** learners aged 14–16 are supported. An optional account for someone under 14 requires a parent or guardian's consent.

## Product Purpose

LearnV gives one daily plan that covers the whole path to GKS-U:
- language practice in English and Korean, with spaced review, staged tests, Hangul, writing and speech;
- the real GKS cycle, with documents and deadlines;
- interview rehearsal.

Success means the learner practises every day, knows which step of the scholarship cycle they are in, and arrives at the application with the language level, documents and interview answers ready.

## Positioning

- Free and local-first: it works fully without an account, and progress stays on the device unless the learner turns on optional account sync.
- Built specifically for Spanish speakers heading to Korea. Feedback targets the errors Spanish speakers typically make, and instructions stay in Spanish while the learner practises Korean.
- It joins language practice, the GKS cycle and documents, and interview practice into one daily plan, instead of separate tools.
- It is presented as an illustrated learning book: chapters, volumes and a story the learner advances through.

## Operating Context

- **Interface languages:** Spanish (main), English and Korean. Practice routes can switch to full immersion.
- **Daily ritual:** the generated plan on Home, which combines review, the next stage and the GKS step of the day. It is tied to an honest streak (only real practice counts) and optional reminders or calendar export.
- **Deployment:**
  - GitHub Pages: static, no account.
  - Docker: Nginx and the optional Express API (sync, optional AI feedback).
- **Offline:** the app installs as a PWA and works offline.

## Capabilities and Constraints

- **Stack:** React + TypeScript SPA built with Vite, Tailwind CSS added incrementally next to legacy CSS, layered architecture checked by `scripts/check-architecture.mjs`, and startup JS/CSS budgets enforced at build time.
- **Learner data:** stored in `localStorage`.
  - Optional sync is encrypted and per entry.
  - Free-text drafts upload only on opt-in.
  - Documents are never uploaded.
- **Optional AI feedback:** needs an account, explicit consent and a daily quota. It complements the deterministic feedback; it never replaces it.
- **Open decisions:** production domain, legal privacy text and VERSION/release gate (owner decisions).

## Brand Commitments

- The name **LearnV** and the **tulip** mark.
- The home title **“우리의 Route to Corea”**.
- The credit to **DevKAlpha** in Profile.
- Spanish as the main interface language, with English and Korean.

## Evidence on Hand

- **Official GKS information:** source-linked data with check dates in `public/data/gks-radar.json`, plus the cultural and scholarship-life guides (with sources and dates).
- **Original illustrations:** in `public/illustrations/`.
- **No testimonials, user numbers, success rates or partnerships exist.** None may be invented. Practice tasks are written for practice and are not past exam papers.

## Product Principles

1. Practice first: only real practice counts toward progress and streaks. Ticking boxes never inflates progress.
2. Local-first and private by default: every upload is opt-in, explained and reversible.
3. Honest and dated: GKS facts carry their source and check date; estimates are labelled as estimates.
4. Learn in your own language: instructions stay in Spanish until the learner chooses full immersion.
5. One daily path: every screen leads back to today's plan and the next useful step.

## Accessibility & Inclusion

- WCAG 2.1 AA, with full keyboard support.
- Full support for reduced motion.
- 12 px minimum text.
- Correct `lang` on English and Korean text.
- Learners from 14 years old.
