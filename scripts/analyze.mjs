import { parseSync } from "oxc-parser";
import { readFileSync } from "node:fs";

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

const stats = {
  nodes: 0,
  functions: 0,
  variables: 0,
  imports: 0,
  exports: 0,
  calls: 0,
};

const diagnostics = [];

function walk(node) {
  if (!node || typeof node !== "object") return;

  if (Array.isArray(node)) {
    for (const child of node) walk(child);
    return;
  }

  switch (node.type) {
    case "FunctionDeclaration":
      stats.functions++;
      break;

    case "VariableDeclarator":
      stats.variables++;
      break;

    case "ImportDeclaration":
      stats.imports++;
      break;

    case "ExportNamedDeclaration":
    case "ExportDefaultDeclaration":
    case "ExportAllDeclaration":
      stats.exports++;
      break;

    case "DebuggerStatement":
      diagnostics.push({
        rule: "no-debugger",
        start: node.start,
        end: node.end,
      });
      break;

    case "CallExpression":
      stats.calls++;

      if (
        node.callee.type === "MemberExpression" &&
        node.callee.object.name === "console" &&
        !node.callee.computed &&
        node.callee.property.name === "log"
      ) {
        diagnostics.push({
          rule: "no-console-log",
          start: node.start,
          end: node.end,
        });
      }
      break;
  }

  if (typeof node.type === "string") {
    stats.nodes++;
  }

  for (const value of Object.values(node)) {
    if (value && typeof value === "object") {
      walk(value);
    }
  }
}

walk(program);

console.log("\nAnalysis:", file);
console.table(stats);

console.log("\nDiagnostics:");
console.table(diagnostics);

if (diagnostics.length) {
  process.exitCode = 1;
}
