import { Scope } from "../experiments/semantic-analysis/scope.mjs";

const global = new Scope("global");

global.declare("value", 10);
global.declare("version", 1);

const local = new Scope("calculate", global);

local.declare("value", 20);

console.log("Global lookup:", global.resolve("value"));
console.log("Local lookup:", local.resolve("value"));
console.log("Parent lookup:", local.resolve("version"));
console.log("Missing symbol:", local.resolve("unknown"));
