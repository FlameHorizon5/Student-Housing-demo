# Housemates — demo site (GitHub Pages)

The root `index.html` is the self-contained House League webapp demo (based on
`lo2/styles/house-league/house-league-desktop-demo.html` in the project folder):
name-at-login, chores/votes/lights/kit shop all client-side, no backend.
Profile → **End demo** opens a thank-you + short questionnaire.

On screens under 760px the site serves `mobile.html` instead — the phone
version of the mockup (`house-league-mobile.html`) with the same features —
and redirects back to `index.html` on wider screens.

## Enable Pages

1. `git push origin gh-pages`
2. Repo **Settings → Pages → Source: Deploy from a branch → `gh-pages` / (root)** → Save
3. Live at `https://<owner>.github.io/Student-Housing/`

## Customize the look

Everything visual lives in `index.html`: the `<style>` block at the top holds the
design tokens — change `--purple` / `--yellow` (and the other `--*` vars) in `:root`
to recolor everything, the fonts in the Google Fonts `<link>` + `--lg-display` /
`--lg-body`, dark mode under `html.dark { ... }`, and the extra colour kits under
`html[data-pal="blue"]` etc. Component styles (`.cta` buttons, `.card`, `.lg-nav`,
`.tbl` tables…) follow below. Edit, refresh, commit when happy.

## Collect questionnaire answers (Google Forms, no backend needed)

1. Create a Google Form with these questions, in this order:
   1. Short answer — **"Your name"**
   2. Checkboxes — **"Pick the words that describe it"** with options:
      Appealing, Useful, Understandable, Easy to use, Efficient, Fast, Clean, Organized,
      Friendly, Professional, Creative, Fun, Engaging, Motivating, Boring, Confusing,
      Frustrating, Difficult, Slow, Cluttered, Impersonal, Complicated, Stressful
   3–6. Linear scale 1–5 — "I would use this app in my own house." ·
      "I found the app easy to use." · "The app felt consistent and predictable." ·
      "I would need help to use this app."
   7. Paragraph — **"What did you like? What should change?"**
   Link it to a Google Sheet (Responses → Sheet icon) to see the answers.
2. Click **Get pre-filled link**, fill dummy answers, submit, copy the URL
   (`.../viewform?usp=pp_url&entry.111=Pedro&entry.222=Fun&...`); the `entry.XXXX`
   ids map to the questions in order. The POST target is the same URL with
   `viewform` → `formResponse`.
3. Put both into [`js/config.js`](js/config.js):
   ```js
   window.HM_FEEDBACK_URL = "https://docs.google.com/forms/d/e/XXXX/formResponse";
   window.HM_FEEDBACK_FIELDS = { name: "entry.111", words: "entry.222", q1: "entry.333", q2: "entry.444", q3: "entry.555", q4: "entry.666", comment: "entry.777" };
   ```
   Commit + push `gh-pages` again.

The page POSTs answers with `mode: "no-cors"` (accepted by Google Forms), so no
server is needed. Fallback: answers are also kept in the tester's localStorage and
exportable as CSV from the final screen's button.
