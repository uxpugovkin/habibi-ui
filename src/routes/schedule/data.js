/*
	DATA — the made-up project of the schedule prototype: "7-Eleven" in Saudi Arabia and around.

	Figma:  madirect-habibi → page "calendar" → sections "Schedule", "Entry Points",
	        "Read — Search", "Read — Filter", "Tooltips"

	days        the 14 columns, Mon Jan 1 … Sun Jan 14, 2024. Jan 1 is over (grey, read-only),
	            Jan 2 is today. Fri and Sat are the weekend
	schemes     the work-shift schemes and their colour (accent-1 … accent-9)
	overrides   the shift settings a slot can override: icon and the title of its hint
	levels      the hierarchy, as a tree: country → region → city → … → store.
	            A row that is not a store has, for each day, the number of slots under it
	            and the overrides used under it (made up, as in Figma).
	            A store has its slots instead: for each day a list of
	            { scheme, price, rates, from, to, overrides }  (times in minutes from midnight)
	            `archived: true` rows only show when the filter asks for archived ones
	events      tasks over several days, without a time: { store, schemes, from, to } (dates)
*/

// ---------- Dates ----------

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** "2024-01-02" → a Date at noon (no time-zone surprises). */
export const toDate = (iso) => new Date(`${iso}T12:00:00`);
/** A Date → "2024-01-02". */
export const toIso = (date) =>
	`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
/** Monday = 0 … Sunday = 6. */
export const weekday = (iso) => (toDate(iso).getDay() + 6) % 7;

/** "Jan 2, 2024" or, for a range, "Jan 2 – Jan 14, 2024". Empty when nothing is chosen. */
export function formatDates(from, to) {
	if (!from) return '';
	const short = (iso) => `${MONTHS[toDate(iso).getMonth()]} ${toDate(iso).getDate()}`;
	const year = (iso) => toDate(iso).getFullYear();
	if (!to || to === from) return `${short(from)}, ${year(from)}`;
	if (year(from) !== year(to)) return `${short(from)}, ${year(from)} – ${short(to)}, ${year(to)}`;
	return `${short(from)} – ${short(to)}, ${year(to)}`;
}

/** Every date from one to the other, both included. */
export function datesBetween(from, to) {
	const list = [];
	for (let d = toDate(from); d <= toDate(to); d.setDate(d.getDate() + 1)) list.push(toIso(d));
	return list;
}

export const TODAY = '2024-01-02';

export const days = datesBetween('2024-01-01', '2024-01-14').map((iso) => ({
	iso,
	label: `${WEEKDAYS[weekday(iso)]}, ${formatDates(iso).split(',')[0]}`,
	past: iso < TODAY,
	today: iso === TODAY,
	weekend: weekday(iso) === 4 || weekday(iso) === 5
}));

// ---------- Schemes and overrides ----------

export const schemes = [
	{ id: 'merch', label: 'Merchandising', colour: 'accent-2' },
	{ id: 'price', label: 'Price monitoring', colour: 'accent-7' },
	{ id: 'maint', label: 'Maintenance', colour: 'accent-3' },
	{ id: 'leaflet', label: 'Leaflet distribution', colour: 'accent-1' }
];

export const overrides = {
	price: { icon: 'card', title: 'Rate settings' },
	limit: { icon: 'arrow-right', title: 'Limit settings' },
	script: { icon: 'brackets', title: 'Variables' },
	manager: { icon: 'manager', title: 'Slot reservation' },
	radius: { icon: 'radius', title: 'Execution control' }
};

// ---------- The hierarchy ----------

const h = (hours) => hours * 60;
const slot = (scheme, price, rates, from, to, ...extra) => ({
	scheme,
	price,
	rates,
	from: h(from),
	to: h(to),
	overrides: extra
});

// How busy each weekday is, Mon … Sun (the weekend is quieter).
const LOAD = [1, 0.97, 1.03, 1.08, 0.62, 0.84, 0.99];
const TAGS = ['price', 'script', 'limit script', 'limit', '', 'price', 'script radius'];

/**
 * The numbers of a row for the 14 days. `counts` and `tags` may list the first days as
 * Figma draws them; the other days are made up from the first count.
 */
function cells(counts = [], tags = []) {
	const base = counts[0] ?? 30;
	return days.map((day, i) => {
		const count = counts[i] ?? Math.round(base * LOAD[weekday(day.iso)] + ((i * 7) % 5) - 2);
		const tag = tags[i] ?? TAGS[(i + String(base).length) % TAGS.length];
		return { count: Math.max(count, 0), overrides: tag ? tag.split(' ') : [] };
	});
}

/** A store's slots for 14 days: the first week as given, the second week repeats it. */
const week = (...firstWeek) => days.map((_, i) => firstWeek[i % 7] ?? []);

export const levels = [
	{
		id: 'sa',
		name: 'Saudi Arabia',
		caption: 'Asia/Riyadh · UTC+3',
		cells: cells(
			[1426, 1382, 1470, 1540, 884, 1198, 1412],
			['price', 'script radius', 'limit script manager', 'limit script', 'manager', 'price']
		),
		children: [
			{
				id: 'riyadh-region',
				name: 'Riyadh Region',
				caption: 'Asia/Riyadh · UTC+3',
				cells: cells(
					[672, 650, 694, 726, 417, 565],
					['price', 'script', 'limit script manager', 'limit script', '', 'price']
				),
				children: [
					{
						id: 'riyadh',
						name: 'Riyadh',
						caption: 'Asia/Riyadh · UTC+3',
						cells: cells(
							[595, 576, 614, 643, 369, 500],
							['price', 'script', 'limit script manager', 'limit', '', 'price']
						),
						children: [
							{
								id: 'olaya-sub',
								name: 'Al Olaya Sub-Municipality',
								cells: cells(
									[125, 121, 129, 135, 77, 105],
									['price', 'script', 'limit script', 'limit', '', 'price']
								),
								children: [
									{
										id: 'olaya',
										name: 'Al Olaya District',
										cells: cells(
											[34, 33, 35, 37, 21, 29],
											['price', 'script', 'limit script', 'limit', '', 'price']
										),
										children: [
											{
												id: '1042',
												name: '1042 • 7-Eleven',
												caption: 'Olaya St, Al Olaya, Riyadh',
												store: true,
												slots: week(
													[slot('merch', 180, 5, 9, 13), slot('price', 220, 3, 16, 20, 'price')],
													[slot('maint', 250, 2, 10, 14)],
													[
														slot('merch', 180, 5, 9, 13),
														slot('leaflet', 150, 8, 13, 17, 'limit', 'script'),
														slot('price', 220, 3, 18, 22)
													],
													[slot('merch', 180, 5, 9, 13), slot('maint', 250, 2, 20, 24)],
													[],
													[slot('maint', 210, 5, 16, 20, 'price', 'radius')],
													[slot('merch', 180, 5, 9, 13), slot('price', 220, 3, 13, 17)]
												)
											},
											{
												id: '1077',
												name: '1077 • 7-Eleven',
												caption: 'Al Urubah Rd, Al Olaya, Riyadh',
												store: true,
												slots: week(
													[slot('price', 220, 3, 8, 12)],
													[slot('merch', 180, 5, 12, 16)],
													[],
													[slot('price', 220, 3, 8, 12)],
													[],
													[],
													[slot('merch', 180, 5, 12, 16)]
												)
											},
											{
												id: '1019',
												name: '1019 • 7-Eleven',
												caption: 'King Fahd Rd, Al Olaya, Riyadh',
												store: true,
												archived: true,
												slots: week()
											}
										]
									},
									{
										id: 'sulimaniyah',
										name: 'Al Sulimaniyah District',
										cells: cells([28, 27, 29, 30, 17, 24], ['', 'script', '', '', '', '']),
										children: [
											{
												id: '2187',
												name: '2187 • 7-Eleven',
												caption: 'Prince Sultan Rd, Al Sulimaniyah, Riyadh',
												store: true,
												slots: week(
													[slot('merch', 180, 5, 8, 12)],
													[slot('merch', 180, 5, 8, 12), slot('price', 220, 3, 14, 18, 'script')],
													[slot('leaflet', 150, 8, 10, 14)],
													[slot('merch', 180, 5, 8, 12)],
													[],
													[],
													[slot('merch', 180, 5, 8, 12)]
												)
											}
										]
									},
									{
										id: 'wurud',
										name: 'Al Wurud District',
										cells: cells([22, 21, 23, 24, 14, 18], ['', '', '', '', '', '']),
										children: [
											{
												id: '2203',
												name: '2203 • 7-Eleven',
												caption: 'Al Wurud St, Al Wurud, Riyadh',
												store: true,
												slots: week(
													[slot('maint', 250, 2, 7, 11)],
													[],
													[slot('maint', 250, 2, 7, 11)],
													[slot('price', 220, 3, 15, 19)],
													[slot('merch', 180, 5, 18, 22)],
													[],
													[slot('maint', 250, 2, 7, 11)]
												)
											}
										]
									},
									{
										id: 'yasmin',
										name: 'Al Yasmin District',
										archived: true,
										cells: cells([0, 0, 0, 0, 0, 0, 0], ['', '', '', '', '', '', ''])
									}
								]
							},
							{
								id: 'malaz-sub',
								name: 'Al Malaz Sub-Municipality',
								cells: cells([96, 93, 99, 104, 60, 81], ['', '', 'manager', '', '', '']),
								children: [
									{
										id: 'malaz',
										name: 'Al Malaz District',
										cells: cells([22, 21, 23, 24, 14, 19], ['', '', 'manager', '', '', '']),
										children: [
											{
												id: '1071',
												name: '1071 • 7-Eleven',
												caption: 'Salah Ad Din St, Al Malaz, Riyadh',
												store: true,
												slots: week(
													[slot('leaflet', 150, 8, 16, 20)],
													[slot('merch', 180, 5, 9, 13)],
													[slot('merch', 180, 5, 9, 13, 'manager')],
													[],
													[],
													[slot('leaflet', 150, 8, 16, 20)],
													[slot('merch', 180, 5, 9, 13)]
												)
											}
										]
									}
								]
							},
							{
								id: 'naseem-sub',
								name: 'Al Naseem Sub-Municipality',
								cells: cells([88, 85, 91, 95, 55, 74], ['', '', '', '', '', ''])
							}
						]
					},
					{
						id: 'diriyah',
						name: 'Diriyah Governorate',
						caption: 'Asia/Riyadh · UTC+3',
						points: 3,
						cells: cells([31, 30, 32, 33, 19, 26], ['', '', '', 'script', '', ''])
					},
					{
						id: 'kharj',
						name: 'Al Kharj Governorate',
						caption: 'Asia/Riyadh · UTC+3',
						points: 2,
						cells: cells([19, 18, 20, 21, 12, 16], ['price', '', '', '', '', ''])
					}
				]
			},
			{
				id: 'makkah',
				name: 'Makkah Region',
				caption: 'Asia/Riyadh · UTC+3',
				cells: cells([302, 293, 311, 326, 187, 254], ['', '', '', '', 'manager', '']),
				children: [
					{
						id: 'jeddah',
						name: 'Jeddah',
						caption: 'Asia/Riyadh · UTC+3',
						cells: cells([201, 195, 207, 214, 124, 169], ['', '', '', '', 'manager', '']),
						children: [
							{
								id: 'jeddah-sulimaniyah',
								name: 'Al Sulimaniyah District',
								points: 4,
								cells: cells([17, 16, 18, 19, 11, 14], ['', '', '', '', '', ''])
							}
						]
					}
				]
			},
			{
				id: 'eastern',
				name: 'Eastern Province',
				caption: 'Asia/Riyadh · UTC+3',
				points: 41,
				cells: cells([214, 208, 220, 231, 133, 180], ['', 'radius', '', '', '', ''])
			},
			{
				id: 'madinah',
				name: 'Madinah Region',
				caption: 'Asia/Riyadh · UTC+3',
				points: 19,
				cells: cells([97, 94, 100, 105, 60, 81], ['', '', '', '', '', ''])
			}
		]
	},
	{
		id: 'uae',
		name: 'United Arab Emirates',
		caption: 'Asia/Dubai · UTC+4',
		points: 212,
		cells: cells([1180, 1156, 1204, 1239, 1086, 826], ['', '', 'radius', '', '', ''])
	},
	{
		id: 'qatar',
		name: 'Qatar',
		caption: 'Asia/Qatar · UTC+3',
		points: 38,
		cells: cells([214, 208, 220, 231, 133, 180], ['', '', '', '', '', ''])
	},
	{
		id: 'kuwait',
		name: 'Kuwait',
		caption: 'Asia/Kuwait · UTC+3',
		points: 55,
		cells: cells([306, 297, 315, 330, 190, 257], ['', '', '', '', '', ''])
	}
];

/** Every level with its parents (outermost first) — for search and the bulk forms. */
export const allLevels = [];
(function walk(rows, parents) {
	for (const row of rows) {
		allLevels.push({ row, parents });
		if (row.children) walk(row.children, [...parents, row]);
	}
})(levels, []);

/** The stores under a level (the level itself when it is a store). */
export function storesUnder(row, withArchived = false) {
	if (row.archived && !withArchived) return [];
	if (row.store) return [row];
	return (row.children ?? []).flatMap((child) => storesUnder(child, withArchived));
}

export const events = [
	{ store: '1042', schemes: ['merch'], from: '2024-01-03', to: '2024-01-05' },
	{ store: '2187', schemes: ['leaflet', 'price'], from: '2024-01-08', to: '2024-01-11' }
];
