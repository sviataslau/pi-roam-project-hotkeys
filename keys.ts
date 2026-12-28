// Pure pieces of the hotkeys: how a key reads on a row, and which rows are the projects. No Pi Roam imports, so the
// tests run them alone.

/** How many projects get a key. */
export const SLOTS = 9;

/**
 * A key as a row shows it: Pi's own label, with Control written `^` as on a keycap (`⌃1` and `Ctrl+1` both read
 * `^1`). Any other key keeps Pi's label (`⌥1`, `Alt+1`, `⇧⌘P`); `undefined` for no key.
 */
export function capOf(label: string | null | undefined): string | undefined {
	if (label === null || label === undefined) return undefined;
	const text = label.trim();
	if (text === "") return undefined;
	return text.replace(/⌃/g, "^").replace(/\bCtrl\+/gi, "^");
}

/**
 * Of the rail's rows in their order, each named by the rows it is inside of (`inside`: how many), the projects that get
 * a key: the places at the rail's top level, the first `SLOTS` of them.
 */
export function slotted<T extends { readonly place: boolean; readonly inside: number }>(rows: readonly T[]): T[] {
	return rows.filter((row) => row.place && row.inside === 0).slice(0, SLOTS);
}
