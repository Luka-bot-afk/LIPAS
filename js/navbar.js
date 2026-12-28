(function () {
  "use strict";
  const COPYRIGHT = "© 2026 LIPAS Research";
  try {
    const saved = localStorage.getItem("lipas-theme");
    document.documentElement.dataset.theme = saved === "light" ? "light" : "dark";
  } catch (_) {
    document.documentElement.dataset.theme = "dark";
  }
  if (!document.getElementById("lipas-ops-font")) {
    const font = document.createElement("link");
    font.id = "lipas-ops-font";
    font.rel = "stylesheet";
    font.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap";
    document.head.appendChild(font);
  }
  if (!document.getElementById("lipas-ops-skin")) {
    const skin = document.createElement("link");
    skin.id = "lipas-ops-skin";
    skin.rel = "stylesheet";
    skin.href = "styles/ops-console.css?v=13";
    document.head.appendChild(skin);
  }
  if (!document.getElementById("lipas-dash-skin")) {
    const dash = document.createElement("link");
    dash.id = "lipas-dash-skin";
    dash.rel = "stylesheet";
    dash.href = "styles/dash-skin.css?v=11";
    document.head.appendChild(dash);
  }
  if (!document.getElementById("lipas-page-fix")) {
    const fix = document.createElement("link");
    fix.id = "lipas-page-fix";
    fix.rel = "stylesheet";
    fix.href = "styles/page-fix.css?v=11";
    document.head.appendChild(fix);
  }
  if (!document.getElementById("lipas-simple-skin")) {
    const simple = document.createElement("link");
    simple.id = "lipas-simple-skin";
    simple.rel = "stylesheet";
    simple.href = "styles/simple.css?v=1";
    document.head.appendChild(simple);
  }
  function installChartSkin() {
    const Chart = window.Chart;
    if (!Chart || Chart.__lipasSkin) return;
    Chart.__lipasSkin = true;
    Chart.defaults.font.family = 'Inter, system-ui, sans-serif';
    Chart.defaults.elements.line.tension = 0.35;
    Chart.defaults.elements.line.borderWidth = 2;
    Chart.defaults.elements.point.radius = 0;
    Chart.defaults.elements.point.hoverRadius = 4;
    Chart.defaults.plugins.legend.labels.usePointStyle = true;
    Chart.register({
      id: "lipasIntel",
      beforeDatasetsDraw(chart) {
        const area = chart.chartArea;
        const y = chart.scales && (chart.scales.y || chart.scales.y1);
        if (!area || !y || !Number.isFinite(y.min) || !Number.isFinite(y.max) || y.min === y.max) return;
        const light = document.documentElement.dataset.theme === "light";
        const ctx = chart.ctx;
        const span = y.max - y.min;
        const caution = y.getPixelForValue(y.min + span * 0.62);
        const high = y.getPixelForValue(y.min + span * 0.82);
        ctx.save();
        ctx.fillStyle = light ? "rgba(31, 138, 86, 0.06)" : "rgba(62, 207, 142, 0.05)";
        ctx.fillRect(area.left, caution, area.right - area.left, area.bottom - caution);
        ctx.fillStyle = light ? "rgba(154, 107, 18, 0.08)" : "rgba(224, 177, 74, 0.07)";
        ctx.fillRect(area.left, high, area.right - area.left, caution - high);
        ctx.fillStyle = light ? "rgba(180, 35, 44, 0.08)" : "rgba(226, 91, 91, 0.08)";
        ctx.fillRect(area.left, area.top, area.right - area.left, high - area.top);
        ctx.restore();
      },
    });
  }
  installChartSkin();
  const ICO = {
    dash: '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="1.5" y="1.5" width="5.5" height="5.5" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.4"/><rect x="9" y="1.5" width="5.5" height="5.5" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.4"/><rect x="1.5" y="9" width="5.5" height="5.5" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.4"/><rect x="9" y="9" width="5.5" height="5.5" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>',
    mission: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 12.5 6.2 8.2 8.4 10.4 14 3.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M10.2 3.5H14V7.2" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
    globe: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.4"/><ellipse cx="8" cy="8" rx="2.6" ry="6" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M2.2 8h11.6M3.2 5.2h9.6M3.2 10.8h9.6" fill="none" stroke="currentColor" stroke-width="1.1"/></svg>',
    sun: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="2.4" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M8 1.6v1.8M8 12.6v1.8M1.6 8h1.8M12.6 8h1.8M3.4 3.4l1.3 1.3M11.3 11.3l1.3 1.3M12.6 3.4l-1.3 1.3M4.7 11.3l-1.3 1.3" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>',
    book: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 2.5h7.2A2.3 2.3 0 0 1 12.5 4.8V13.5H4.6A1.6 1.6 0 0 0 3 15V2.5Z" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M3 13.2h9.5" stroke="currentColor" stroke-width="1.3"/></svg>',
  };
  const FAMILIES = {
    moon: {
      label: "Moon",
      note: "Surface hazards & EVA",
      home: "doctype.html",
      links: [
        { id: "dashboard", href: "doctype.html", label: "Dashboard", icon: "dash" },
        { id: "globe", href: "cesium_map.html", label: "Globe", icon: "globe" },
        { id: "sources", href: "sources.html?app=moon", label: "Sources", icon: "book" },
      ],
    },
    mercury: {
      label: "Mercury",
      note: "Magnetosphere & solar wind",
      home: "index.html",
      links: [
        { id: "dashboard", href: "index.html", label: "Dashboard", icon: "dash" },
        { id: "globe", href: "mercury_globe.html", label: "Globe", icon: "globe" },
        { id: "sun", href: "sun_globe.html", label: "Sun", icon: "sun" },
        { id: "sources", href: "sources.html?app=mercury", label: "Sources", icon: "book" },
      ],
    },
    earth: {
      label: "Earth",
      note: "Launch, aurora & orbits",
      home: "earth.html",
      links: [
        { id: "dashboard", href: "earth.html", label: "Dashboard", icon: "dash" },
        { id: "mission", href: "earth_mission.html", label: "Mission", icon: "mission" },
        { id: "globe", href: "earth_globe.html", label: "Globe", icon: "globe" },
        { id: "sources", href: "sources.html?app=earth", label: "Sources", icon: "book" },
      ],
    },
  };
  function pageFile() {
    return (location.pathname.split("/").pop() || "").toLowerCase();
  }
  function currentFamily() {
    const file = pageFile();
    const app = new URLSearchParams(location.search).get("app");
    if (app === "moon" || app === "mercury" || app === "earth") {
      try { sessionStorage.setItem("lipas-family", app); } catch (_) {}
      return app;
    }
    if (file.includes("earth") || document.body?.dataset?.app === "earth" || document.body?.classList.contains("earth-mode")) {
      return "earth";
    }
    if (
      document.body?.dataset?.app === "mercury" ||
      document.body?.classList.contains("mercury-mode") ||
      file.includes("mercury") ||
      file.includes("sun_globe") ||
      file === "index.html"
    ) {
      return "mercury";
    }
    let family = "";
    try { family = sessionStorage.getItem("lipas-family") || ""; } catch (_) {}
    if ((file.includes("sources") || file.includes("landing") || file === "") && FAMILIES[family]) return family;
    return "moon";
  }
  function detectActive() {
    const file = pageFile() || "landing.html";
    if (file.includes("sun_globe") || file === "sun.html") return "sun";
    if (file.includes("globe") || file.includes("cesium")) return "globe";
    if (file.includes("mission")) return "mission";
    if (file.includes("doctype") || file.includes("dashboard") || file === "index.html" || file === "earth.html") return "dashboard";
    if (file.includes("sources")) return "sources";
    return "";
  }
  function buildNav(active) {
    const familyId = currentFamily();
    const family = FAMILIES[familyId];
    const links = family.links.map((p) => {
      const on = p.id === active;
      return `<a href="${p.href}" class="${on ? "active" : ""}"${on ? ' aria-current="page"' : ""}>${ICO[p.icon] || ""}${p.label}</a>`;
    }).join("");
    const worlds = Object.keys(FAMILIES).map((id) => {
      const f = FAMILIES[id];
      const on = id === familyId && pageFile() !== "landing.html" && pageFile() !== "";
      return `<a href="${f.home}" data-family="${id}"${on ? ' aria-current="true"' : ""}><span><strong>${f.label}</strong><small>${f.note}</small></span></a>`;
    }).join("");
    const light = document.documentElement.dataset.theme === "light";
    const split = document.documentElement.classList.contains("lipas-split-embed");
    return `
<nav class="topnav" id="lipasTopnav" aria-label="Primary">
  <div class="ops-switch" id="lipasOps">
    <button type="button" class="brand-mark" id="lipasOpsBtn" aria-haspopup="listbox" aria-expanded="false" aria-controls="lipasOpsMenu">
      LIPAS
    </button>
    <button type="button" class="theme-toggle" id="lipasTheme" aria-pressed="${light ? "true" : "false"}" aria-label="${light ? "Switch to dark theme" : "Switch to light theme"}">
      <svg class="ico-sun" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="2.3" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M8 1.5v1.7M8 12.8v1.7M1.5 8h1.7M12.8 8h1.7M3.3 3.3l1.2 1.2M11.5 11.5l1.2 1.2M12.7 3.3l-1.2 1.2M4.5 11.5l-1.2 1.2" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>
      <svg class="ico-moon" viewBox="0 0 16 16" aria-hidden="true"><path d="M10.2 2.2A5.6 5.6 0 1 0 13.8 9 4.4 4.4 0 0 1 10.2 2.2Z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>
    </button>
    <div class="ops-menu" id="lipasOpsMenu" role="listbox" hidden>
      <a href="landing.html"><span><strong>Home</strong><small>Back to the landing</small></span></a>
      ${worlds}
    </div>
  </div>
  ${split ? "" : `<div class="nav-links">${links}</div>`}
</nav>`;
  }
  function mountNav() {
    const familyId = currentFamily();
    try { sessionStorage.setItem("lipas-family", familyId); } catch (_) {}
    document.body.dataset.family = familyId;
    document.body.classList.toggle("mercury-mode", familyId === "mercury");
    document.body.classList.toggle("earth-mode", familyId === "earth");
    if (familyId === "mercury" && !document.body.dataset.app) document.body.dataset.app = "mercury";
    if (familyId === "earth" && !document.body.dataset.app) document.body.dataset.app = "earth";
    const host = document.getElementById("lipas-topnav");
    const active = (host && host.dataset.active) || detectActive();
    const html = buildNav(active === "home" ? "" : active);
    if (host) {
      host.outerHTML = html.trim();
    } else if (!document.getElementById("lipasTopnav") && !document.querySelector("nav.topnav")) {
      document.body.insertAdjacentHTML("afterbegin", html);
    } else {
      const existing = document.querySelector("nav.topnav");
      if (existing && !existing.id) {
        existing.id = "lipasTopnav";
        existing.querySelectorAll("a").forEach((a) => {
          const href = (a.getAttribute("href") || "").toLowerCase();
          a.classList.toggle(
            "active",
            (active === "dashboard" && href.includes("doctype")) ||
              (active === "mission" && href.includes("mission")) ||
              (active === "globe" && href.includes("cesium")) ||
              (active === "sources" && href.includes("sources"))
          );
        });
      }
    }
    const ops = document.getElementById("lipasOps");
    const opsBtn = document.getElementById("lipasOpsBtn");
    const opsMenu = document.getElementById("lipasOpsMenu");
    if (opsBtn && document.documentElement.classList.contains("lipas-split-embed") && window.parent !== window) {
      opsBtn.removeAttribute("aria-haspopup");
      opsBtn.removeAttribute("aria-expanded");
      opsBtn.removeAttribute("aria-controls");
      opsBtn.title = "LIPAS home";
      opsBtn.addEventListener("click", () => window.parent.postMessage({ type: "lipas-home" }, location.origin));
    } else if (ops && opsBtn && opsMenu) {
      opsBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const open = ops.classList.toggle("open");
        opsMenu.hidden = !open;
        opsBtn.setAttribute("aria-expanded", open ? "true" : "false");
      });
      document.addEventListener("click", (e) => {
        if (!ops.contains(e.target)) {
          ops.classList.remove("open");
          opsMenu.hidden = true;
          opsBtn.setAttribute("aria-expanded", "false");
        }
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          ops.classList.remove("open");
          opsMenu.hidden = true;
          opsBtn.setAttribute("aria-expanded", "false");
        }
      });
    }
    const themeBtn = document.getElementById("lipasTheme");
    if (themeBtn) {
      themeBtn.addEventListener("click", () => {
        const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
        document.documentElement.dataset.theme = next;
        try { localStorage.setItem("lipas-theme", next); } catch (_) {}
        themeBtn.setAttribute("aria-pressed", next === "light" ? "true" : "false");
        themeBtn.setAttribute("aria-label", next === "light" ? "Switch to dark theme" : "Switch to light theme");
        window.dispatchEvent(new CustomEvent("lipas-theme-change", { detail: next }));
        if (window.parent !== window) window.parent.postMessage({ type: "lipas-theme", theme: next }, location.origin);
      });
    }
  }
  function mountCopyright() {
    document.querySelectorAll(".lipas-copyright").forEach((el) => {
      el.textContent = COPYRIGHT;
    });
    if (!document.querySelector(".lipas-copyright")) {
      const credit = [...document.querySelectorAll("footer .footer > div, footer.footer > div, .footer > div")].find(
        (n) => /©/.test(n.textContent || "")
      );
      if (credit) {
        credit.classList.add("lipas-copyright");
        credit.textContent = COPYRIGHT;
      } else {
        const footer = document.createElement("footer");
        footer.className = "lipas-site-footer";
        if (document.getElementById("cesiumContainer") || document.body.classList.contains("sun-globe")) {
          footer.classList.add("lipas-site-footer--overlay");
        }
        footer.innerHTML = `<p class="lipas-copyright">${COPYRIGHT}</p>`;
        document.body.appendChild(footer);
      }
    }
    if (!document.querySelector('meta[name="author"]')) {
      const author = document.createElement("meta");
      author.name = "author";
      author.content = "Luka Takki";
      document.head.appendChild(author);
    }
    if (!document.querySelector('meta[name="copyright"]')) {
      const copy = document.createElement("meta");
      copy.name = "copyright";
      copy.content = COPYRIGHT;
      document.head.appendChild(copy);
    }
  }
  function boot() {
    installChartSkin();
    mountNav();
    mountCopyright();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
