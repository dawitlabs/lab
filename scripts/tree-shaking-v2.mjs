import { rolldown } from "rolldown";
import { mkdirSync, writeFileSync } from "node:fs";

mkdirSync("benchmarks/tree-shaking-v2", {
  recursive: true,
});

for (const enabled of [true, false]) {
  const bundle = await rolldown({
    input: "experiments/tree-shaking-js/entry.js",
    treeshake: enabled,
  });

  try {
    const { output } = await bundle.generate({
      format: "esm",
      minify: false,
    });

    const chunk = output.find((item) => item.type === "chunk");

    if (!chunk) {
      throw new Error("No output chunk");
    }

    const code = chunk.code;

    writeFileSync(`benchmarks/tree-shaking-v2/${enabled}.js`, code);

    console.log({
      treeShaking: enabled,
      bytes: Buffer.byteLength(code),
      active: code.includes("ACTIVE_MARKER"),
      dead: code.includes("DEAD_MARKER"),
      sideEffect: code.includes("SIDE_EFFECT_MARKER"),
    });
  } finally {
    await bundle.close();
  }
}
