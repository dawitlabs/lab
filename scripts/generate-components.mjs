import { mkdirSync, writeFileSync, rmSync } from "node:fs";

const count = Number(process.argv[2] ?? 10000);

if (!Number.isSafeInteger(count) || count < 1 || count > 50000) {
  throw new Error("Invalid component count");
}

const dir = "src/generated";

rmSync(dir, { recursive: true, force: true });
mkdirSync(dir, { recursive: true });

const imports = [];
const components = [];

for (let i = 0; i < count; i++) {
  const name = `Component${i}`;

  writeFileSync(
    `${dir}/${name}.tsx`,
    `export default function ${name}() {
  return <div>Component ${i}</div>
}
`,
  );

  imports.push(`import ${name} from './${name}'`);
  components.push(name);
}

writeFileSync(
  `${dir}/index.ts`,
  `${imports.join("\n")}

export const components = [
  ${components.join(",\n  ")}
]
`,
);

console.log(`Generated ${count} React components`);
