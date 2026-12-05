// experiments/tree-shaking/library.ts
function used() {
	return "USED_FUNCTION_MARKER";
}
// experiments/tree-shaking/entry.ts
console.log(used());
