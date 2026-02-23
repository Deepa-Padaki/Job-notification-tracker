const ROUTES = {
  "/": {
    title: "Overview",
    subtitle: "This section will be built in the next step.",
  },
  "/dashboard": {
    title: "Dashboard",
    subtitle: "This section will be built in the next step.",
  },
  "/saved": {
    title: "Saved",
    subtitle: "This section will be built in the next step.",
  },
  "/digest": {
    title: "Digest",
    subtitle: "This section will be built in the next step.",
  },
  "/settings": {
    title: "Settings",
    subtitle: "This section will be built in the next step.",
  },
  "/proof": {
    title: "Proof",
    subtitle: "This section will be built in the next step.",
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

  if (!titleEl || !subtitleEl) return;

  titleEl.textContent = routeConfig.title;
  subtitleEl.textContent = routeConfig.subtitle;

  if (ROUTES[path]) {
    setActiveLink(path === "/" ? "/dashboard" : path);
  } else {
    setActiveLink(null);
  }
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

