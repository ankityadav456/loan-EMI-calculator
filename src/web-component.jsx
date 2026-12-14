import React from "react";
import { createRoot } from "react-dom/client";
import EmiCalculator from "./pages/EmiCalculator.jsx";
import styles from "./index.css?inline";

class EmiCalculatorElement extends HTMLElement {
  static get observedAttributes() {
    return ["default-amount", "default-rate", "default-tenure", "default-tenure-unit"];
  }

  constructor() {
    super();
    this._root = null;
    this._mountPoint = null;
  }

  connectedCallback() {
    if (!this.shadowRoot) {
      const shadow = this.attachShadow({ mode: "open" });
      const styleEl = document.createElement("style");
      styleEl.textContent = styles;
      this._mountPoint = document.createElement("div");
      shadow.append(styleEl, this._mountPoint);
    }

    if (!this._root) {
      this._root = createRoot(this._mountPoint);
    }
    this.render();
  }

  attributeChangedCallback() {
    if (this._root) {
      this.render();
    }
  }

  disconnectedCallback() {
    if (this._root) {
      this._root.unmount();
      this._root = null;
    }
  }

  render() {
    const defaultAmount = this.getAttribute("default-amount") || "500000";
    const defaultRate = this.getAttribute("default-rate") || "9.5";
    const defaultTenure = this.getAttribute("default-tenure") || "5";
    const defaultTenureUnit = this.getAttribute("default-tenure-unit") || "years";

    this._root.render(
      <React.StrictMode>
        <EmiCalculator
          defaultAmount={defaultAmount}
          defaultRate={defaultRate}
          defaultTenure={defaultTenure}
          defaultTenureUnit={defaultTenureUnit}
        />
      </React.StrictMode>
    );
  }
}

export function registerEmiCalculator(tagName = "emi-calculator") {
  if (typeof window !== "undefined" && "customElements" in window) {
    if (!customElements.get(tagName)) {
      customElements.define(tagName, EmiCalculatorElement);
    }
  }
}
