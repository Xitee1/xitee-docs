// Load the Giscus comments after a click on the button in the comments section
// (overrides/partials/comments.html). Nothing is requested from giscus.app before
// the click. The choice is not stored, it applies to the current page only.
// Also keeps the Giscus theme in sync with the color palette of the site.
(() => {
  const ORIGIN = "https://giscus.app";

  const container = document.querySelector(".giscus");
  if (container === null) return;
  const button = container.querySelector("button");
  const error = container.querySelector(".comments-notice__error");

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
    if (event.origin !== ORIGIN) return;
    window.removeEventListener("message", onMessage);
    sendTheme();
    new MutationObserver(sendTheme).observe(document.body, {
      attributeFilter: ["data-md-color-scheme"],
    });
  }
  window.addEventListener("message", onMessage);

  button.addEventListener("click", () => {
    button.disabled = true;
    error.hidden = true;
    const script = document.createElement("script");
    Object.assign(script.dataset, container.dataset, { theme: theme() });
    script.src = `${ORIGIN}/client.js`;
    script.crossOrigin = "anonymous";
    script.async = true;
    script.addEventListener("error", () => {
      script.remove();
      button.disabled = false;
      error.hidden = false;
    });
    document.head.append(script);
  });
})();
