import assert from "node:assert/strict";
import { it } from "node:test";
import { capOf, SLOTS, slotted } from "../keys.ts";

it("writes Control as a caret and keeps other keys as Pi labels them", () => {
	assert.equal(capOf("⌃1"), "^1");
	assert.equal(capOf("Ctrl+1"), "^1");
	assert.equal(capOf("Ctrl+Shift+3"), "^Shift+3");
	assert.equal(capOf("⌥2"), "⌥2");
	assert.equal(capOf("Alt+2"), "Alt+2");
	assert.equal(capOf(null), undefined);
	assert.equal(capOf("  "), undefined);
});

it("gives keys to the first nine places at the rail's top level", () => {
	const rows = [
		{ id: "a", place: true, inside: 0 },
		{ id: "a/s", place: false, inside: 1 },
		{ id: "a/b", place: true, inside: 1 },
		{ id: "s", place: false, inside: 0 },
		{ id: "c", place: true, inside: 0 },
	];
	assert.deepEqual(slotted(rows).map((row) => row.id), ["a", "c"]);
	const many = Array.from({ length: 12 }, (_, index) => ({ id: String(index), place: true, inside: 0 }));
	assert.equal(slotted(many).length, SLOTS);
});
