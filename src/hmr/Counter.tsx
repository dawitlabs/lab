import { useState } from "react";

export default function Counter() {
  const [count, setCount] = useState(0);

  return (
    <section>
      <h2>HMR Experiment V5</h2>

      <button onClick={() => setCount((c) => c + 1)}>Count: {count}</button>
    </section>
  );
}
