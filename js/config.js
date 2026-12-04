// Site config. Empty = same origin (when the site is served by the .NET API itself).
// The self-contained demo itself needs none of this - it runs client-side.
window.HM_API_BASE = window.HM_API_BASE || "";

// Where the end-of-demo questionnaire answers go. Two options, both need no server:
// 1) Google Forms (answers land in a Sheet you can see): set HM_FEEDBACK_URL to the
//    form's formResponse URL and HM_FEEDBACK_FIELDS to its entry ids, e.g.
//    window.HM_FEEDBACK_URL = "https://docs.google.com/forms/d/e/XXXX/formResponse";
//    window.HM_FEEDBACK_FIELDS = { name: "entry.111", words: "entry.222", q1: "entry.333", q2: "entry.444", q3: "entry.555", q4: "entry.666", comment: "entry.777" };
//    (create the form at forms.google.com, then use "Get pre-filled link" to find the entry ids)
// 2) Email (zero setup): set HM_FEEDBACK_EMAIL and submitting opens the tester's mail app
//    with the answers prefilled - they just press send.
//    window.HM_FEEDBACK_EMAIL = "you@example.com";
// If neither is set, answers only stay in the tester's browser localStorage (CSV download
// button on the last screen).
// Housemates feedback form (Google Forms) - entry ids taken from the form's pre-filled link.
window.HM_FEEDBACK_URL = window.HM_FEEDBACK_URL || "https://docs.google.com/forms/d/e/1FAIpQLSfoFUZW1O3RlsrcpMAMA07Y1EoIXA3n18whVkCFs_1Un2_2lQ/formResponse";
window.HM_FEEDBACK_FIELDS = window.HM_FEEDBACK_FIELDS || {
  name: "entry.833773278",    // Your name
  words: "entry.752822225",   // Pick 5 words that describe the application (checkboxes)
  q1: "entry.181675573",      // I would use this app in my shared house
  q2: "entry.755787522",      // I found the app easy to use
  q3: "entry.307635231",      // The app felt consistent and predictable.
  q4: "entry.106933120",      // I would need help to use the app
  comment: "entry.1435336176" // What did you like about it? What would you change?
};
window.HM_FEEDBACK_EMAIL = window.HM_FEEDBACK_EMAIL || "";
