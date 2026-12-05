import fs from "node:fs";

const name = "Engineering Lab";
const version = 1;

export function greet(user) {
  console.log(user);
  return `Hello ${user}`;
}

function calculate(a, b) {
  debugger;
  return a + b;
}

greet(name);
calculate(10, 20);
