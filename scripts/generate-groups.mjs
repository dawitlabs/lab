import { readdirSync, mkdirSync, writeFileSync } from "node:fs";

const dir = "src/generated";
const groupSize = Number(process.argv[2] ?? 100);

if (!Number.isSafeInteger(groupSize) || groupSize < 1) {
  throw new Error("Invalid group size");
}

const files = readdirSync(dir)
  .filter((file) => /^Component\d+\.tsx$/.test(file))
  .sort((a, b) => Number(a.match(/\d+/)[0]) - Number(b.match(/\d+/)[0]));

mkdirSync(`${dir}/groups`, { recursive: true });

for (let i = 0; i < files.length; i += groupSize) {
  const group = files.slice(i, i + groupSize);

  const imports = group.map(
    (file, j) => `import C${j} from "../${file.replace(".tsx", "")}";`,
  );

  const exports = group.map((_, j) => `C${j}`);

  writeFileSync(
    `${dir}/groups/Group${i / groupSize}.ts`,
    `${imports.join("\n")}\n
export const components = [${exports.join(",")}];\n`,
  );
}

console.log(`Created ${Math.ceil(files.length / groupSize)} groups`);
