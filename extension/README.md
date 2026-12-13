# JobSathi Autofill (Chrome extension)

Fills your JobSathi prepared application — name, email, phone, links, and
screening answers — into a Greenhouse, Lever, or Ashby application form, and
attaches your tailored resume PDF. **It never clicks Submit.** You always
review everything and submit it yourself.

## How it works

- `popup.html`/`popup.js` — a small login form. You log in with your
  JobSathi email/password (the same account you use on the website); the
  extension stores a session token, not your password.
- `background.js` — the only place that talks to the JobSathi server.
  Holds the session, and fetches the prepared application + resume PDF for
  whatever job you're looking at.
- `content.js` — runs on Greenhouse/Lever/Ashby pages. Adds the "Fill with
  JobSathi" button (top-right), figures out which job you're on from the
  URL, and fills the form.
- `lib/field-matcher.js` — the URL-parsing and label-matching logic, kept
  separate so it can be unit tested with Vitest without a browser (see
  `lib/field-matcher.test.js`, run via `npm test` from the project root).

## Load it in Chrome to test

1. Make sure the JobSathi app is running locally: `npm run dev` (from the
   project root), so it's reachable at `http://localhost:3000`.
2. Open `chrome://extensions` in Chrome.
3. Turn on **Developer mode** (top-right toggle).
4. Click **Load unpacked**, and select this `extension/` folder.
5. You should see "JobSathi Autofill" appear in your extensions list, and
   its icon in the toolbar (pin it for easy access: click the puzzle-piece
   icon → the pin next to JobSathi).

## Try it out

1. In JobSathi (the website), prepare an application for any job (open a
   job on `/jobs`, click through, click **Prepare Application**).
2. Click the JobSathi extension icon in Chrome's toolbar and log in with
   the same email/password you use on the website.
3. Click **View original posting** on that same job in JobSathi (or go
   find the exact same job directly on the company's Greenhouse/Lever/Ashby
   page) and open its **application form** (not just the job description —
   the actual "Apply" page with name/email/resume fields).
4. You should see a teal **Fill with JobSathi** button appear top-right.
   Click it.
5. Watch the status message under the button: it looks up your prepared
   application, fills in your name/email/phone/links and any screening
   questions it recognizes (notice period, expected salary, relocation,
   "why this company", LinkedIn/GitHub/portfolio), attaches your tailored
   resume PDF to the resume upload field, and finally says **"Please
   review everything and click Submit yourself."**
6. Check every field yourself, fix anything that needs it, and click that
   site's own Submit button — the extension will not do this for you.

## Known limitations (by design, for this learning project)

- Only works on the three ATS platforms JobSathi sources jobs from —
  it won't do anything on LinkedIn, Naukri, Indeed, or any other site
  (this is intentional: JobSathi's hard rule is no bots on other job
  sites).
- Only fills fields it can confidently recognize. Company-specific
  questions it doesn't understand are left alone for you to answer.
- The login session doesn't auto-refresh — if it's been a long time since
  you logged in and lookups start failing with an auth error, just log in
  again from the popup.
- `host_permissions` is currently set to `http://localhost:3000/*` only.
  Once you deploy JobSathi (Phase 8), update `manifest.json`'s
  `host_permissions` (and the `API_BASE` constant in `background.js`) to
  your real domain, and reload the extension.
