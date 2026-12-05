import { StrictMode, Suspense, lazy, useState } from "react";

import type { ComponentType } from "react";
import { createRoot } from "react-dom/client";

const modules = import.meta.glob<{
  default: ComponentType;
}>("./generated/Component*.tsx");

const components = Array.from({ length: 20 }, (_, i) => {
  const loader = modules[`./generated/Component${i}.tsx`];

  if (!loader) {
    throw new Error(`Missing component ${i}`);
  }

  return lazy(loader);
});

function App() {
  const [count, setCount] = useState(0);

  return (
    <main>
      <h1>Linear Engineering Lab</h1>

      <p>Available modules: {Object.keys(modules).length}</p>

      <button onClick={() => setCount((c) => c + 1)}>Count: {count}</button>

      <Suspense fallback={<p>Loading...</p>}>
        {components.map((Component, i) => (
          <Component key={i} />
        ))}
      </Suspense>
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
