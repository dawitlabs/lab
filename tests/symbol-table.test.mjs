import assert from "node:assert/strict";
import { test } from "node:test";

// Move the Scope class into:
// experiments/semantic-analysis/scope.mjs
import { Scope } from "../experiments/semantic-analysis/scope.mjs";

test("resolves local declarations", () => {
  const scope = new Scope("global");

  scope.declare("x", 10);

  assert.equal(scope.resolve("x").value, 10);
});

test("resolves parent declarations", () => {
  const parent = new Scope("global");
  const child = new Scope("local", parent);

  parent.declare("x", 10);

  assert.equal(child.resolve("x").value, 10);
});

test("local declarations shadow parent declarations", () => {
  const parent = new Scope("global");
  const child = new Scope("local", parent);

  parent.declare("x", 10);
  child.declare("x", 20);

  assert.equal(child.resolve("x").value, 20);
  assert.equal(parent.resolve("x").value, 10);
});

test("rejects duplicate declarations", () => {
  const scope = new Scope("global");

  scope.declare("x", 10);

  assert.throws(() => scope.declare("x", 20));
});

test("returns null for missing symbols", () => {
  const scope = new Scope("global");

  assert.equal(scope.resolve("x"), null);
});
