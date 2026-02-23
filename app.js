const ROUTES = {
  "/": {
    title: "Stop Missing The Right Jobs.",
    subtitle: "Precision-matched job discovery delivered daily at 9AM.",
  },
  "/dashboard": {
    title: "Dashboard",
    subtitle: "No jobs yet. In the next step, you will load a realistic dataset.",
  },
  "/saved": {
    title: "Saved",
    subtitle: "Your saved roles will appear here once the data layer is connected.",
  },
  "/digest": {
    title: "Digest",
    subtitle: "A daily summary of relevant roles will be available here in a later step.",
  },
  "/settings": {
    title: "Settings",
    subtitle: "Define the preferences that shape which opportunities you see.",
  },
  "/proof": {
    title: "Proof",
    subtitle: "A calm place to collect artifacts that show the system is doing its job.",
  },
};

const NOT_FOUND_ROUTE = {
  title: "Page Not Found",
  subtitle: "The page you are looking for does not exist.",
};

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
      '        <input id="settings-role-keywords" class="field__control" type="text" placeholder="e.g. Product Manager, Data Analyst" />',
      "      </div>",
      '      <div class="field">',
      '        <label class="field__label" for="settings-locations">Preferred locations</label>',
      '        <input id="settings-locations" class="field__control" type="text" placeholder="e.g. London, Berlin, Remote within EU" />',
      "      </div>",
      '      <div class="field">',
      '        <label class="field__label" for="settings-mode">Mode</label>',
      '        <select id="settings-mode" class="field__control">',
      '          <option>Remote</option>',
      '          <option>Hybrid</option>',
      '          <option>Onsite</option>',
      "        </select>",
      "      </div>",
      '      <div class="field">',
      '        <label class="field__label" for="settings-experience">Experience level</label>',
      '        <select id="settings-experience" class="field__control">',
      '          <option>Entry</option>',
      '          <option>Mid</option>',
      '          <option>Senior</option>',
      '          <option>Leadership</option>',
      "        </select>",
      "      </div>",
      '      <p class="field__hint">These fields are placeholders only. No preferences are saved or processed yet.</p>',
      "    </div>",
      "  </div>",
      "</div>",
    ].join("");
    return;
  }

  if (path === "/dashboard") {
    bodyEl.innerHTML = [
      '<div class="state state--empty">',
      '  <div class="state__title">No jobs yet</div>',
      '  <p class="state__body">In the next step, you will load a realistic dataset and see how this dashboard responds.</p>',
      "</div>",
    ].join("");
    return;
  }

  if (path === "/saved") {
    bodyEl.innerHTML = [
      '<div class="state state--empty">',
      '  <div class="state__title">No saved roles yet</div>',
      '  <p class="state__body">Once the data layer is connected, you will be able to keep a quiet list of roles worth revisiting.</p>',
      '  <p class="state__body state__body--secondary">For now, this page only represents how the product will feel when that capability is in place.</p>',
      "</div>",
    ].join("");
    return;
  }

  if (path === "/digest") {
    bodyEl.innerHTML = [
      '<div class="state state--empty">',
      '  <div class="state__title">Daily digest coming soon</div>',
      '  <p class="state__body">A 9AM summary of relevant roles will eventually live here, keeping noise low and timing predictable.</p>',
      '  <p class="state__body state__body--secondary">This is a placeholder view only—no scheduling, sending, or data work has been added yet.</p>',
      "</div>",
    ].join("");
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

function setupNavigation() {
  const nav = document.querySelector(".primary-nav");
  const toggle = document.querySelector(".primary-nav__toggle");
  const homeButton = document.querySelector("[data-nav-home]");

  document.addEventListener("click", (event) => {
    const cta = event.target.closest("[data-route-target]");
    if (cta) {
      const targetRoute = cta.getAttribute("data-route-target");
      if (targetRoute) {
        navigateTo(targetRoute);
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

window.addEventListener("hashchange", () => {
  const path = getCurrentRoute();
  renderRoute(path);
});

window.addEventListener("DOMContentLoaded", () => {
  setupNavigation();
  const initialPath = getCurrentRoute();
  renderRoute(initialPath);
});

