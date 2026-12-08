// Loads projects live from the GitHub API, with a built-in fallback list
// so the site still works if the API is rate-limited or offline.
const GITHUB_USER = "gopichandreddy007";
const EXCLUDE = new Set([GITHUB_USER, `${GITHUB_USER}.github.io`]); // profile README + this site

const FALLBACK = [
  { name: "gmail-job-tracker", language: "JavaScript", description: "Local dashboard that reads Gmail (read-only) and uses AI (Gemini/Claude) to track job applications, interviews, follow-ups and analytics", homepage: "https://gopichandreddy007.github.io/gmail-job-tracker/", topics: ["react", "nodejs", "gmail-api", "gemini", "sqlite"], created_at: "2026-12-08" },
  { name: "orderflow-microservices", language: "Java", description: "OrderFlow - Event-driven order processing microservices with Java 17, Spring Boot 3, Apache Kafka, PostgreSQL, JWT security, Docker and GitHub Actions", homepage: "", topics: ["java", "spring-boot", "apache-kafka", "postgresql", "docker"], created_at: "2026-12-04" },
  { name: "color-match-game", language: "JavaScript", description: "Day 8: ChromaMix - mix RGB sliders to match the target color. Plain HTML, CSS and JavaScript", homepage: "https://gopichandreddy007.github.io/color-match-game/", topics: ["browser-game", "css", "html", "javascript"], created_at: "2026-12-01" },
  { name: "kanban-board", language: "TypeScript", description: "Day 7: Kanban board with drag and drop, multiple boards and undo/redo - React, TypeScript, Zustand, dnd-kit", homepage: "https://gopichandreddy007.github.io/kanban-board/", topics: ["react", "typescript", "zustand", "dnd-kit", "tailwindcss"], created_at: "2026-11-27" },
  { name: "quiz-app", language: "TypeScript", description: "Day 6: Trivia quiz with timer, 50:50 lifeline and high scores - React, TypeScript, TanStack Query, Testing Library", homepage: "https://gopichandreddy007.github.io/quiz-app/", topics: ["react", "typescript", "tanstack-query", "vitest", "tailwindcss"], created_at: "2026-11-20" },
  { name: "focus-tracker", language: "TypeScript", description: "Day 5: Pomodoro timer and habit tracker with streaks - React, TypeScript, Tailwind CSS, Vitest", homepage: "https://gopichandreddy007.github.io/focus-tracker/", topics: ["react", "typescript", "tailwindcss", "vitest"], created_at: "2026-11-19" },
  { name: "movie-search-app", language: "JavaScript", description: "Day 4: TV show search with details, cast, episodes and watchlist - React, React Router, TVmaze API", homepage: "https://gopichandreddy007.github.io/movie-search-app/", topics: ["react", "react-router", "tvmaze-api", "vite"], created_at: "2026-11-18" },
  { name: "expense-tracker", language: "JavaScript", description: "Day 3: Expense tracker with month filter and spending chart - React, Vite, Recharts", homepage: "https://gopichandreddy007.github.io/expense-tracker/", topics: ["react", "recharts", "vite"], created_at: "2026-11-17" },
  { name: "weather-app", language: "JavaScript", description: "Day 2: Weather app with 5-day forecast, C/F toggle and geolocation - HTML, CSS, JavaScript", homepage: "https://gopichandreddy007.github.io/weather-app/", topics: ["html", "css", "javascript", "open-meteo"], created_at: "2026-11-16" },
  { name: "notes-app", language: "JavaScript", description: "Day 1: Simple full stack notes app with Node.js, Express and vanilla JavaScript", homepage: "", topics: ["nodejs", "express", "crud", "fullstack"], created_at: "2026-11-15" },
];

const LANG_COLORS = { JavaScript: "#f1e05a", TypeScript: "#3178c6", Java: "#b07219", "C#": "#178600", HTML: "#e34c26", CSS: "#663399", Python: "#3572A5" };
const HIDDEN_TOPICS = new Set(["frontend"]);

// Display names and icons for known projects; new repos fall back to their repo name.
const META = {
  "orderflow-microservices": {
    title: "OrderFlow",
    icon: "📦",
    featured: true,
    summary: "Two Spring Boot microservices that process orders through Apache Kafka, with idempotent consumers, dead-letter topics, row locking to prevent overselling, JWT security and an end-to-end Docker CI pipeline.",
    topics: ["spring-boot", "apache-kafka", "postgresql", "spring-security", "docker"],
  },
  "gmail-job-tracker": {
    title: "Job Search HQ",
    icon: "📬",
    featured: true,
    summary: "A local dashboard that reads Gmail read-only, has Gemini or Claude classify job-search emails into 14 categories, and groups them into applications with interviews, follow-up drafts, analytics and an AI assistant. Data stays on your machine in SQLite.",
    topics: ["react", "express", "gmail-api", "gemini", "sqlite"],
  },
  "color-match-game": { title: "ChromaMix", icon: "🎨" },
  "kanban-board": { title: "Flowboard", icon: "📋" },
  "quiz-app": { title: "QuizMaster", icon: "🧠" },
  "focus-tracker": { title: "Focus Tracker", icon: "🍅" },
  "movie-search-app": { title: "ShowFinder", icon: "🎬" },
  "expense-tracker": { title: "Expense Tracker", icon: "💰" },
  "weather-app": { title: "Weather App", icon: "🌤️" },
  "notes-app": { title: "Notes App", icon: "📝" },
};
const GRADIENTS = [
  ["#0f2027", "#2c5364"], ["#1e3c72", "#2a5298"], ["#134e5e", "#71b280"], ["#42275a", "#734b6d"],
  ["#232526", "#414345"], ["#0b486b", "#3b8686"], ["#2b5876", "#4e4376"], ["#3a1c71", "#d76d77"],
];

function normalise(repo) {
  const desc = repo.description || "";
  const m = desc.match(/^Day\s+(\d+):\s*(.*)$/i);
  let day = m ? Number(m[1]) : null;
  let rest = m ? m[2] : desc;
  const meta = META[repo.name] || {};
  let title = meta.title || repo.name.replace(/[-_]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  let summary = rest;
  const named = rest.match(/^([A-Z][\w]+)\s+-\s+(.*)$/); // e.g. "ChromaMix - mix RGB..."
  if (named) { if (!meta.title) title = named[1]; summary = named[2]; }
  else if (summary.lastIndexOf(" - ") > 0) summary = summary.slice(0, summary.lastIndexOf(" - ")); // drop "- Stack, List"
  summary = summary.replace(/\.\s*Plain HTML.*$/, "").trim();
  if (summary && !/[.!?]$/.test(summary)) summary += ".";
  summary = summary.charAt(0).toUpperCase() + summary.slice(1);
  if (meta.summary) summary = meta.summary;

  return {
    name: repo.name,
    title,
    day,
    summary,
    icon: meta.icon || "🛠️",
    language: repo.language || "",
    featured: !!meta.featured,
    topics: (meta.topics || repo.topics || []).filter(
      (t) => !HIDDEN_TOPICS.has(t) && t !== (repo.language || "").toLowerCase() && !repo.name.includes(t)
    ),
    live: repo.homepage || "",
    code: `https://github.com/${GITHUB_USER}/${repo.name}`,
    created: repo.created_at,
  };
}

async function loadProjects() {
  const cacheKey = "gh-projects-v5";
  try {
    const cached = JSON.parse(sessionStorage.getItem(cacheKey) || "null");
    if (cached && Date.now() - cached.t < 10 * 60 * 1000) return { list: cached.list, live: true };
  } catch {}
  try {
    const res = await fetch(`https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=created`, {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!res.ok) throw new Error(res.status);
    const data = await res.json();
    const list = data.filter((r) => !r.fork && !r.archived && !EXCLUDE.has(r.name)).map(normalise).sort(sortProjects);
    sessionStorage.setItem(cacheKey, JSON.stringify({ t: Date.now(), list }));
    return { list, live: true };
  } catch {
    return { list: FALLBACK.map(normalise).sort(sortProjects), live: false };
  }
}

function sortProjects(a, b) {
  if (a.featured !== b.featured) return a.featured ? -1 : 1; // featured work first
  if (a.day != null && b.day != null) return b.day - a.day;
  return new Date(b.created) - new Date(a.created);
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function projectCard(p) {
  const color = LANG_COLORS[p.language] || "var(--muted)";
  const [g1, g2] = GRADIENTS[(p.day ?? p.name.length) % GRADIENTS.length];
  return `
  <article class="project reveal" data-lang="${escapeHtml(p.language)}" data-search="${escapeHtml((p.title + " " + p.summary + " " + p.topics.join(" ")).toLowerCase())}">
    <div class="project-thumb" style="background:linear-gradient(135deg, ${g1}, ${g2})">
      <span class="thumb-icon" aria-hidden="true">${p.icon}</span>
      <span class="thumb-title" aria-hidden="true">${escapeHtml(p.title)}</span>
      ${p.featured ? `<span class="day">FEATURED</span>` : p.day != null ? `<span class="day">DAY ${p.day}</span>` : ""}
    </div>
    <div class="project-body">
      <h3>${escapeHtml(p.title)}</h3>
      <p>${escapeHtml(p.summary)}</p>
      ${p.topics.length ? `<div class="chips">${p.topics.slice(0, 5).map((t) => `<span class="chip">${escapeHtml(t)}</span>`).join("")}</div>` : ""}
      <div class="project-meta">${p.language ? `<span class="lang-dot" style="background:${color}"></span>${escapeHtml(p.language)}` : ""}</div>
      <div class="project-links">
        ${p.live ? `<a class="primary" href="${escapeHtml(p.live)}" target="_blank" rel="noopener">Live demo ↗</a>` : ""}
        <a href="${p.code}" target="_blank" rel="noopener">Source code</a>
      </div>
    </div>
  </article>`;
}
