import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import Counter from "./hmr/Counter";

const root = document.getElementById("root");

if (!root) {
  throw new Error("Root not found");
}

createRoot(root).render(
  <StrictMode>
    <Counter />
  </StrictMode>,
);
