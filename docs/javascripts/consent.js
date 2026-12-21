// Consent for external content, separately for each part:
// - comments: giscus.app, which also loads avatars and styles from GitHub
// - github: api.github.com, project cards and the repository data in the header
// - minecraft: api.mcstatus.io
// Loaded in the head, so the choice is known before the page is shown:
// - data-consent on <html> lists the allowed parts, for example "comments github".
//   Everything that loads external content checks it first.
// - data-consent-banner on <html> shows the banner (overrides/partials/consent-banner.html)
//   as "small" or "settings".
// The choice is stored where the theme expects it; the theme reads the key "github".
(() => {
  const PARTS = ["comments", "github", "minecraft"];

  const root = document.documentElement;
  const stored = __md_get("__consent");
  const allowed = PARTS.filter((part) => stored?.[part]);

  root.dataset.consent = allowed.join(" ");
  if (stored === null) root.dataset.consentBanner = "small";

  // Without consent, also remove the GitHub data kept for the browser session.
  // Otherwise the theme would still show it in the header.
  if (!allowed.includes("github")) {
    sessionStorage.removeItem(`${__md_scope.pathname}.__source`);
    sessionStorage.removeItem("home-projects");
  }

  // The page is reloaded only if external content has to be loaded or removed;
  // the browser keeps the scroll position
  function save(parts) {
    __md_set("__consent", Object.fromEntries(parts.map((part) => [part, true])));
    if (parts.join(" ") === root.dataset.consent) {
      delete root.dataset.consentBanner;
    } else {
      location.reload();
    }
  }

  function show(view) {
    root.dataset.consentBanner = view;
    document.querySelector(".consent-banner").focus();
  }

  const checkbox = (part) => document.querySelector(`.consent-banner input[name="${part}"]`);

  const actions = {
    accept: () => save(PARTS),
    reject: () => save([]),
    save: () => save(PARTS.filter((part) => checkbox(part).checked)),
    open: () => show("small"),
    settings: () => {
      for (const part of PARTS) checkbox(part).checked = allowed.includes(part);
      show("settings");
    },
  };

  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-consent-action]");
    if (button !== null) actions[button.dataset.consentAction]();
  });

  // Choice changed in another tab
  window.addEventListener("storage", (event) => {
    if (event.key === `${__md_scope.pathname}.__consent`) location.reload();
  });
})();
