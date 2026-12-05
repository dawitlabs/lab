// experiments/tree-shaking-js/library.js
function used() {
	return "ACTIVE_MARKER";
}
console.log("SIDE_EFFECT_MARKER");

// experiments/tree-shaking-js/entry.js
console.log(used());
