import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { registerEmiCalculator } from "./web-component.jsx";
import "./index.css";

registerEmiCalculator();

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
