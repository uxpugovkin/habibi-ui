/*
	PROTOTYPE STATE — what the screen remembers while someone clicks through it,
	and the actions of the schedule flows (Figma: page "calendar").

	Use:
		import { proto, schedule, open, createSlots, notify } from './prototype.svelte.js';

	proto.theme       "light" | "dark" | "olive" | "olive-night".  Figma draws it in olive-night
	proto.rtl         true = right-to-left
	proto.toast       the message on screen now: { text, type } or null

	schedule.slots      slots[storeId][dayIndex] = [ { id, scheme, price, rates, from, to, overrides } ]
	schedule.events     [ { id, store, schemes, from, to } ]  (dates as "2024-01-02")
	schedule.scheme     the scheme chosen in the toolbar, or "" for "All schemes" (works as a radio)
	schedule.collapsed  the ids of the hierarchy rows that are folded
	schedule.hidden     the ids hidden by the filter (their rows, and what is under them)
	schedule.archived   true = the filter shows archived levels and geo points
	schedule.found      the id of the row the search just took you to (highlighted for a moment)
	schedule.panel      the drawer or dialog that is open, or null:
	                      { kind: 'task', store, day }                 Create task (slot or event)
	                      { kind: 'edit-slot', store, day, slot }      Edit slot
	                      { kind: 'edit-event', event }                Edit event
	                      { kind: 'bulk-add', level }                  Add slots in bulk
	                      { kind: 'bulk-delete', level, from, to }     Delete slots in bulk
	                      { kind: 'delete-slot', store, day, slot }    Delete slot
	                      { kind: 'delete-event', event }              Delete event
	                      { kind: 'filter' }                           Filter levels and geo points

	Only the "Work shifts" (schedule) mode is built. "Assignment" says it is not part of it.
*/

import { days, levels, events, storesUnder, weekday, datesBetween } from './data.js';

export const proto = $state({
	theme: 'olive-night',
	rtl: false,
	toast: null
});

// Ids look like the ones in Figma ("Slot ID 768512").
let nextId = 768500;

function startSlots() {
	const all = {};
	(function walk(rows) {
		for (const row of rows) {
			if (row.store) {
				all[row.id] = row.slots.map((day) => day.map((s) => ({ ...s, id: nextId++ })));
			}
			if (row.children) walk(row.children);
		}
	})(levels);
	return all;
}
const startEvents = () => events.map((event) => ({ ...event, id: nextId++ }));

export const initialSlots = startSlots();

export const schedule = $state({
	slots: structuredClone(initialSlots),
	events: startEvents(),
	scheme: '',
	collapsed: [],
	hidden: [],
	archived: false,
	found: '',
	panel: null
});

/** Back to how the prototype started. */
export function resetSchedule() {
	schedule.slots = structuredClone(initialSlots);
	schedule.events = startEvents();
	schedule.scheme = '';
	schedule.collapsed = [];
	schedule.hidden = [];
	schedule.archived = false;
	schedule.found = '';
	schedule.panel = null;
}

// ---------- Drawers and dialogs ----------

/** Opens a drawer or a dialog, e.g. open('task', { store, day }). */
export function open(kind, details = {}) {
	proto.toast = null; // a message from before would cover the drawer
	schedule.panel = { kind, ...details };
}
export function close() {
	schedule.panel = null;
}

// ---------- Times ----------

/** 540 → "09:00". 1440 → "00:00". */
export function hhmm(minutes) {
	const m = minutes % (24 * 60);
	return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}
/** "09:00" → 540. Anything else → null. "00:00" as an end time means midnight → 1440. */
export function minutes(text, isEnd = false) {
	const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(text.trim());
	if (!match) return null;
	const value = Number(match[1]) * 60 + Number(match[2]);
	return isEnd && value === 0 ? 24 * 60 : value;
}
/** "09:00 — 13:00". */
export const timeRange = (slot) => `${hhmm(slot.from)} — ${hhmm(slot.to)}`;

const dayIndex = (iso) => days.findIndex((day) => day.iso === iso);
const sortDay = (list) => list.sort((a, b) => a.from - b.from);
const plural = (n, word) => `${n.toLocaleString('en-US')} ${word}${n === 1 ? '' : 's'}`;

// ---------- Create ----------

/** Create task → Slot: one slot per scheme and per timeslot, on one date. */
export function createSlots(storeId, iso, schemeIds, times) {
	const d = dayIndex(iso);
	let made = 0;
	for (const scheme of schemeIds) {
		for (const time of times) {
			if (d !== -1) {
				schedule.slots[storeId][d].push(newSlot(scheme, time));
				sortDay(schedule.slots[storeId][d]);
			}
			made++;
		}
	}
	close();
	notify(`Created ${plural(made, 'slot')}`, 'neutral');
}

/** Create task → Event: one event over the dates, for all the schemes. */
export function createEvent(storeId, schemeIds, from, to) {
	schedule.events.push({ id: nextId++, store: storeId, schemes: schemeIds, from, to });
	close();
	notify('Created 1 event', 'neutral');
}

function newSlot(scheme, time) {
	return {
		id: nextId++,
		scheme,
		price: 180,
		rates: 5,
		from: time.from,
		to: time.to,
		overrides: []
	};
}

/**
 * Add slots in bulk: for every store under the level, every upcoming date in the range
 * whose weekday is in a pattern gets the pattern's timeslots. Only the 14 days on screen are
 * drawn, but the message counts the whole range, as the real service would.
 */
export function createBulk(level, scheme, from, to, patterns) {
	const stores = storesUnder(level);
	let made = 0;
	for (const iso of datesBetween(from, to)) {
		if (iso < days.find((day) => day.today).iso) continue;
		for (const pattern of patterns) {
			if (!pattern.days.includes(weekday(iso))) continue;
			for (const store of stores) {
				const d = dayIndex(iso);
				for (const time of pattern.times) {
					if (d !== -1) schedule.slots[store.id][d].push(newSlot(scheme, time));
					made++;
				}
				if (d !== -1) sortDay(schedule.slots[store.id][d]);
			}
		}
	}
	close();
	notify(`Created ${plural(made, 'slot')} in ${plural(stores.length, 'geo point')}`, 'neutral');
}

// ---------- Update ----------

export function updateSlot(storeId, day, slotId, from, to) {
	const slot = schedule.slots[storeId][day].find((s) => s.id === slotId);
	slot.from = from;
	slot.to = to;
	sortDay(schedule.slots[storeId][day]);
	close();
	notify('Slot updated', 'neutral');
}

export function updateEvent(eventId, from, to) {
	const event = schedule.events.find((e) => e.id === eventId);
	event.from = from;
	event.to = to;
	close();
	notify('Event updated', 'neutral');
}

// ---------- Delete ----------

export function deleteSlot(storeId, day, slotId) {
	schedule.slots[storeId][day] = schedule.slots[storeId][day].filter((s) => s.id !== slotId);
	close();
	notify('Deleted 1 slot', 'neutral');
}

export function deleteEvent(eventId) {
	schedule.events = schedule.events.filter((e) => e.id !== eventId);
	close();
	notify('Deleted 1 event', 'neutral');
}

/** Delete slots in bulk: every upcoming slot under the level within the dates. */
export function deleteBulk(level, from, to) {
	let gone = 0;
	for (const store of storesUnder(level)) {
		days.forEach((day, d) => {
			if (day.past || day.iso < from || day.iso > to) return;
			gone += schedule.slots[store.id][d].length;
			schedule.slots[store.id][d] = [];
		});
	}
	close();
	notify(`Deleted ${plural(gone, 'slot')}`, 'neutral');
}

// ---------- Hierarchy ----------

/** Folds or unfolds a row of the hierarchy. */
export function toggleRow(id) {
	const i = schedule.collapsed.indexOf(id);
	if (i === -1) schedule.collapsed.push(id);
	else schedule.collapsed.splice(i, 1);
}

/** Search → a result: unfold its parents, highlight it for a moment. The grid scrolls to it. */
let foundTimer;
export function goTo(row, parents) {
	schedule.collapsed = schedule.collapsed.filter((id) => !parents.some((p) => p.id === id));
	schedule.hidden = schedule.hidden.filter(
		(id) => id !== row.id && !parents.some((p) => p.id === id)
	);
	schedule.found = row.id;
	clearTimeout(foundTimer);
	foundTimer = setTimeout(() => (schedule.found = ''), 2500);
}

// ---------- Messages ----------

let timer;

/** Shows a short message for 4 seconds. `type` is a Notification type. */
export function notify(text, type = 'info') {
	clearTimeout(timer);
	proto.toast = { text, type };
	timer = setTimeout(() => (proto.toast = null), 4000);
}

/** Says that something is drawn but not built, e.g. notBuilt('Search'). */
export function notBuilt(what) {
	notify(`${what} is not part of this prototype`);
}
