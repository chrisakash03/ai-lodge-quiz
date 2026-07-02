/* ============================================================
   AI LODGE — FIND YOUR FREQUENCY
   Quiz logic, scoring, and Google Apps Script submission
   ============================================================ */

// ── CONFIG ──────────────────────────────────────────────────
// Replace with your deployed Google Apps Script Web App URL
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbww7IWUQigOh6Ze2KNJ01-DP-_TXPNVsT6E4FO5VgLzoltjRe_Oz7BXoBiekD1SkQQJcQ/exec";

// Profile image paths
const PROFILE_IMAGES = {
  S:  "assets/profile-static.png",
  C:  "assets/profile-current.png",
  Si: "assets/profile-signal.png",
  F:  "assets/profile-frequency.png",
};

// ── QUESTION DATA ────────────────────────────────────────────
const QUESTIONS = [
  // ACT 1 — Warmup
  {
    id: "Q1",
    act: "Act 1 — Warmup",
    text: "You open your laptop. The first thing you do is...",
    options: [
      { text: "Check messages and notifications",                     score: "C" },
      { text: "Search something random I've been wondering about",    score: "S" },
      { text: "Open something I was already working on",              score: "C" },
      { text: "Scroll for a bit without any real plan",               score: "F" },
    ],
  },
  {
    id: "Q2",
    act: "Act 1 — Warmup",
    text: "Someone says \"AI is going to change everything.\" Your gut reaction is...",
    options: [
      { text: "Exciting — I want to be part of that",                              score: "C"  },
      { text: "Interesting — but what does \"everything\" actually mean?",           score: "S"  },
      { text: "Concerning — who decides how it changes things?",                   score: "Si" },
      { text: "Honestly, I'm still figuring out what to think",                    score: "F"  },
    ],
  },
  {
    id: "Q3",
    act: "Act 1 — Warmup",
    text: "When you don't understand how something works, you...",
    options: [
      { text: "Look it up until it makes sense",                                   score: "S"  },
      { text: "Ask someone who knows",                                              score: "C"  },
      { text: "Accept it and move on — not everything needs explaining",           score: "F"  },
      { text: "Wonder if it's working the way it should",                          score: "Si" },
    ],
  },

  // ACT 2 — The Meaty Middle
  {
    id: "Q4",
    act: "Act 2 — The meaty middle",
    text: "An AI confidently tells you something. It turns out to be completely wrong. You feel...",
    options: [
      { text: "Annoyed — it should know its limits",                                       score: "Si" },
      { text: "Curious — why did it get that wrong?",                                      score: "S"  },
      { text: "Fine — I'd already planned to double-check anyway",                         score: "C"  },
      { text: "A little unsettled — how often does this happen without me noticing?",      score: "F"  },
    ],
  },
  {
    id: "Q5",
    act: "Act 2 — The meaty middle",
    text: "Your friend uses AI to write all their work emails. You think...",
    options: [
      { text: "Smart move — saves time for more important things",                 score: "C"  },
      { text: "Interesting choice — does their boss know?",                        score: "S"  },
      { text: "Slightly uncomfortable — something feels off about that",           score: "Si" },
      { text: "I'd want to try it before deciding how I feel",                     score: "F"  },
    ],
  },
  {
    id: "Q6",
    act: "Act 2 — The meaty middle",
    text: "A company claims their AI hiring tool is fairer than human recruiters. You...",
    options: [
      { text: "Want to see the actual data before believing that",                 score: "S"  },
      { text: "Feel uneasy — fairness isn't just a numbers game",                  score: "Si" },
      { text: "Think it could be useful if it's built well",                       score: "C"  },
      { text: "Hadn't thought about AI being used that way before",                score: "F"  },
    ],
  },

  // Q7 is the open-ended screen — handled separately, injected here as a placeholder
  // so the progress bar counts correctly
  { id: "Q7", act: "open-ended", text: "", options: [] },

  // ACT 3 — The Closer
  {
    id: "Q8",
    act: "Act 3 — The closer",
    text: "The part of AI that interests you most is...",
    options: [
      { text: "Whether it's actually making life better or just more complicated",  score: "Si" },
      { text: "What it can help me do that I couldn't do before",                   score: "C"  },
      { text: "How it works and why it sometimes doesn't",                          score: "S"  },
      { text: "Honestly, I'm still working out what I find interesting about it",   score: "F"  },
    ],
  },
  {
    id: "Q9",
    act: "Act 3 — The closer",
    text: "In a group working on something new, you tend to be...",
    options: [
      { text: "The one asking \"but why are we doing it this way?\"",   score: "S"  },
      { text: "The one figuring out how to actually get it done",      score: "C"  },
      { text: "The one thinking about who might be left out or affected", score: "Si" },
      { text: "The one listening first, then forming a view",          score: "F"  },
    ],
  },
];

// ── PROFILE DEFINITIONS ──────────────────────────────────────
const PROFILES = {
  S: {
    key: "S",
    symbol: "⚡",
    label: "The Static",
    color: "#A78BFA",
    cssVar: "--static",
    tagline: "You think before you accept.",
    description:
      "You're the one who wants to actually understand things — not just use them. You're comfortable sitting with a hard question longer than most people, and you tend to notice when an explanation doesn't quite add up. In a group, you slow things down just enough to make sure everyone's building on solid ground. That's rarer than it sounds.",
  },
  C: {
    key: "C",
    symbol: "🔌",
    label: "The Current",
    color: "#34D399",
    cssVar: "--current",
    tagline: "You orient toward action.",
    description:
      "You want to know what AI can do — and then you want to go do it. You're practical, resourceful, and not easily paralysed by overthinking. The risk for people like you is skipping the \"but should we?\" — but the fact that you're here suggests you're already starting to ask it.",
  },
  Si: {
    key: "Si",
    symbol: "📡",
    label: "The Signal",
    color: "#FB923C",
    cssVar: "--signal",
    tagline: "You think about people first.",
    description:
      "When you hear about a new AI tool, your instinct is to ask who it affects, who designed it, and whether anyone asked the people most impacted. That's not pessimism — it's a form of care that most technical conversations desperately need more of.",
  },
  F: {
    key: "F",
    symbol: "〰️",
    label: "The Frequency",
    color: "#38BDF8",
    cssVar: "--freq",
    tagline: "You're still tuning in — and that's the right place to be.",
    description:
      "You haven't hardened into a fixed opinion about AI yet, which means you're still genuinely open. You ask honest questions, you're willing to change your mind, and you probably have more thoughts on all of this than you realise. That's exactly what the Lodge is for.",
  },
};

// Tie-breaking priority: F > Si > S > C
const TIE_PRIORITY = ["F", "Si", "S", "C"];

// ── STATE ────────────────────────────────────────────────────
const state = {
  name: "",
  email: "",
  answers: {}, // { Q1: "C", Q2: "S", ... }
  q7Link: "",
  q7Response: "",
  scores: { S: 0, C: 0, Si: 0, F: 0 },
  currentQuestionIndex: 0, // index into QUESTIONS array (0-based)
  profile: null,
};

// ── SCREEN HELPERS ───────────────────────────────────────────
function showScreen(id) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  window.scrollTo({ top: 0, behavior: "instant" });
}

// ── PROGRESS BAR ─────────────────────────────────────────────
function updateProgress(index) {
  // index is 0-based; total = 9 questions
  const pct = ((index) / 9) * 100;
  document.getElementById("progress-fill").style.width = pct + "%";
  document.getElementById("progress-label").textContent =
    index + " / 9";
}

// ── RENDER QUESTION ──────────────────────────────────────────
function renderQuestion(index) {
  const q = QUESTIONS[index];

  // Q7 is the open-ended screen
  if (q.id === "Q7") {
    showScreen("screen-openended");
    return;
  }

  showScreen("screen-quiz");
  updateProgress(index + 1);

  // Animate in fresh content
  const area = document.getElementById("question-area");
  area.style.animation = "none";
  void area.offsetHeight; // reflow
  area.style.animation = "";

  document.getElementById("q-act").textContent = q.act;
  document.getElementById("q-text").textContent = q.text;

  const grid = document.getElementById("options-grid");
  grid.innerHTML = "";

  q.options.forEach((opt, i) => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.textContent = opt.text;
    btn.dataset.score = opt.score;
    btn.addEventListener("click", () => selectOption(btn, q.id, opt.score));
    grid.appendChild(btn);
  });
}

// ── SELECT OPTION ────────────────────────────────────────────
function selectOption(btn, questionId, score) {
  // Visual feedback
  document.querySelectorAll(".option-btn").forEach((b) => b.classList.remove("selected"));
  btn.classList.add("selected");

  // Record answer
  state.answers[questionId] = score;
  state.scores[score] = (state.scores[score] || 0) + 1;

  // Brief pause then advance
  setTimeout(() => {
    state.currentQuestionIndex++;
    if (state.currentQuestionIndex < QUESTIONS.length) {
      renderQuestion(state.currentQuestionIndex);
    } else {
      computeAndShowResult();
    }
  }, 320);
}

// ── COMPUTE PROFILE ──────────────────────────────────────────
function computeProfile() {
  const scores = state.scores;
  const maxScore = Math.max(...Object.values(scores));
  const topKeys = Object.keys(scores).filter((k) => scores[k] === maxScore);

  if (topKeys.length === 1) return topKeys[0];

  // Tie-break
  for (const key of TIE_PRIORITY) {
    if (topKeys.includes(key)) return key;
  }
  return "F";
}

// ── SHOW RESULT ──────────────────────────────────────────────
function computeAndShowResult() {
  const profileKey = computeProfile();
  state.profile = profileKey;
  const profile = PROFILES[profileKey];

  showScreen("screen-result");

  // Colour theming
  const card = document.getElementById("result-card");
  const glow = document.getElementById("result-glow");
  glow.style.background = profile.color;
  document.documentElement.style.setProperty("--profile-color", profile.color);

  // Content
  document.getElementById("result-type-label").textContent = profile.tagline;
  document.getElementById("result-name").textContent = `${profile.symbol} ${profile.label}`;
  document.getElementById("result-desc").textContent = profile.description;

  // Image
  const img = document.getElementById("result-img");
  img.src = PROFILE_IMAGES[profileKey];
  img.alt = profile.label;

  // Score breakdown pills
  const scoreEl = document.getElementById("result-score");
  scoreEl.innerHTML = "";
  Object.entries(state.scores).forEach(([k, v]) => {
    if (v === 0) return;
    const p = PROFILES[k];
    const pill = document.createElement("span");
    pill.className = "score-pill" + (k === profileKey ? " highlight" : "");
    pill.textContent = `${p.label.split(" ")[1]}: ${v}`;
    scoreEl.appendChild(pill);
  });

  // Submit data
  submitData();

  initTiltCard();
}

// ── 3D TILT CARD ─────────────────────────────────────────────
let tiltCardBound = false;

function initTiltCard() {
  const wrap = document.getElementById("tilt-card-wrap");
  const card = document.getElementById("tilt-card");
  const shine = document.getElementById("tilt-card-shine");
  if (!wrap || !card || !shine) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const MAX_TILT = 14;

  function applyTilt(clientX, clientY) {
    const rect = wrap.getBoundingClientRect();
    const x = (clientX - rect.left) / rect.width - 0.5;
    const y = (clientY - rect.top) / rect.height - 0.5;

    const rotateY = x * MAX_TILT * 2;
    const rotateX = -y * MAX_TILT * 2;

    card.classList.add("is-tilting");
    card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;

    const shineX = (x + 0.5) * 100;
    const shineY = (y + 0.5) * 100;
    shine.style.background = `radial-gradient(circle at ${shineX}% ${shineY}%, rgba(255,255,255,0.38) 0%, rgba(255,255,255,0.1) 32%, transparent 62%)`;
  }

  function resetTilt() {
    card.classList.remove("is-tilting");
    card.style.transform = "";
    shine.style.background = "";
  }

  if (!tiltCardBound) {
    tiltCardBound = true;

    wrap.addEventListener("mousemove", (e) => applyTilt(e.clientX, e.clientY));
    wrap.addEventListener("mouseleave", resetTilt);

    wrap.addEventListener(
      "touchmove",
      (e) => {
        if (e.touches.length > 0) {
          applyTilt(e.touches[0].clientX, e.touches[0].clientY);
        }
      },
      { passive: true }
    );
    wrap.addEventListener("touchend", resetTilt);
    wrap.addEventListener("touchcancel", resetTilt);
  }

  resetTilt();
}

// ── SUBMIT TO GOOGLE APPS SCRIPT ─────────────────────────────
// Form-urlencoded POST (field: payload) avoids CORS preflight. GAS returns a
// 302 to script.googleusercontent.com/macros/echo; fetch follows it and we
// read the JSON echo to confirm the row was written.
async function submitViaFormPost(payload) {
  const body = new URLSearchParams({ payload: JSON.stringify(payload) });
  const res = await fetch(APPS_SCRIPT_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
    redirect: "follow",
  });

  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("Unexpected server response");
  }

  if (data.status !== "success") {
    const msg = data.message || "Save failed";
    if (/getSheetByName|getActiveSpreadsheet/i.test(msg)) {
      throw new Error(
        "Apps Script is not configured on the server. Redeploy with updated Code.gs " +
        "(SPREADSHEET_ID must be set): Deploy → Manage deployments → pencil → New version."
      );
    }
    throw new Error(msg);
  }

  return data;
}

async function submitData() {
  const statusEl = document.getElementById("result-status");
  statusEl.textContent = "Saving your response...";
  statusEl.className = "result-status sending";

  const scoreBreakdown = Object.entries(state.scores)
    .map(([k, v]) => `${k}:${v}`)
    .join(" ");

  const payload = {
    name:           state.name,
    email:          state.email,
    q1:             state.answers.Q1 || "",
    q2:             state.answers.Q2 || "",
    q3:             state.answers.Q3 || "",
    q4:             state.answers.Q4 || "",
    q5:             state.answers.Q5 || "",
    q6:             state.answers.Q6 || "",
    q7_link:        state.q7Link,
    q7_response:    state.q7Response,
    q8:             state.answers.Q8 || "",
    q9:             state.answers.Q9 || "",
    score_breakdown: scoreBreakdown,
    final_profile:  PROFILES[state.profile].label,
  };

  try {
    await submitViaFormPost(payload);
    statusEl.textContent = "✓ Response saved.";
    statusEl.className = "result-status success";
  } catch (err) {
    console.error("Submission error:", err);
    const redeployHint = /Redeploy with updated Code\.gs/i.test(err.message);
    statusEl.textContent = redeployHint
      ? err.message
      : "Couldn't save your response — please screenshot this page and email us.";
    statusEl.className = "result-status error";
  }
}

// ── BOOT ─────────────────────────────────────────────────────
document.getElementById("btn-start").addEventListener("click", () => {
  showScreen("screen-info");
});

document.getElementById("btn-info-next").addEventListener("click", () => {
  const name  = document.getElementById("input-name").value.trim();
  const email = document.getElementById("input-email").value.trim();

  if (!name || !email) {
    alert("Please enter your name and email before continuing.");
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    alert("Please enter a valid email address.");
    return;
  }

  state.name  = name;
  state.email = email;
  state.currentQuestionIndex = 0;
  renderQuestion(0);
});

document.getElementById("btn-openended-next").addEventListener("click", () => {
  state.q7Link     = document.getElementById("q7-link").value.trim();
  state.q7Response = document.getElementById("q7-response").value.trim();

  // Q7 doesn't affect the score — advance straight to Q8
  state.currentQuestionIndex++;
  renderQuestion(state.currentQuestionIndex);
  updateProgress(state.currentQuestionIndex + 1);
});
