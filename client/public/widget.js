(function () {
  "use strict";

  const currentScript = document.currentScript;

  if (!currentScript) {
    console.error("[ConnectDesk] Cannot identify widget script.");
    return;
  }

  const workspaceId = currentScript.getAttribute("data-workspace");

  if (!workspaceId) {
    console.error("[ConnectDesk] Missing data-workspace attribute.");
    return;
  }

  if (window.__connectDeskLoaded) {
    console.warn("[ConnectDesk] Widget already loaded.");
    return;
  }

  window.__connectDeskLoaded = true;

  const host = document.createElement("div");
  host.id = "connectdesk-widget-host";

  Object.assign(host.style, {
    position: "fixed",
    bottom: "0",
    right: "0",
    zIndex: "2147483000",
    width: "0",
    height: "0"
  });

  document.body.appendChild(host);

  const shadowRoot = host.attachShadow({ mode: "open" });

  const bundleUrl = new URL(
    "connectdesk-widget.js",
    currentScript.src
  ).href;

  const script = document.createElement("script");
  script.src = bundleUrl;
  script.async = true;

  script.onload = function () {
    try {
      if (!window.ConnectDeskWidget) {
        throw new Error("Widget mount function not found.");
      }

      window.__connectDeskInstance =
        window.ConnectDeskWidget.mount({
          workspaceId,
          shadowRoot
        });
    } catch (error) {
      console.error("[ConnectDesk] Initialization failed:", error);
      host.remove();
      window.__connectDeskLoaded = false;
    }
  };

  script.onerror = function () {
    console.error("[ConnectDesk] Failed to load:", bundleUrl);
    host.remove();
    window.__connectDeskLoaded = false;
  };

  document.head.appendChild(script);
})();
