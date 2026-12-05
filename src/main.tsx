import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import { components } from "./generated";

function App() {
  const [count, setCount] = useState(0);

  return (
    <main>
      <h1> Engineering Lab</h1>
      <p>Phase 02: Build infrastructure</p>
      <p>Loaded modules: {components.length}</p>

      {components.slice(0, 20).map((Component, i) => (
        <Component key={i} />
      ))}
      <button onClick={() => setCount((c) => c + 1)}>Count: {count}</button>
    </main>
  );
}

const root = document.getElementById("root");

if (!root) {
  throw new Error("Root element not found");
}

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
