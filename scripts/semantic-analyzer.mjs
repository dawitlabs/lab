import { parseSync } from "oxc-parser";
import { readFileSync } from "node:fs";
import { Scope } from "../experiments/semantic-analysis/scope.mjs";

const file = process.argv[2];

if (!file) {
  throw new Error("Please provide a source file");
}

const source = readFileSync(file, "utf8");
const { program, errors } = parseSync(file, source);

if (errors.length) {
  console.error(errors);
  process.exit(1);
}

const scope = new Scope("global");

const diagnostics = [];
const references = new Map();

// Pass 1: Collect supported declarations.
for (const node of program.body) {
  if (node.type !== "VariableDeclaration") continue;

  for (const declaration of node.declarations) {
    if (declaration.id.type !== "Identifier") continue;

    const name = declaration.id.name;

    scope.declare(name, {
      start: declaration.id.start,
      end: declaration.id.end,
    });

    references.set(name, 0);
  }
}

// Pass 2: Discover identifier references.
function walk(node) {
  if (!node || typeof node !== "object") return;

  if (Array.isArray(node)) {
    for (const child of node) walk(child);
    return;
  }

  if (node.type === "VariableDeclarator") {
    walk(node.init);
    return;
  }

  if (node.type === "MemberExpression") {
    walk(node.object);

    if (node.computed) {
      walk(node.property);
    }

    return;
  }

  if (node.type === "Identifier") {
    const symbol = scope.resolve(node.name);

    if (symbol) {
      references.set(node.name, references.get(node.name) + 1);
    }

    return;
  }

  for (const value of Object.values(node)) {
    if (value && typeof value === "object") {
      walk(value);
    }
  }
}

walk(program);

// Pass 3: Generate diagnostics.
for (const [name, count] of references) {
  if (count === 0) {
    diagnostics.push({
      rule: "no-unused-variable",
      name,
      message: `${name} is declared but never used`,
    });
  }
}

console.log("\nSymbol references:");
console.table(
  [...references].map(([name, count]) => ({
    name,
    references: count,
  })),
);

console.log("\nDiagnostics:");
console.table(diagnostics);

if (diagnostics.length) {
  process.exitCode = 1;
}
