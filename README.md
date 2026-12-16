# JobSathi

**Your AI companion for job hunting — built for Indian freshers.**

JobSathi helps freshers and interns apply smarter, not just more:

- **Find jobs** from legal, public company job feeds (Greenhouse, Lever, Ashby)
- **See your match score** for every job — matching and missing skills
- **Get a tailored resume, cover letter and screening answers** for each job
- **Truth check** — the AI never adds skills or experience you don't have
- **Fill application forms faster** with a browser extension — *you* always click Submit
- **Track every application** — Saved, Applied, Interview, Offer, Rejected

## What JobSathi will NOT do

- No bots that apply on LinkedIn, Naukri or Indeed (their terms forbid it)
- No scraping job sites or solving captchas
- No auto-submitting applications — the user stays in control

## Tech stack (planned)

- Next.js (App Router, TypeScript) + Tailwind CSS
- Supabase (auth + database)
- AI via API (Gemini Flash-Lite to start; model is configurable)
- Chrome extension (Manifest V3) for form filling

## Status

🚧 Just started. See the build roadmap below.

## Roadmap

1. Project setup
2. Login + resume upload
3. Job feed (public ATS APIs only)
4. AI match score
5. Tailored resume + cover letter + truth check
6. Application tracker
7. Chrome extension (user clicks Submit)
8. Privacy, usage limits, deploy

## Screenshots

A teal-and-amber design system, a dashboard with match-score rings, and a
kanban tracker with a slide-over detail drawer — see `PROGRESS.md`'s
"UI redesign" section for the full writeup, including what's inspired by
myjobb.ai's layout vs. what's ours.

| Landing | Dashboard |
| --- | --- |
| ![Landing page](docs/screenshots/after/landing-1280.png) | ![Dashboard](docs/screenshots/after/dashboard-1280.png) |

| Jobs | Job detail |
| --- | --- |
| ![Jobs list](docs/screenshots/after/jobs-1280.png) | ![Job detail with match breakdown](docs/screenshots/after/job-detail-1280.png) |

| Tracker | Prepare application |
| --- | --- |
| ![Tracker board](docs/screenshots/after/applications-1280.png) | ![Prepare application tabs](docs/screenshots/after/application-detail-1280.png) |

More pages, both before and after the redesign, and at 375/768/1280px:
`docs/screenshots/before/` and `docs/screenshots/after/`.
