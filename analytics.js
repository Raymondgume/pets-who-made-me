/* The Pets Who Made Me - optional GA4 analytics */
(() => {
  "use strict";
  const ID = "G-QNYJBSCJ00";
  const KEY = "pets-analytics-choice-v1";
  const OFF = "ga-disable-" + ID;

  if (window.__petsAnalyticsReady) return;
  window.__petsAnalyticsReady = true;

  let choice = null, loaded = false;

  try {
    choice = localStorage.getItem(KEY);
  } catch (_) {}

  window[OFF] = true;

  const denied = {
    analytics_storage: "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied"
  };

  const page = {
    page_location: location.origin + "/",
    page_title: "The Pets Who Made Me",
    page_referrer: (() => {
      try {
        return document.referrer
          ? new URL(document.referrer).origin
          : "";
      } catch (_) {
        return "";
      }
    })()
  };

  function enable() {
    window[OFF] = false;

    if (loaded) {
      window.gtag("consent", "update", {
        ...denied,
        analytics_storage: "granted"
      });
      return;
    }

    loaded = true;
    window.dataLayer = window.dataLayer || [];

    window.gtag = function () {
      window.dataLayer.push(arguments);
    };

    window.gtag("consent", "default", denied);

    window.gtag("consent", "update", {
      ...denied,
      analytics_storage: "granted"
    });

    window.gtag("js", new Date());

    window.gtag("config", ID, {
      ...page,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      send_page_view: false
    });

    window.gtag("event", "page_view", {
      ...page,
      send_to: ID
    });

    const script = document.createElement("script");
    script.async = true;
    script.src =
      "https://www.googletagmanager.com/gtag/js?id=" + ID;
    document.head.appendChild(script);
  }

  function disable() {
    window[OFF] = true;

    if (loaded) {
      window.gtag("consent", "update", denied);
    }

    for (const cookie of document.cookie.split(";")) {
      const name = cookie.split("=")[0].trim();

      if (name === "_ga" || name.startsWith("_ga_")) {
        document.cookie =
          name + "=; Max-Age=0; Path=/; SameSite=Lax; Secure";

        document.cookie =
          name + "=; Max-Age=0; Path=/; Domain=" +
          location.hostname + "; SameSite=Lax; Secure";
      }
    }
  }

  const events = {
    start: "book_start_click",
    demo: "sample_click",
    addPet: "add_pet_click",
    addMemory: "add_memory_click",
    previewBtn: "preview_click",
    printBtn: "print_click",
    backup: "backup_click"
  };

  document.addEventListener("click", event => {
    const button = event.target.closest?.("button");
    const name = button && events[button.id];

    if (name && choice === "yes" && loaded && !window[OFF]) {
      window.gtag("event", name, {
        ...page,
        send_to: ID
      });
    }
  }, true);

  function setup() {
    const footer = document.querySelector("footer")
      || document.body;

    const note = [...footer.querySelectorAll("p")].find(p =>
      p.textContent.includes("No external services")
    );

    const disclosure =
      "Your pet photos and stories stay on your device " +
      "and are not included in our analytics events. " +
      "Optional Google Analytics measures site usage " +
      "and may use cookies and device or visit information.";

    if (note) {
      note.textContent = disclosure;
    } else {
      const p = document.createElement("p");
      p.textContent = disclosure;
      footer.appendChild(p);
    }

    const panel = document.createElement("aside");

    panel.id = "petsAnalyticsPanel";
    panel.setAttribute("aria-label", "Optional analytics");
    panel.hidden = choice === "yes" || choice === "no";

    panel.style.cssText =
      "position:fixed;bottom:14px;left:50%;" +
      "transform:translateX(-50%);z-index:100;" +
      "width:min(520px,calc(100% - 28px));" +
      "box-sizing:border-box;background:#fffdf9;" +
      "color:#382923;border:1px solid #d9c6bd;" +
      "border-radius:14px;box-shadow:0 6px 28px #38292326;" +
      "padding:16px;font:14px/1.5 system-ui,sans-serif;";

    panel.innerHTML =
      '<strong>Help us improve this free tool?</strong>' +
      '<p>Optional analytics measure feature usage, ' +
      'not your photos or stories. You can decline ' +
      'and still use the entire website.</p>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
      '<button type="button" class="secondary" ' +
      'id="petsAnalyticsNo">No thanks</button>' +
      '<button type="button" class="primary" ' +
      'id="petsAnalyticsYes">Allow analytics</button></div>' +
      '<p style="margin:8px 0 0">' +
      '<a href="https://policies.google.com/privacy" ' +
      'target="_blank" rel="noopener noreferrer" ' +
      'style="color:#743d35">Google privacy information</a></p>';

    const prefs = document.createElement("button");

    prefs.id = "petsAnalyticsPrefs";
    prefs.type = "button";
    prefs.textContent = "Analytics preferences";
    prefs.setAttribute("aria-controls", panel.id);
    prefs.setAttribute("aria-expanded", String(!panel.hidden));

    prefs.onclick = () => {
      panel.hidden = !panel.hidden;
      prefs.setAttribute(
        "aria-expanded",
        String(!panel.hidden)
      );
    };

    const style = document.createElement("style");

    style.textContent =
      "@media print{" +
      "#petsAnalyticsPanel,#petsAnalyticsPrefs" +
      "{display:none!important}}";

    document.head.appendChild(style);
    footer.appendChild(prefs);
    document.body.appendChild(panel);

    function choose(value) {
      choice = value;

      try {
        localStorage.setItem(KEY, value);
      } catch (_) {}

      if (value === "yes") {
        enable();
      } else {
        disable();
      }

      panel.hidden = true;
      prefs.setAttribute("aria-expanded", "false");
    }

    panel.querySelector("#petsAnalyticsYes").onclick =
      () => choose("yes");

    panel.querySelector("#petsAnalyticsNo").onclick =
      () => choose("no");

    if (choice === "yes") enable();
    else if (choice === "no") disable();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", setup, {
      once: true
    });
  } else {
    setup();
  }
})();
