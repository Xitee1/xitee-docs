// Load the Giscus comments if they are allowed (javascripts/consent.js) and
// keep their theme in sync with the color palette of the site. The Giscus settings are
// data attributes in overrides/partials/comments.html. The placeholder behind the
// comments stays visible until Giscus has reported its height (data-comments-state).
(() => {
  if (!document.documentElement.matches('[data-consent~="comments"]')) return;

  const ORIGIN = "https://giscus.app";
  const section = document.querySelector(".comments");

  function theme() {
    return document.body.dataset.mdColorScheme === "slate" ? "transparent_dark" : "light";
  }

  function sendTheme() {
    const frame = document.querySelector(".giscus-frame");
    frame.contentWindow.postMessage({ giscus: { setConfig: { theme: theme() } } }, ORIGIN);
  }

  // The frame accepts messages once it has sent its first own message. The palette may
  // have been switched while the frame was loading, so the theme is sent right away.
  function onMessage(event) {
    if (event.origin !== ORIGIN || !event.data?.giscus?.resizeHeight) return;
    window.removeEventListener("message", onMessage);
    section.dataset.commentsState = "loaded";
    sendTheme();
    new MutationObserver(sendTheme).observe(document.body, {
      attributeFilter: ["data-md-color-scheme"],
    });
  }
  window.addEventListener("message", onMessage);

  const script = document.createElement("script");
  Object.assign(script.dataset, section.querySelector(".giscus").dataset, { theme: theme() });
  script.src = `${ORIGIN}/client.js`;
  script.crossOrigin = "anonymous";
  script.async = true;
  script.addEventListener("error", () => {
    section.dataset.commentsState = "error";
  });
  section.dataset.commentsState = "loading";
  document.head.append(script);
})();
