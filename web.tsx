// The project hotkeys plugin on the page: nine commands, Open project 1 to 9, each with a default key (Ctrl+1 to
// Ctrl+9 on a Mac, Alt+1 to Alt+9 elsewhere) that the person may change or remove in their Keyboard shortcuts, as any
// command's. A project's number is its place among the projects of the coding rail, from the top. The key of the
// project already shown folds or unfolds its row.
//
// The rail has no place of its own for a key on a row, so each key is drawn into an element this plugin adds to the
// row's end (`data-project-hotkey`, its value the project's number, its text the key). A theme may dress that element;
// with no key assigned there is no element. A row whose project isn't shown has none either.

import { defineFacet, Translations } from "@earendil-works/pi-roam/v1";
import { type Command, command, pageHold, useCommand, useCommandKeys } from "@earendil-works/pi-roam/v1/web";
import { useEffect, useRef } from "react";
import "./hotkeys.css";
import { capOf, SLOTS, slotted } from "./keys.ts";
import { messages } from "./messages.ts";
import { hotkeysPlugin } from "./plugin.ts";

const TITLES = ["open1", "open2", "open3", "open4", "open5", "open6", "open7", "open8", "open9"] as const;

/** Open project 1 to 9. */
export const OPEN: readonly Command[] = TITLES.slice(0, SLOTS).map((title, index) => ({
	id: hotkeysPlugin.id(`open-${index + 1}`),
	title: messages.message(title),
	keys: [
		{ key: `ctrl+${index + 1}`, platform: "mac" },
		{ key: `alt+${index + 1}`, platform: "other" },
	],
}));

export default defineFacet((_host, self) => {
	for (const open of OPEN) command(self, open);
	pageHold(self, Hotkeys);
	self.contribute(Translations, messages.translations);
});

const MARK = "data-project-hotkey";

/** How often the rail's rows are looked for. */
const LOOK_MS = 1000;

/** The addresses of the projects last seen in the rail, by slot: a key still opens its project while the rail is away. */
const seen: (string | undefined)[] = [];

/** The rail's project rows now, in their order: each one's link and the end of its line. */
function projectRows(): { link: HTMLAnchorElement; end: Element | null }[] {
	const rail = document.querySelector("[data-coding-rail]");
	if (rail === null) return [];
	const items = [...rail.querySelectorAll<HTMLElement>("[data-coding-item]")].map((item) => {
		let inside = 0;
		for (let up = item.parentElement?.closest("[data-coding-item]"); up !== null && up !== undefined; up = up.parentElement?.closest("[data-coding-item]"))
			inside++;
		return { item, place: item.getAttribute("data-coding-item-of") === "place", inside };
	});
	const rows: { link: HTMLAnchorElement; end: Element | null }[] = [];
	for (const { item } of slotted(items)) {
		const link = item.querySelector<HTMLAnchorElement>("a[data-coding-row]");
		if (link === null) continue;
		// The line's last cell: where the rail puts a row's marks and its menu.
		rows.push({ link, end: link.closest('[class*="_rail_line"]')?.lastElementChild ?? null });
	}
	return rows;
}

/**
 * Opens the project in slot `index`, as a press on its row does. Where that project is the one shown already, the key
 * folds its row instead, or unfolds it: a second press puts its sessions away, a third brings them back.
 */
function open(index: number): void {
	const row = projectRows()[index];
	if (row !== undefined) {
		const shown = row.link.getAttribute("aria-current") === "page";
		const fold = row.link.closest('[class*="_rail_line"]')?.querySelector<HTMLElement>("[data-coding-fold]");
		if (shown && fold !== null && fold !== undefined) fold.click();
		else row.link.click();
		return;
	}
	const href = seen[index];
	if (href === undefined) return;
	// The rail isn't shown: a link of the page's own, which the page follows without loading anew.
	const link = document.createElement("a");
	link.href = href;
	link.hidden = true;
	document.body.append(link);
	link.click();
	link.remove();
}

/** One slot: its command's handler, and its key for the rows. */
function Slot({ index, caps }: { readonly index: number; readonly caps: { current: (string | undefined)[] } }) {
	const slot = OPEN[index] as Command;
	useCommand(slot, () => open(index));
	caps.current[index] = capOf(useCommandKeys(slot));
	return null;
}

/** The commands' handlers and the keys on the rows, for the page's life. */
function Hotkeys() {
	const caps = useRef<(string | undefined)[]>([]);
	useEffect(() => {
		const look = () => {
			const rows = projectRows();
			const kept = new Set<Element>();
			rows.forEach(({ link, end }, index) => {
				seen[index] = link.getAttribute("href") ?? undefined;
				const cap = caps.current[index];
				// No key assigned, or a row with no end cell of its own: no mark.
				if (cap === undefined || end === null || end.contains(link)) return;
				let mark = end.querySelector(`:scope > [${MARK}]`);
				if (mark === null) {
					mark = document.createElement("kbd");
					end.prepend(mark);
				}
				if (mark.getAttribute(MARK) !== String(index + 1)) mark.setAttribute(MARK, String(index + 1));
				if (mark.textContent !== cap) mark.textContent = cap;
				kept.add(mark);
			});
			if (rows.length > 0) seen.length = rows.length;
			for (const stale of document.querySelectorAll(`[${MARK}]`)) if (!kept.has(stale)) stale.remove();
		};
		look();
		const timer = setInterval(look, LOOK_MS);
		return () => {
			clearInterval(timer);
			for (const left of document.querySelectorAll(`[${MARK}]`)) left.remove();
		};
	}, []);
	return (
		<>
			{OPEN.map((slot, index) => (
				<Slot caps={caps} index={index} key={slot.id} />
			))}
		</>
	);
}
