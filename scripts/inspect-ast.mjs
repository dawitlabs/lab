import { parseSync } from "oxc-parser";
import { writeFileSync } from "node:fs";

const source = `
const total = 10 + 20;

function add(a, b) {
  return a + b;
}

console.log(add(total, 5));
`;

const result = parseSync("example.js", source);

console.log(JSON.stringify(result.program, null, 2));

writeFileSync("benchmarks/ast.json", JSON.stringify(result.program, null, 2));

console.log("Parser errors:", result.errors);
