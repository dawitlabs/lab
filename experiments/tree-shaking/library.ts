export function used() {
  return "USED_FUNCTION_MARKER";
}

export function unused() {
  return "UNUSED_FUNCTION_MARKER";
}

export function expensiveCalculation() {
  return Array.from({ length: 10000 }, (_, i) => Math.sqrt(i));
}
