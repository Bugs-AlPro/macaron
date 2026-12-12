(() => {
  "use strict";
  const CONSENT_KEY = "macaron-cookie-consent-v1";
  const CONSENT_VERSION = 1;
  const CONSENT_MAX_AGE = 180 * 24 * 60 * 60 * 1000;
  const GOOGLE_TAG_ID = "G-GH6SCG1VL8";
  const META_PIXEL_ID = "1138973390049442";
  const dialog = document.getElementById("cookieBox");
  if (!dialog) return;
  const analyticsToggle = dialog.querySelector(
    '[data-consent-category="analytics"]',
  );
  const marketingToggle = dialog.querySelector(
    '[data-consent-category="marketing"]',
  );
  const acceptButton = dialog.querySelector("[data-consent-accept]");
  const rejectButton = dialog.querySelector("[data-consent-reject]");
  const saveButton = dialog.querySelector("[data-consent-save]");
  const closeButton = dialog.querySelector("[data-consent-close]");
  const privacyLink = dialog.querySelector(".cookie__privacy-link");
  const settingsButtons = document.querySelectorAll("[data-cookie-settings]");
  let currentConsent = readConsent();
  function readConsent() {
    try {
      const value = JSON.parse(localStorage.getItem(CONSENT_KEY));
      if (
        !value ||
        value.version !== CONSENT_VERSION ||
        value.expiresAt <= Date.now()
      ) {
        localStorage.removeItem(CONSENT_KEY);
        return null;
      }
      return {
        analytics: value.analytics === true,
        marketing: value.marketing === true,
        expiresAt: value.expiresAt,
      };
    } catch (_error) {
      return null;
    }
  }
  function setToggles(consent) {
    analyticsToggle.checked = consent?.analytics === true;
    marketingToggle.checked = consent?.marketing === true;
    const allAccepted =
      consent?.analytics === true && consent?.marketing === true;
    const allRejected =
      consent?.analytics !== true && consent?.marketing !== true;
    acceptButton.classList.toggle("cookie__btn--selected", allAccepted);
    rejectButton.classList.toggle(
      "cookie__btn--selected",
      allRejected && consent !== null,
    );
    acceptButton.setAttribute("aria-pressed", String(allAccepted));
    rejectButton.setAttribute(
      "aria-pressed",
      String(allRejected && consent !== null),
    );
  }
  function openDialog(asSettings) {
    setToggles(currentConsent);
    closeButton.hidden = !asSettings;
    if (dialog.open) dialog.close();
    if (asSettings && typeof dialog.showModal === "function") {
      dialog.showModal();
    } else if (typeof dialog.show === "function") {
      dialog.show();
    } else {
      dialog.setAttribute("open", "");
    }
  }
  function saveConsent(analytics, marketing) {
    const previous = currentConsent;
    const next = {
      version: CONSENT_VERSION,
      analytics: analytics === true,
      marketing: marketing === true,
      savedAt: new Date().toISOString(),
      expiresAt: Date.now() + CONSENT_MAX_AGE,
    };
    currentConsent = next;
    try {
      localStorage.setItem(CONSENT_KEY, JSON.stringify(next));
    } catch (_error) {
      // Apply the choice for this page even when browser storage is unavailable.
    }
    setToggles(next);
    const revokedPreviouslyGrantedCategory =
      previous &&
      ((previous.analytics && !next.analytics) ||
        (previous.marketing && !next.marketing));
    if (revokedPreviouslyGrantedCategory) {
      if (window.fbq && !next.marketing) window.fbq("consent", "revoke");
      if (!next.analytics) window["ga-disable-" + GOOGLE_TAG_ID] = true;
      clearAnalyticsCookies();
      dialog.close();
      window.location.reload();
      return;
    }
    applyConsent(next);
    dialog.close();
  }
  function applyConsent(consent) {
    if (consent?.analytics) loadGoogleAnalytics();
    if (consent?.marketing) loadMetaPixel();
  }
  function loadGoogleAnalytics() {
    if (window.__macaronGoogleAnalyticsLoaded) return;
    window.__macaronGoogleAnalyticsLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag =
      window.gtag ||
      function () {
        window.dataLayer.push(arguments);
      };
    window.gtag("consent", "default", {
      ad_storage: "denied",
      analytics_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
    window.gtag("consent", "update", { analytics_storage: "granted" });
    window.gtag("js", new Date());
    window.gtag("config", GOOGLE_TAG_ID);
    const script = document.createElement("script");
    script.async = true;
    script.src =
      "https://www.googletagmanager.com/gtag/js?id=" +
      encodeURIComponent(GOOGLE_TAG_ID);
    document.head.appendChild(script);
  }
  function loadMetaPixel() {
    if (window.__macaronMetaPixelLoaded) return;
    window.__macaronMetaPixelLoaded = true;
    (function (f, b, e, v, n, t, s) {
      if (f.fbq) return;
      n = f.fbq = function () {
        n.callMethod
          ? n.callMethod.apply(n, arguments)
          : n.queue.push(arguments);
      };
      if (!f._fbq) f._fbq = n;
      n.push = n;
      n.loaded = true;
      n.version = "2.0";
      n.queue = [];
      t = b.createElement(e);
      t.async = true;
      t.src = v;
      s = b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t, s);
    })(
      window,
      document,
      "script",
      "https://connect.facebook.net/en_US/fbevents.js",
    );
    window.fbq("consent", "revoke");
    window.fbq("init", META_PIXEL_ID, {
      autoConfig: true,
      domain: "macaron-by-elena.com",
    });
    window.fbq("consent", "grant");
    window.fbq("track", "PageView");
  }
  function clearAnalyticsCookies() {
    ["_ga", "_gid", "_gat", "_fbp", "_fbc"].forEach((name) => {
      document.cookie = name + "=; Max-Age=0; path=/; SameSite=Lax";
      const parts = location.hostname.split(".");
      for (let index = 0; index < parts.length - 1; index += 1) {
        const domain = "." + parts.slice(index).join(".");
        document.cookie =
          name + "=; Max-Age=0; path=/; domain=" + domain + "; SameSite=Lax";
      }
    });
  }
  acceptButton.addEventListener("click", () => saveConsent(true, true));
  rejectButton.addEventListener("click", () => saveConsent(false, false));
  saveButton.addEventListener("click", () =>
    saveConsent(analyticsToggle.checked, marketingToggle.checked),
  );
  closeButton.addEventListener("click", () => dialog.close());
  privacyLink.addEventListener("click", (event) => {
    event.preventDefault();
    dialog.close();
    const privacyDetails = document.getElementById("privacy-policy");
    if (privacyDetails) {
      privacyDetails.open = true;
      privacyDetails.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
  settingsButtons.forEach((button) =>
    button.addEventListener("click", () => openDialog(true)),
  );
  setToggles(currentConsent);
  if (currentConsent) {
    closeButton.hidden = true;
    applyConsent(currentConsent);
  } else if (dialog.dataset.cookiePrompt === "true") {
    openDialog(false);
  }
})();
