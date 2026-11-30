/*
	PROTOTYPE STATE — what the screen remembers while someone clicks through it.

	Use:
		import { proto, schedule, addSlot, notBuilt } from './prototype.svelte.js';

	proto.theme       "light" | "dark" | "olive" | "olive-night".  Figma draws it in olive-night
	proto.rtl         true = right-to-left
	proto.toast       the message on screen now: { text, type } or null

	schedule.slots    the slots of every store: slots[storeId][dayIndex] = [ slot, … ]
	                  (a copy of data.js, so the page can add and delete)
	schedule.schemes  the schemes chosen in the toolbar. Empty = "All schemes"
	schedule.collapsed  the ids of the hierarchy rows that are folded

	Only the "Work shifts" (schedule) mode is built. "Assignment" says it is not part of it.
*/

import { levels } from './data.js';

export const proto = $state({
	theme: 'olive-night',
	rtl: false,
	toast: null
});

// Every store of the tree, with a copy of its slots and an id for each slot.
let nextId = 1;
function collectSlots(rows, into) {
	for (const row of rows) {
		if (row.store) {
			into[row.id] = row.slots.map((day) => day.map((s) => ({ ...s, id: nextId++ })));
		}
		if (row.children) collectSlots(row.children, into);
	}
	return into;
}

export const initialSlots = collectSlots(levels, {});

export const schedule = $state({
	slots: structuredClone(initialSlots),
	schemes: [],
	collapsed: []
});

/** Adds a 4-hour slot after the last one of that day (09:00 when the day is empty). */
export function addSlot(storeId, day) {
	const list = schedule.slots[storeId][day];
	const from = list.length ? Math.min(list[list.length - 1].to, 20 * 60) : 9 * 60;
	list.push({
		id: nextId++,
		scheme: schedule.schemes[0] ?? 'merch',
		price: 180,
		rates: 5,
		from,
		to: from + 4 * 60,
		overrides: []
	});
	notify('Slot added', 'success');
}

/** Deletes one slot. */
export function deleteSlot(storeId, day, slotId) {
	const list = schedule.slots[storeId][day];
	schedule.slots[storeId][day] = list.filter((s) => s.id !== slotId);
	notify('Slot deleted');
}

/** Deletes every slot of a store on that day. */
export function clearDay(storeId, day) {
	const count = schedule.slots[storeId][day].length;
	schedule.slots[storeId][day] = [];
	notify(count === 1 ? '1 slot deleted' : `${count} slots deleted`);
}

/** Folds or unfolds a row of the hierarchy. */
export function toggleRow(id) {
	const i = schedule.collapsed.indexOf(id);
	if (i === -1) schedule.collapsed.push(id);
	else schedule.collapsed.splice(i, 1);
}

/** "09:00 — 13:00". Midnight is shown as 00:00. */
export function timeRange(slot) {
	const hhmm = (minutes) => {
		const m = minutes % (24 * 60);
		return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
	};
	return `${hhmm(slot.from)} — ${hhmm(slot.to)}`;
}

let timer;

/** Shows a short message for 3 seconds. `type` is a Notification type. */
export function notify(text, type = 'info') {
	clearTimeout(timer);
	proto.toast = { text, type };
	timer = setTimeout(() => (proto.toast = null), 3000);
}

/** Says that something is drawn but not built, e.g. notBuilt('Search'). */
export function notBuilt(what) {
	notify(`${what} is not part of this prototype`);
}
