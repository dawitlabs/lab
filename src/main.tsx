import { StrictMode, Suspense, lazy, useState } from "react";

import type { ComponentType } from "react";
import { createRoot } from "react-dom/client";

const groups = import.meta.glob<{
  components: ComponentType[];
}>("./generated/groups/Group*.ts");

const ComponentGroup = lazy(async () => {
  const load = groups["./generated/groups/Group0.ts"];

  if (!load) {
    throw new Error("Component group not found");
  }

  const { components } = await load();

  return {
    default: function Group() {
      return (
        <>
          {components.slice(0, 20).map((Component, i) => (
            <Component key={i} />
          ))}
        </>
      );
    },
  };
});

function App() {
  const [count, setCount] = useState(0);

  return (
    <main>
      <h1>Linear Engineering Lab</h1>

      <p>Available groups: {Object.keys(groups).length}</p>

      <button onClick={() => setCount((c) => c + 1)}>Count: {count}</button>

      <Suspense fallback={<p>Loading...</p>}>
        <ComponentGroup />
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
