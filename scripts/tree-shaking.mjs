import { rolldown } from "rolldown";
import { readFileSync, mkdirSync } from "node:fs";

mkdirSync("benchmarks/tree-shaking", {
  recursive: true,
});

for (const enabled of [true, false]) {
  const bundle = await rolldown({
    input: "experiments/tree-shaking/entry.ts",
    treeshake: enabled,
  });

  const file = `benchmarks/tree-shaking/${enabled ? "enabled" : "disabled"}.js`;

  try {
    await bundle.write({
      file,
      format: "esm",
    });

    const code = readFileSync(file, "utf8");

    console.log({
      treeShaking: enabled,
      bytes: Buffer.byteLength(code),
      usedFunctionRetained: code.includes("USED_FUNCTION_MARKER"),
      unusedFunctionRetained: code.includes("UNUSED_FUNCTION_MARKER"),
    });
  } finally {
    await bundle.close();
  }
}
