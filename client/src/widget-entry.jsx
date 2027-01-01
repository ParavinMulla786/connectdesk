import React from "react";
import { createRoot } from "react-dom/client";

import ChatWidget from "./components/widget/ChatWidget";
import widgetStyles from "./components/widget/ChatWidget.css?inline";

const mount = ({ workspaceId, shadowRoot }) => {
  if (!workspaceId || !shadowRoot) {
    throw new Error(
      "ConnectDesk requires a workspaceId and ShadowRoot."
    );
  }

  if (shadowRoot.querySelector("[data-connectdesk-root]")) {
    return;
  }

  const style = document.createElement("style");
  style.textContent = widgetStyles;
  shadowRoot.appendChild(style);

  const mountNode = document.createElement("div");
  mountNode.setAttribute("data-connectdesk-root", "");
  shadowRoot.appendChild(mountNode);

  const root = createRoot(mountNode);

  root.render(
    React.createElement(ChatWidget, { workspaceId })
  );

  return {
    unmount() {
      root.unmount();
      style.remove();
      mountNode.remove();
    },
  };
};

window.ConnectDeskWidget = {
  mount,
};
