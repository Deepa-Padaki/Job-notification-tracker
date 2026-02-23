const COMPANIES = [
  "Infosys",
  "TCS",
  "Wipro",
  "Accenture",
  "Capgemini",
  "Cognizant",
  "IBM",
  "Oracle",
  "SAP",
  "Dell",
  "Amazon",
  "Flipkart",
  "Swiggy",
  "Razorpay",
  "PhonePe",
  "Paytm",
  "Zoho",
  "Freshworks",
  "Juspay",
  "CRED",
  "ClearPayroll",
  "BrightStack Labs",
  "NorthLoop Systems",
  "NimbusPay",
  "SaffronCloud",
];

const LOCATIONS = [
  "Bengaluru, Karnataka",
  "Hyderabad, Telangana",
  "Pune, Maharashtra",
  "Chennai, Tamil Nadu",
  "Gurugram, Haryana",
  "Mumbai, Maharashtra",
  "Noida, Uttar Pradesh",
  "Remote, India",
];

const MODES = ["Remote", "Hybrid", "Onsite"];

const EXPERIENCES = ["Fresher", "0-1", "1-3", "3-5"];

const SOURCES = ["LinkedIn", "Naukri", "Indeed"];

const SALARY_RANGES = [
  "3–5 LPA",
  "6–10 LPA",
  "10–18 LPA",
  "₹15k–₹40k/month Internship",
];

const BASE_ROLES = [
  {
    title: "SDE Intern",
    skills: ["Java", "Data Structures", "OOP"],
  },
  {
    title: "Graduate Engineer Trainee",
    skills: ["Problem Solving", "SQL", "Software Engineering"],
  },
  {
    title: "Junior Backend Developer",
    skills: ["Node.js", "REST APIs", "PostgreSQL"],
  },
  {
    title: "Frontend Intern",
    skills: ["React", "TypeScript", "CSS"],
  },
  {
    title: "QA Intern",
    skills: ["Test Cases", "JIRA", "Selenium"],
  },
  {
    title: "Data Analyst Intern",
    skills: ["Excel", "SQL", "Power BI"],
  },
  {
    title: "Java Developer (0-1)",
    skills: ["Java", "Spring Boot", "Microservices"],
  },
  {
    title: "Python Developer (Fresher)",
    skills: ["Python", "Django", "REST APIs"],
  },
  {
    title: "React Developer (1-3)",
    skills: ["React", "Hooks", "UI Development"],
  },
  {
    title: "Associate DevOps Engineer",
    skills: ["CI/CD", "Linux", "AWS"],
  },
  {
    title: "Associate Product Analyst",
    skills: ["SQL", "Experimentation", "Dashboards"],
  },
  {
    title: "Mobile App Developer Intern",
    skills: ["React Native", "JavaScript", "REST APIs"],
  },
  {
    title: "Platform Engineer Intern",
    skills: ["Kubernetes", "Monitoring", "Scripting"],
  },
  {
    title: "Security Analyst Intern",
    skills: ["Network Security", "Logs", "SIEM"],
  },
  {
    title: "Support Engineer (0-1)",
    skills: ["Troubleshooting", "SQL", "Customer Communication"],
  },
];

function buildDescription(company, title) {
  return [
    `${company} is hiring for a ${title} role as part of its India technology organisation.`,
    "You will work with a small, focused team, shipping changes in short, confident iterations.",
    "The environment is structured but calm, with an emphasis on clear documentation and reliable delivery.",
    "Mentorship and review cycles are baked into the workflow so you are never blocked alone.",
  ].join("\n");
}

const JOBS = (() => {
  const jobs = [];
  let idCounter = 1;
  for (let i = 0; i < BASE_ROLES.length; i++) {
    const base = BASE_ROLES[i];
    for (let v = 0; v < 4; v++) {
      const company = COMPANIES[(i + v) % COMPANIES.length];
      const location = LOCATIONS[(i + v) % LOCATIONS.length];
      const mode = MODES[(i + v) % MODES.length];
      const experience = EXPERIENCES[(i + v) % EXPERIENCES.length];
      const source = SOURCES[(i + v) % SOURCES.length];
      const salaryRange = SALARY_RANGES[(i + v) % SALARY_RANGES.length];
      const postedDaysAgo = (i * 4 + v) % 11; // 0–10

      const id = `job-${idCounter}`;
      idCounter += 1;

      const slugTitle = base.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

      const applyUrl = `https://jobs.example.in/apply/${company
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")}/${slugTitle}-${idCounter}`;

      jobs.push({
        id,
        title: base.title,
        company,
        location,
        mode,
        experience,
        skills: base.skills,
        source,
        postedDaysAgo,
        salaryRange,
        applyUrl,
        description: buildDescription(company, base.title),
      });
    }
  }
  return jobs.slice(0, 60);
})();

const ROUTES = {
  "/": {
    title: "Stop Missing The Right Jobs.",
    subtitle: "Precision-matched job discovery delivered daily at 9AM.",
  },
  "/dashboard": {
    title: "Dashboard",
    subtitle: "A calm view of opportunities based on your current filters.",
  },
  "/saved": {
    title: "Saved",
    subtitle: "Roles you have chosen to keep an eye on.",
  },
  "/digest": {
    title: "Digest",
    subtitle:
      "A daily summary of relevant roles will be available here in a later step.",
  },
  "/settings": {
    title: "Settings",
    subtitle: "Define the preferences that shape which opportunities you see.",
  },
  "/proof": {
    title: "Proof",
    subtitle:
      "A calm place to collect artifacts that show the system is doing its job.",
  },
};

const NOT_FOUND_ROUTE = {
  title: "Page Not Found",
  subtitle: "The page you are looking for does not exist.",
};

const STORAGE_KEY_SAVED = "jobNotificationTracker.savedJobs";
const STORAGE_KEY_PREFS = "jobTrackerPreferences";
const STORAGE_KEY_STATUS = "jobTrackerStatus";
const STORAGE_KEY_STATUS_HISTORY = "jobTrackerStatusHistory";
const DIGEST_KEY_PREFIX = "jobTrackerDigest_";

let savedJobIds = new Set();
let jobStatuses = {};
let statusHistory = [];

function getDefaultPreferences() {
  return {
    roleKeywordsRaw: "",
    preferredLocations: [],
    preferredModes: [],
    experienceLevel: "",
    skillsRaw: "",
    minMatchScore: 40,
  };
}

let preferences = getDefaultPreferences();
let hasStoredPreferences = false;

let filters = {
  keyword: "",
  location: "",
  mode: "",
  experience: "",
  source: "",
  sort: "latest",
  onlyMatches: false,
  status: "",
};

function loadSavedJobs() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_SAVED);
    if (!raw) {
      savedJobIds = new Set();
      return;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      savedJobIds = new Set(parsed);
    } else {
      savedJobIds = new Set();
    }
  } catch {
    savedJobIds = new Set();
  }
}

function persistSavedJobs() {
  try {
    window.localStorage.setItem(
      STORAGE_KEY_SAVED,
      JSON.stringify(Array.from(savedJobIds))
    );
  } catch {
    // Silent failure is acceptable for this UI shell.
  }
}

function saveJob(id) {
  if (!id) return;
  if (!savedJobIds.has(id)) {
    savedJobIds.add(id);
    persistSavedJobs();
  }
}

function loadJobStatuses() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_STATUS);
    if (!raw) {
      jobStatuses = {};
      return;
    }
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") {
      jobStatuses = parsed;
    } else {
      jobStatuses = {};
    }
  } catch {
    jobStatuses = {};
  }

  try {
    const rawHistory = window.localStorage.getItem(STORAGE_KEY_STATUS_HISTORY);
    if (!rawHistory) {
      statusHistory = [];
      return;
    }
    const parsedHistory = JSON.parse(rawHistory);
    if (Array.isArray(parsedHistory)) {
      statusHistory = parsedHistory;
    } else {
      statusHistory = [];
    }
  } catch {
    statusHistory = [];
  }
}

function persistJobStatuses() {
  try {
    window.localStorage.setItem(
      STORAGE_KEY_STATUS,
      JSON.stringify(jobStatuses)
    );
  } catch {
    // ignore
  }

  try {
    window.localStorage.setItem(
      STORAGE_KEY_STATUS_HISTORY,
      JSON.stringify(statusHistory)
    );
  } catch {
    // ignore
  }
}

function loadPreferences() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_PREFS);
    if (!raw) {
      preferences = getDefaultPreferences();
      hasStoredPreferences = false;
      return;
    }
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") {
      preferences = Object.assign(getDefaultPreferences(), parsed);
      hasStoredPreferences = true;
    } else {
      preferences = getDefaultPreferences();
      hasStoredPreferences = false;
    }
  } catch {
    preferences = getDefaultPreferences();
    hasStoredPreferences = false;
  }
}

function persistPreferences() {
  try {
    window.localStorage.setItem(
      STORAGE_KEY_PREFS,
      JSON.stringify(preferences)
    );
    hasStoredPreferences = true;
  } catch {
    // Silent failure is acceptable for this UI shell.
  }
}

function getCurrentRoute() {
  const hash = window.location.hash || "";
  const path = hash.replace(/^#/, "") || "/";
  return path;
}

function setActiveLink(path) {
  const links = document.querySelectorAll(".primary-nav__link");
  links.forEach((link) => {
    const route = link.getAttribute("data-route");
    if (route === path) {
      link.classList.add("primary-nav__link--active");
    } else {
      link.classList.remove("primary-nav__link--active");
    }
  });
}

function formatPostedDaysAgo(value) {
  if (value === 0) return "Today";
  if (value === 1) return "1 day ago";
  return `${value} days ago`;
}

function getJobStatus(jobId) {
  if (!jobId) return "Not Applied";
  const value = jobStatuses[jobId];
  if (!value) return "Not Applied";
  return value;
}

function parseCommaSeparated(value) {
  if (!value) return [];
  return value
    .split(",")
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean);
}

function computeMatchScore(job, prefs) {
  let score = 0;
  const roleKeywords = parseCommaSeparated(prefs.roleKeywordsRaw);
  const userSkills = parseCommaSeparated(prefs.skillsRaw);

  const titleLower = job.title.toLowerCase();
  const descLower = job.description.toLowerCase();

  if (roleKeywords.length) {
    const inTitle = roleKeywords.some((kw) => titleLower.includes(kw));
    if (inTitle) {
      score += 25;
    }

    const inDescription = roleKeywords.some((kw) => descLower.includes(kw));
    if (inDescription) {
      score += 15;
    }
  }

  if (prefs.preferredLocations && prefs.preferredLocations.length) {
    if (prefs.preferredLocations.includes(job.location)) {
      score += 15;
    }
  }

  if (prefs.preferredModes && prefs.preferredModes.length) {
    if (prefs.preferredModes.includes(job.mode)) {
      score += 10;
    }
  }

  if (prefs.experienceLevel) {
    if (prefs.experienceLevel === job.experience) {
      score += 10;
    }
  }

  if (userSkills.length && Array.isArray(job.skills)) {
    const jobSkillsLower = job.skills.map((s) => s.toLowerCase());
    const hasOverlap = userSkills.some((s) =>
      jobSkillsLower.some((js) => js.includes(s) || s.includes(js))
    );
    if (hasOverlap) {
      score += 15;
    }
  }

  if (job.postedDaysAgo <= 2) {
    score += 5;
  }

  if (job.source === "LinkedIn") {
    score += 5;
  }

  if (score > 100) {
    score = 100;
  }

  return score;
}

function extractSalaryValue(salaryRange) {
  if (!salaryRange) return 0;
  const matches = salaryRange.match(/(\d+)/g);
  if (!matches || !matches.length) return 0;
  const numbers = matches.map((n) => parseInt(n, 10)).filter((n) => !isNaN(n));
  if (!numbers.length) return 0;
  return Math.max(...numbers);
}

function getFilteredJobs() {
  const prefs = preferences || getDefaultPreferences();

  let results = JOBS.map((job) => {
    const matchScore = computeMatchScore(job, prefs);
    return Object.assign({}, job, { matchScore });
  });

  if (filters.keyword) {
    const kw = filters.keyword.toLowerCase();
    results = results.filter(
      (job) =>
        job.title.toLowerCase().includes(kw) ||
        job.company.toLowerCase().includes(kw)
    );
  }

  if (filters.location) {
    results = results.filter((job) => job.location === filters.location);
  }

  if (filters.mode) {
    results = results.filter((job) => job.mode === filters.mode);
  }

  if (filters.experience) {
    results = results.filter((job) => job.experience === filters.experience);
  }

  if (filters.source) {
    results = results.filter((job) => job.source === filters.source);
  }

  if (filters.onlyMatches && typeof prefs.minMatchScore === "number") {
    results = results.filter((job) => job.matchScore >= prefs.minMatchScore);
  }

  if (filters.status && filters.status !== "All") {
    results = results.filter((job) => getJobStatus(job.id) === filters.status);
  }

  if (filters.sort === "latest") {
    results.sort((a, b) => a.postedDaysAgo - b.postedDaysAgo);
  } else if (filters.sort === "match") {
    results.sort((a, b) => b.matchScore - a.matchScore);
  } else if (filters.sort === "salary") {
    results.sort(
      (a, b) =>
        extractSalaryValue(b.salaryRange) - extractSalaryValue(a.salaryRange)
    );
  } else if (filters.sort === "oldest") {
    results.sort((a, b) => b.postedDaysAgo - a.postedDaysAgo);
  }

  return results;
}

function renderFilterBar() {
  const parts = [];
  parts.push('<div class="filter-bar">');
  parts.push('  <div class="filter-bar__row">');
  parts.push(
    '    <div class="filter-bar__item filter-bar__item--wide"><label class="field__label" for="filter-keyword">Keyword</label><input id="filter-keyword" class="field__control" type="text" placeholder="Search by title or company" data-filter-field="keyword" /></div>'
  );
  parts.push(
    '    <div class="filter-bar__item"><label class="field__label" for="filter-location">Location</label><select id="filter-location" class="field__control" data-filter-field="location"><option value="">All</option>'
  );
  LOCATIONS.forEach((loc) => {
    parts.push(`<option value="${loc}">${loc}</option>`);
  });
  parts.push("    </select></div>");

  parts.push(
    '    <div class="filter-bar__item"><label class="field__label" for="filter-mode">Mode</label><select id="filter-mode" class="field__control" data-filter-field="mode"><option value="">All</option>'
  );
  MODES.forEach((m) => {
    parts.push(`<option value="${m}">${m}</option>`);
  });
  parts.push("    </select></div>");

  parts.push(
    '    <div class="filter-bar__item"><label class="field__label" for="filter-experience">Experience</label><select id="filter-experience" class="field__control" data-filter-field="experience"><option value="">All</option>'
  );
  EXPERIENCES.forEach((e) => {
    parts.push(`<option value="${e}">${e}</option>`);
  });
  parts.push("    </select></div>");

  parts.push(
    '    <div class="filter-bar__item"><label class="field__label" for="filter-source">Source</label><select id="filter-source" class="field__control" data-filter-field="source"><option value="">All</option>'
  );
  SOURCES.forEach((s) => {
    parts.push(`<option value="${s}">${s}</option>`);
  });
  parts.push("    </select></div>");

  parts.push(
    '    <div class="filter-bar__item"><label class="field__label" for="filter-status">Status</label><select id="filter-status" class="field__control" data-filter-field="status"><option value="">All</option><option value="Not Applied">Not Applied</option><option value="Applied">Applied</option><option value="Rejected">Rejected</option><option value="Selected">Selected</option></select></div>'
  );

  parts.push(
    '    <div class="filter-bar__item"><label class="field__label" for="filter-sort">Sort</label><select id="filter-sort" class="field__control" data-filter-field="sort"><option value="latest">Latest</option><option value="match">Match score</option><option value="salary">Salary</option><option value="oldest">Oldest</option></select></div>'
  );

  parts.push("  </div>");
  parts.push(
    '  <div class="filter-bar__footer"><label class="filter-toggle"><input type="checkbox" data-filter-field="onlyMatches" /><span class="filter-toggle__label">Show only jobs above my threshold</span></label></div>'
  );
  parts.push("</div>");

  return parts.join("");
}

function renderJobCards(container, jobs, options) {
  const { showSave } = options || { showSave: true };

  if (!jobs.length) {
    container.innerHTML =
      '<div class="state state--empty"><div class="state__title">No jobs match your search.</div><p class="state__body">Adjust your filters or clear them to see more roles.</p></div>';
    return;
  }

  const parts = [];
  jobs.forEach((job) => {
    const saved = savedJobIds.has(job.id);
    const score = typeof job.matchScore === "number" ? job.matchScore : 0;
    let scoreClass = "match-badge--low";
    if (score >= 80) {
      scoreClass = "match-badge--high";
    } else if (score >= 60) {
      scoreClass = "match-badge--medium";
    } else if (score >= 40) {
      scoreClass = "match-badge--neutral";
    }

    parts.push('<article class="job-card">');
    parts.push('  <header class="job-card__header">');
    parts.push(
      `    <h2 class="job-card__title">${job.title}</h2><div class="job-card__company">${job.company}</div>`
    );
    parts.push("  </header>");

    const statusText = getJobStatus(job.id);
    let statusClass = "status-pill--neutral";
    if (statusText === "Applied") {
      statusClass = "status-pill--applied";
    } else if (statusText === "Rejected") {
      statusClass = "status-pill--rejected";
    } else if (statusText === "Selected") {
      statusClass = "status-pill--selected";
    }

    parts.push('  <div class="job-card__meta">');
    parts.push(
      `    <div class="job-card__meta-item">${job.location} &middot; ${job.mode}</div>`
    );
    parts.push(
      `    <div class="job-card__meta-item">Experience: ${job.experience}</div>`
    );
    parts.push(
      `    <div class="job-card__meta-item">Salary: ${job.salaryRange}</div>`
    );
    parts.push(
      `    <div class="job-card__meta-item job-card__meta-item--right"><span class="match-badge ${scoreClass}">Match ${score}</span><span class="badge badge--source">${job.source}</span><span class="job-card__posted">${formatPostedDaysAgo(
        job.postedDaysAgo
      )}</span></div>`
    );
    parts.push("  </div>");

    parts.push('  <div class="job-card__status-row">');
    parts.push(
      `    <span class="status-pill ${statusClass}">Status: ${statusText}</span>`
    );
    parts.push('    <div class="job-card__status-actions">');
    ["Not Applied", "Applied", "Rejected", "Selected"].forEach((status) => {
      const isActive = status === statusText;
      parts.push(
        `      <button type="button" class="status-switch${
          isActive ? " status-switch--active" : ""
        }" data-job-status="${status}" data-job-id="${job.id}">${status}</button>`
      );
    });
    parts.push("    </div>");
    parts.push("  </div>");

    parts.push('  <div class="job-card__actions button-row">');
    parts.push(
      `    <button type="button" class="button button--secondary" data-job-action="view" data-job-id="${job.id}">View</button>`
    );
    if (showSave) {
      parts.push(
        `    <button type="button" class="button button--secondary" data-job-action="save" data-job-id="${job.id}"${
          saved ? " disabled" : ""
        }>${saved ? "Saved" : "Save"}</button>`
      );
    }
    parts.push(
      `    <button type="button" class="button button--primary" data-job-action="apply" data-job-id="${job.id}">Apply</button>`
    );
    parts.push("  </div>");

    parts.push("</article>");
  });

  container.innerHTML = parts.join("");
}

function openJobModal(job) {
  if (!job) return;

  const existing = document.querySelector(".modal-backdrop");
  if (existing) {
    existing.remove();
  }

  const backdrop = document.createElement("div");
  backdrop.className = "modal-backdrop";

  const modal = document.createElement("div");
  modal.className = "modal";

  const descriptionParagraphs = job.description
    .split("\n")
    .map(
      (line) =>
        `<p class="modal__body-text">${line.trim()}</p>`
    )
    .join("");

  modal.innerHTML = [
    '<div class="modal__header">',
    `  <h2 class="modal__title">${job.title}</h2>`,
    '  <button type="button" class="modal__close" data-modal-close>&times;</button>',
    "</div>",
    '<div class="modal__section">',
    `  <div class="modal__company">${job.company}</div>`,
    `  <div class="modal__meta">${job.location} &middot; ${job.mode} &middot; ${job.experience}</div>`,
    "</div>",
    '<div class="modal__section">',
    '  <h3 class="modal__section-title">Role overview</h3>',
    descriptionParagraphs,
    "</div>",
    '<div class="modal__section">',
    '  <h3 class="modal__section-title">Key skills</h3>',
    `  <ul class="modal__skills">${job.skills
      .map((s) => `<li class="modal__skill">${s}</li>`)
      .join("")}</ul>`,
    "</div>",
  ].join("");

  backdrop.appendChild(modal);
  document.body.appendChild(backdrop);
}

function closeJobModal() {
  const existing = document.querySelector(".modal-backdrop");
  if (existing) {
    existing.remove();
  }
}

function renderRoute(path) {
  const routeConfig = ROUTES[path] || NOT_FOUND_ROUTE;
  const titleEl = document.querySelector("[data-route-title]");
  const subtitleEl = document.querySelector("[data-route-subtitle]");
  const bodyEl = document.querySelector("[data-route-body]");

  if (!titleEl || !subtitleEl || !bodyEl) return;

  titleEl.textContent = routeConfig.title;
  subtitleEl.textContent = routeConfig.subtitle;

  if (ROUTES[path]) {
    if (path === "/") {
      setActiveLink(null);
    } else {
      setActiveLink(path);
    }
  } else {
    setActiveLink(null);
  }

  if (path === "/") {
    bodyEl.innerHTML = [
      '<div class="stack stack--md">',
      '  <p>',
      "    This is the calm starting point for configuring how job notifications should work for you. No data is loaded yet—only the structure of the product.",
      "  </p>",
      '  <div class="button-row">',
      '    <button type="button" class="button button--primary" data-route-target="/settings">',
      "      Start Tracking",
      "    </button>",
      "  </div>",
      "</div>",
    ].join("");
    return;
  }

  if (path === "/settings") {
    bodyEl.innerHTML = [
      '<div class="card">',
      '  <div class="card__body">',
      '    <div class="stack stack--md">',
      '      <div class="field">',
      '        <label class="field__label" for="settings-role-keywords">Role keywords</label>',
      '        <input id="settings-role-keywords" class="field__control" type="text" placeholder="e.g. SDE, Data Analyst, QA" />',
      "      </div>",
      '      <div class="field">',
      '        <label class="field__label" for="settings-preferred-locations">Preferred locations</label>',
      '        <select id="settings-preferred-locations" class="field__control" multiple size="4">',
      LOCATIONS.map(
        (loc) => `          <option value="${loc}">${loc}</option>`
      ).join(""),
      "        </select>",
      "      </div>",
      '      <div class="field">',
      '        <label class="field__label">Mode</label>',
      '        <div class="settings-modes">',
      MODES.map(
        (mode) =>
          `          <label class="checkbox"><input type="checkbox" value="${mode}" data-pref-mode /><span class="checkbox__label">${mode}</span></label>`
      ).join(""),
      "        </div>",
      "      </div>",
      '      <div class="field">',
      '        <label class="field__label" for="settings-experience-level">Experience level</label>',
      '        <select id="settings-experience-level" class="field__control">',
      '          <option value="">Any</option>',
      EXPERIENCES.map(
        (exp) => `          <option value="${exp}">${exp}</option>`
      ).join(""),
      "        </select>",
      "      </div>",
      '      <div class="field">',
      '        <label class="field__label" for="settings-skills">Skills</label>',
      '        <input id="settings-skills" class="field__control" type="text" placeholder="e.g. React, SQL, Java" />',
      "      </div>",
      '      <div class="field">',
      '        <label class="field__label" for="settings-min-score">Minimum match score</label>',
      '        <input id="settings-min-score" class="field__control" type="range" min="0" max="100" step="5" value="40" />',
      '        <p class="field__hint">Show only roles with a match score above <span data-min-score-value>40</span> when you enable the threshold toggle.</p>',
      "      </div>",
      '      <div class="button-row">',
      '        <button type="button" class="button button--primary" data-preferences-save>Save preferences</button>',
      "      </div>",
      "    </div>",
      "  </div>",
      "</div>",
    ].join("");
    applyPreferencesToForm();
    return;
  }

  if (path === "/dashboard") {
    const sections = [];
    if (!hasStoredPreferences) {
      sections.push(
        '<div class="banner banner--info">Set your preferences to activate intelligent matching.</div>'
      );
    }
    sections.push(renderFilterBar());
    sections.push('<div class="job-list" data-job-list></div>');
    bodyEl.innerHTML = sections.join("");
    const listEl = bodyEl.querySelector("[data-job-list]");
    if (listEl) {
      const jobs = getFilteredJobs();
      renderJobCards(listEl, jobs, { showSave: true });
    }
    return;
  }

  if (path === "/saved") {
    bodyEl.innerHTML =
      '<div class="stack stack--md"><p class="field__hint">Saved roles are stored locally in this browser only. Nothing is sent to a server.</p><div class="job-list" data-job-list></div></div>';
    const listEl = bodyEl.querySelector("[data-job-list]");
    if (!listEl) return;

    const saved = JOBS.filter((job) => savedJobIds.has(job.id));
    if (!saved.length) {
      listEl.innerHTML =
        '<div class="state state--empty"><div class="state__title">No saved roles yet</div><p class="state__body">Use the Save button on any card in the dashboard to keep an eye on roles that feel promising.</p></div>';
      return;
    }

    renderJobCards(listEl, saved, { showSave: false });
    return;
  }

  if (path === "/digest") {
    renderDigestRoute(bodyEl);
    return;
  }

  if (path === "/proof") {
    bodyEl.innerHTML = [
      '<div class="state state--empty">',
      '  <div class="state__title">Artifact collection area</div>',
      '  <p class="state__body">This space will eventually gather screenshots, metrics, and notes that demonstrate the system is behaving as intended.</p>',
      "</div>",
    ].join("");
    return;
  }

  bodyEl.innerHTML = [
    '<div class="state state--empty">',
    '  <div class="state__title">Page Not Found</div>',
    '  <p class="state__body">The page you are looking for does not exist.</p>',
    "</div>",
  ].join("");
}

function navigateTo(path) {
  const targetPath = path || "/";
  const current = getCurrentRoute();
  if (current === targetPath) {
    return;
  }

  window.location.hash = targetPath;
}

function setupFilters() {
  document.addEventListener("input", (event) => {
    if (event.target.id === "settings-min-score") {
      const value = parseInt(event.target.value, 10);
      const display = document.querySelector("[data-min-score-value]");
      if (display && !isNaN(value)) {
        display.textContent = String(value);
      }
      return;
    }

    const field = event.target.getAttribute("data-filter-field");
    if (field === "keyword") {
      filters.keyword = event.target.value || "";
      if (getCurrentRoute() === "/dashboard") {
        const listEl = document.querySelector("[data-job-list]");
        if (listEl) {
          renderJobCards(listEl, getFilteredJobs(), { showSave: true });
        }
      }
    }
  });

  document.addEventListener("change", (event) => {
    const field = event.target.getAttribute("data-filter-field");
    if (!field || field === "keyword") return;

    if (field === "onlyMatches") {
      filters.onlyMatches = !!event.target.checked;
    } else {
      filters[field] = event.target.value || "";
    }

    if (getCurrentRoute() === "/dashboard") {
      const listEl = document.querySelector("[data-job-list]");
      if (listEl) {
        renderJobCards(listEl, getFilteredJobs(), { showSave: true });
      }
    }
  });
}

function setupNavigation() {
  const nav = document.querySelector(".primary-nav");
  const toggle = document.querySelector(".primary-nav__toggle");
  const homeButton = document.querySelector("[data-nav-home]");

  document.addEventListener("click", (event) => {
    const modalClose = event.target.closest("[data-modal-close]");
    if (modalClose) {
      closeJobModal();
      return;
    }

    const backdrop = event.target.classList.contains("modal-backdrop")
      ? event.target
      : null;
    if (backdrop) {
      closeJobModal();
      return;
    }

    const cta = event.target.closest("[data-route-target]");
    if (cta) {
      const targetRoute = cta.getAttribute("data-route-target");
      if (targetRoute) {
        navigateTo(targetRoute);
      }
      return;
    }

    const prefSave = event.target.closest("[data-preferences-save]");
    if (prefSave) {
      preferences = readPreferencesFromForm();
      persistPreferences();
      if (getCurrentRoute() === "/dashboard") {
        const listEl = document.querySelector("[data-job-list]");
        if (listEl) {
          renderJobCards(listEl, getFilteredJobs(), { showSave: true });
        }
      }
      return;
    }

    const digestGenerate = event.target.closest("[data-digest-generate]");
    if (digestGenerate) {
      const bodyEl = document.querySelector("[data-route-body]");
      if (!bodyEl) return;
      const container = bodyEl.querySelector("[data-digest-container]");
      if (!container) return;

      if (!hasStoredPreferences) {
        container.innerHTML =
          '<div class="state state--empty"><div class="state__title">Preferences required</div><p class="state__body">Set preferences to generate a personalized digest.</p></div>';
        return;
      }

      const existing = loadTodayDigest();
      if (existing && Array.isArray(existing.jobIds)) {
        const jobs = existing.jobIds
          .map((id) => JOBS.find((j) => j.id === id))
          .filter(Boolean)
          .map((job) => ({
            ...job,
            matchScore: computeMatchScore(job, preferences),
          }));
        renderDigestInto(container, jobs);
      } else {
        const jobs = getDigestJobs();
        if (!jobs.length) {
          renderDigestInto(container, jobs);
        } else {
          saveTodayDigest(jobs.map((j) => j.id));
          renderDigestInto(container, jobs);
        }
      }
      return;
    }

    const digestCopy = event.target.closest("[data-digest-copy]");
    if (digestCopy) {
      if (!currentDigestText) return;
      try {
        const textarea = document.createElement("textarea");
        textarea.value = currentDigestText;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "absolute";
        textarea.style.left = "-9999px";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      } catch {
        // ignore
      }
      return;
    }

    const digestEmail = event.target.closest("[data-digest-email]");
    if (digestEmail) {
      if (!currentDigestText) return;
      const subject = encodeURIComponent("My 9AM Job Digest");
      const body = encodeURIComponent(currentDigestText);
      window.location.href = `mailto:?subject=${subject}&body=${body}`;
      return;
    }

    const jobActionEl = event.target.closest("[data-job-action]");
    if (jobActionEl) {
      const action = jobActionEl.getAttribute("data-job-action");
      const jobId = jobActionEl.getAttribute("data-job-id");
      const job = JOBS.find((j) => j.id === jobId);
      if (!job) return;

      if (action === "view") {
        openJobModal(job);
      } else if (action === "save") {
        saveJob(job.id);
        if (getCurrentRoute() === "/dashboard") {
          const listEl = document.querySelector("[data-job-list]");
          if (listEl) {
            renderJobCards(listEl, getFilteredJobs(), { showSave: true });
          }
        }
      } else if (action === "apply") {
        window.open(job.applyUrl, "_blank", "noopener");
      }
      return;
    }

    const statusButton = event.target.closest("[data-job-status]");
    if (statusButton) {
      const newStatus = statusButton.getAttribute("data-job-status");
      const jobId = statusButton.getAttribute("data-job-id");
      if (!jobId || !newStatus) return;

      const previous = getJobStatus(jobId);
      if (previous !== newStatus) {
        jobStatuses[jobId] = newStatus;
        if (newStatus === "Applied" || newStatus === "Rejected" || newStatus === "Selected") {
          statusHistory.push({
            jobId,
            status: newStatus,
            changedAt: new Date().toISOString(),
          });
        }
        persistJobStatuses();
        if (getCurrentRoute() === "/dashboard" || getCurrentRoute() === "/saved") {
          const listEl = document.querySelector("[data-job-list]");
          if (listEl) {
            const jobs =
              getCurrentRoute() === "/dashboard"
                ? getFilteredJobs()
                : JOBS.filter((job) => savedJobIds.has(job.id));
            renderJobCards(listEl, jobs, {
              showSave: getCurrentRoute() === "/dashboard",
            });
          }
        }
        if (newStatus === "Applied" || newStatus === "Rejected" || newStatus === "Selected") {
          showToast(`Status updated: ${newStatus}`);
        }
      }
      return;
    }

    const link = event.target.closest(".primary-nav__link");
    if (link) {
      event.preventDefault();
      const route = link.getAttribute("data-route");
      if (!route) return;
      navigateTo(route);

      if (nav && nav.classList.contains("primary-nav--open")) {
        nav.classList.remove("primary-nav--open");
        if (toggle) {
          toggle.setAttribute("aria-expanded", "false");
        }
      }
      return;
    }
  });

  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("primary-nav--open");
      toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });
  }

  if (homeButton) {
    homeButton.addEventListener("click", () => {
      navigateTo("/");
    });
  }
}

function readPreferencesFromForm() {
  const next = getDefaultPreferences();

  const roleInput = document.getElementById("settings-role-keywords");
  if (roleInput) {
    next.roleKeywordsRaw = roleInput.value || "";
  }

  const locationsSelect = document.getElementById(
    "settings-preferred-locations"
  );
  if (locationsSelect) {
    const selected = Array.from(locationsSelect.options)
      .filter((opt) => opt.selected && opt.value)
      .map((opt) => opt.value);
    next.preferredLocations = selected;
  }

  const modeCheckboxes = document.querySelectorAll("[data-pref-mode]");
  if (modeCheckboxes && modeCheckboxes.length) {
    const modes = Array.from(modeCheckboxes)
      .filter((cb) => cb.checked)
      .map((cb) => cb.value);
    next.preferredModes = modes;
  }

  const experienceSelect = document.getElementById(
    "settings-experience-level"
  );
  if (experienceSelect) {
    next.experienceLevel = experienceSelect.value || "";
  }

  const skillsInput = document.getElementById("settings-skills");
  if (skillsInput) {
    next.skillsRaw = skillsInput.value || "";
  }

  const minScoreInput = document.getElementById("settings-min-score");
  if (minScoreInput) {
    const raw = parseInt(minScoreInput.value, 10);
    if (!isNaN(raw)) {
      next.minMatchScore = Math.min(100, Math.max(0, raw));
    }
  }

  return next;
}

function applyPreferencesToForm() {
  const prefs = preferences || getDefaultPreferences();

  const roleInput = document.getElementById("settings-role-keywords");
  if (roleInput) {
    roleInput.value = prefs.roleKeywordsRaw || "";
  }

  const locationsSelect = document.getElementById(
    "settings-preferred-locations"
  );
  if (locationsSelect && Array.isArray(prefs.preferredLocations)) {
    Array.from(locationsSelect.options).forEach((opt) => {
      opt.selected = prefs.preferredLocations.includes(opt.value);
    });
  }

  const modeCheckboxes = document.querySelectorAll("[data-pref-mode]");
  if (modeCheckboxes && modeCheckboxes.length) {
    Array.from(modeCheckboxes).forEach((cb) => {
      cb.checked =
        Array.isArray(prefs.preferredModes) &&
        prefs.preferredModes.includes(cb.value);
    });
  }

  const experienceSelect = document.getElementById(
    "settings-experience-level"
  );
  if (experienceSelect) {
    experienceSelect.value = prefs.experienceLevel || "";
  }

  const skillsInput = document.getElementById("settings-skills");
  if (skillsInput) {
    skillsInput.value = prefs.skillsRaw || "";
  }

  const minScoreInput = document.getElementById("settings-min-score");
  const minScoreDisplay = document.querySelector("[data-min-score-value]");
  if (minScoreInput) {
    minScoreInput.value = String(prefs.minMatchScore);
  }
  if (minScoreDisplay) {
    minScoreDisplay.textContent = String(prefs.minMatchScore);
  }
}

let currentDigestText = "";
let toastTimeoutId = null;

function getTodayKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${DIGEST_KEY_PREFIX}${year}-${month}-${day}`;
}

function formatDateForDisplay() {
  const now = new Date();
  return now.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function loadTodayDigest() {
  try {
    const key = getTodayKey();
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.jobIds)) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function saveTodayDigest(jobIds) {
  try {
    const key = getTodayKey();
    const payload = {
      jobIds,
      createdAt: new Date().toISOString(),
    };
    window.localStorage.setItem(key, JSON.stringify(payload));
  } catch {
    // swallow
  }
}

function getDigestJobs() {
  const prefs = preferences || getDefaultPreferences();
  const scored = JOBS.map((job) => ({
    job,
    matchScore: computeMatchScore(job, prefs),
  }));

  const positive = scored.filter((item) => item.matchScore > 0);
  if (!positive.length) {
    return [];
  }

  positive.sort((a, b) => {
    if (b.matchScore !== a.matchScore) {
      return b.matchScore - a.matchScore;
    }
    return a.job.postedDaysAgo - b.job.postedDaysAgo;
  });

  return positive.slice(0, 10).map((item) => ({
    ...item.job,
    matchScore: item.matchScore,
  }));
}

function buildDigestText(jobs) {
  const lines = [];
  lines.push("Top 10 Jobs For You — 9AM Digest");
  lines.push(formatDateForDisplay());
  lines.push("");
  jobs.forEach((job, index) => {
    lines.push(
      `${index + 1}. ${job.title} at ${job.company} (${job.location}, ${job.experience}, Match ${job.matchScore})`
    );
    lines.push(`   Apply: ${job.applyUrl}`);
    lines.push("");
  });
  lines.push("This digest was generated based on your preferences.");
  lines.push("Demo Mode: Daily 9AM trigger simulated manually.");
  return lines.join("\n");
}

function renderDigestInto(container, digestJobs) {
  if (!digestJobs || !digestJobs.length) {
    container.innerHTML =
      '<div class="state state--empty"><div class="state__title">No matching roles today</div><p class="state__body">No roles match your criteria. Check again tomorrow.</p></div>';
    currentDigestText = "";
    const copyBtn = document.querySelector("[data-digest-copy]");
    const emailBtn = document.querySelector("[data-digest-email]");
    if (copyBtn) copyBtn.disabled = true;
    if (emailBtn) emailBtn.disabled = true;
    return;
  }

  currentDigestText = buildDigestText(digestJobs);

  const parts = [];
  parts.push('<div class="digest-card">');
  parts.push('  <header class="digest-card__header">');
  parts.push(
    '    <h2 class="digest-card__title">Top 10 Jobs For You — 9AM Digest</h2>'
  );
  parts.push(
    `    <p class="digest-card__subtitle">${formatDateForDisplay()}</p>`
  );
  parts.push("  </header>");
  parts.push('  <div class="digest-card__body">');
  parts.push('    <ol class="digest-jobs">');
  digestJobs.forEach((job) => {
    parts.push('      <li class="digest-job">');
    parts.push(
      `        <div class="digest-job__title">${job.title}</div><div class="digest-job__company">${job.company}</div>`
    );
    parts.push(
      `        <div class="digest-job__meta">${job.location} \u00b7 ${job.experience} \u00b7 Match ${job.matchScore}</div>`
    );
    parts.push(
      `        <div class="digest-job__actions"><button type="button" class="button button--primary" data-job-action="apply" data-job-id="${job.id}">Apply</button></div>`
    );
    parts.push("      </li>");
  });
  parts.push("    </ol>");
  parts.push("  </div>");
  parts.push(
    '  <footer class="digest-card__footer"><p class="digest-card__note">This digest was generated based on your preferences.</p><p class="digest-card__note digest-card__note--muted">Demo Mode: Daily 9AM trigger simulated manually.</p></footer>'
  );
  parts.push("</div>");

  container.innerHTML = parts.join("");

  const copyBtn = document.querySelector("[data-digest-copy]");
  const emailBtn = document.querySelector("[data-digest-email]");
  if (copyBtn) copyBtn.disabled = false;
  if (emailBtn) emailBtn.disabled = false;
}

function renderRecentStatusUpdates(rootEl) {
  const target = rootEl.querySelector("[data-digest-status]");
  if (!target) return;

  if (!statusHistory.length) {
    target.innerHTML =
      '<p class="field__hint">No recent status changes yet. As you mark jobs as Applied, Rejected, or Selected, they will appear here.</p>';
    return;
  }

  const sorted = statusHistory
    .slice()
    .sort((a, b) => new Date(b.changedAt) - new Date(a.changedAt))
    .slice(0, 10);

  const parts = [];
  parts.push('<ul class="digest-status__list">');
  sorted.forEach((entry) => {
    const job = JOBS.find((j) => j.id === entry.jobId);
    if (!job) {
      return;
    }
    const when = new Date(entry.changedAt).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
    parts.push('<li class="digest-status__item">');
    parts.push(
      `  <div class="digest-status__job">${job.title} at ${job.company}</div>`
    );
    parts.push(
      `  <div class="digest-status__meta">${entry.status} \u00b7 ${when}</div>`
    );
    parts.push("</li>");
  });
  parts.push("</ul>");

  target.innerHTML = parts.join("");
}

function showToast(message) {
  if (!message) return;
  if (toastTimeoutId) {
    clearTimeout(toastTimeoutId);
    toastTimeoutId = null;
  }

  let toast = document.querySelector(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.classList.add("toast--visible");

  toastTimeoutId = window.setTimeout(() => {
    toast.classList.remove("toast--visible");
    toastTimeoutId = null;
  }, 3000);
}

function renderDigestRoute(bodyEl) {
  const parts = [];
  parts.push('<div class="digest-shell">');
  parts.push('  <div class="digest-actions">');
  parts.push(
    '    <button type="button" class="button button--primary" data-digest-generate>Generate Today\'s 9AM Digest (Simulated)</button>'
  );
  parts.push(
    '    <button type="button" class="button button--secondary" data-digest-copy disabled>Copy Digest to Clipboard</button>'
  );
  parts.push(
    '    <button type="button" class="button button--secondary" data-digest-email disabled>Create Email Draft</button>'
  );
  parts.push("  </div>");
  parts.push('  <div class="digest-container" data-digest-container></div>');
  parts.push('  <section class="digest-status">');
  parts.push(
    '    <h3 class="digest-status__title">Recent Status Updates</h3>'
  );
  parts.push('    <div class="digest-status__body" data-digest-status></div>');
  parts.push("  </section>");
  parts.push("</div>");

  bodyEl.innerHTML = parts.join("");

  if (!hasStoredPreferences) {
    const container = bodyEl.querySelector("[data-digest-container]");
    if (container) {
      container.innerHTML =
        '<div class="state state--empty"><div class="state__title">Preferences required</div><p class="state__body">Set preferences to generate a personalized digest.</p></div>';
    }
    renderRecentStatusUpdates(bodyEl);
    return;
  }

  const todayDigest = loadTodayDigest();
  const container = bodyEl.querySelector("[data-digest-container]");
  if (!container) return;

  if (todayDigest && Array.isArray(todayDigest.jobIds)) {
    const jobs = todayDigest.jobIds
      .map((id) => JOBS.find((j) => j.id === id))
      .filter(Boolean)
      .map((job) => ({
        ...job,
        matchScore: computeMatchScore(job, preferences),
      }));
    renderDigestInto(container, jobs);
  } else {
    container.innerHTML =
      '<div class="state state--empty"><div class="state__title">No digest generated yet</div><p class="state__body">Use the button above to simulate today\'s 9AM digest based on your current preferences.</p></div>';
    currentDigestText = "";
  }

  renderRecentStatusUpdates(bodyEl);
}

window.addEventListener("hashchange", () => {
  const path = getCurrentRoute();
  renderRoute(path);
});

window.addEventListener("DOMContentLoaded", () => {
  loadSavedJobs();
  loadPreferences();
  loadJobStatuses();
  setupNavigation();
  setupFilters();
  const initialPath = getCurrentRoute();
  renderRoute(initialPath);
});
