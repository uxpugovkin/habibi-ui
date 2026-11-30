/*
	DATA — the made-up project of the schedule prototype: "7-Eleven" in Saudi Arabia.

	Figma:  madirect-habibi → section "Schedule" → frame "default"

	days        the 9 columns, Mon Jan 1 … Tue Jan 9. `past` days are grey and cannot be changed
	schemes     the work-shift schemes and their colour (accent-1 … accent-9)
	overrides   the shift settings a slot can override, with their icon and their hint
	levels      the hierarchy, as a tree: country → region → city → … → store.
	            A row that is not a store has, for each day, the number of slots under it
	            and the overrides used under it (both made up, as in Figma).
	            A store has its slots instead: for each day a list of
	            { scheme, price, rates, from, to, overrides }  (times in minutes from midnight)
*/

export const days = [
	{ label: 'Mon, Jan 1', past: true },
	{ label: 'Tue, Jan 2', today: true },
	{ label: 'Wed, Jan 3' },
	{ label: 'Thu, Jan 4' },
	{ label: 'Fri, Jan 5', weekend: true },
	{ label: 'Sat, Jan 6', weekend: true },
	{ label: 'Sun, Jan 7' },
	{ label: 'Mon, Jan 8' },
	{ label: 'Tue, Jan 9' }
];

export const schemes = [
	{ id: 'merch', label: 'Merchandising', colour: 'accent-2' },
	{ id: 'price', label: 'Price monitoring', colour: 'accent-7' },
	{ id: 'maint', label: 'Maintenance', colour: 'accent-3' },
	{ id: 'leaflet', label: 'Leaflet distribution', colour: 'accent-1' }
];

export const overrides = {
	price: { icon: 'card', hint: 'Rates are overridden' },
	limit: { icon: 'arrow-right', hint: 'Limits are overridden' },
	script: { icon: 'brackets', hint: 'Variables are overridden' },
	manager: { icon: 'manager', hint: 'Slots are reserved' },
	radius: { icon: 'radius', hint: 'Execution control is overridden' }
};

// Short helpers so the tables below stay readable.
const h = (hours) => hours * 60;
const slot = (scheme, price, rates, from, to, ...extra) => ({
	scheme,
	price,
	rates,
	from: h(from),
	to: h(to),
	overrides: extra
});
// One row of numbers per level: counts per day, then the overrides per day ('price script' …).
const cells = (counts, tags) =>
	counts.map((count, i) => ({ count, overrides: tags[i] ? tags[i].split(' ') : [] }));

export const levels = [
	{
		id: 'sa',
		name: 'Saudi Arabia',
		caption: 'Asia/Riyadh · UTC+3',
		cells: cells(
			[1426, 1382, 1470, 1540, 884, 1198, 1412, 1455, 1390],
			[
				'price',
				'script radius',
				'limit script manager',
				'limit script',
				'manager',
				'price',
				'script',
				'limit',
				''
			]
		),
		children: [
			{
				id: 'riyadh-region',
				name: 'Riyadh Region',
				caption: 'Asia/Riyadh · UTC+3',
				cells: cells(
					[672, 650, 694, 726, 417, 565, 668, 690, 655],
					[
						'price',
						'script',
						'limit script manager',
						'limit script',
						'',
						'price',
						'script',
						'limit',
						''
					]
				),
				children: [
					{
						id: 'riyadh',
						name: 'Riyadh',
						caption: 'Asia/Riyadh · UTC+3',
						cells: cells(
							[595, 576, 614, 643, 369, 500, 590, 611, 580],
							[
								'price',
								'script',
								'limit script manager',
								'limit',
								'',
								'price',
								'script',
								'limit',
								''
							]
						),
						children: [
							{
								id: 'olaya-sub',
								name: 'Al Olaya Sub-Municipality',
								cells: cells(
									[125, 121, 129, 135, 77, 105, 124, 128, 122],
									['price', 'script', 'limit script', 'limit', '', 'price', 'script', 'limit', '']
								),
								children: [
									{
										id: 'olaya',
										name: 'Al Olaya District',
										cells: cells(
											[34, 33, 35, 37, 21, 29, 34, 35, 33],
											['price', 'script', 'limit script', 'limit', '', 'price', '', '', '']
										),
										children: [
											{
												id: '1042',
												name: '1042 • 7-Eleven',
												caption: 'Olaya St, Al Olaya, Riyadh',
												store: true,
												slots: [
													[slot('merch', 180, 5, 9, 13), slot('price', 220, 3, 16, 20, 'price')],
													[slot('maint', 250, 2, 10, 14)],
													[
														slot('merch', 180, 5, 9, 13),
														slot('leaflet', 150, 8, 13, 17, 'limit', 'script'),
														slot('price', 220, 3, 18, 22)
													],
													[slot('merch', 180, 5, 9, 13), slot('maint', 250, 2, 20, 24)],
													[],
													[slot('maint', 250, 2, 16, 20, 'price')],
													[
														slot('merch', 180, 5, 9, 13),
														slot('price', 220, 3, 13, 17),
														slot('leaflet', 150, 8, 17, 21)
													],
													[slot('merch', 180, 5, 9, 13), slot('price', 220, 3, 16, 20)],
													[slot('maint', 250, 2, 10, 14), slot('merch', 180, 5, 15, 19)]
												]
											}
										]
									},
									{
										id: 'sulimaniyah',
										name: 'Al Sulimaniyah District',
										cells: cells(
											[28, 27, 29, 30, 17, 24, 28, 29, 27],
											['', 'script', '', '', '', '', '', 'limit', '']
										),
										children: [
											{
												id: '1057',
												name: '1057 • 7-Eleven',
												caption: 'Prince Sultan St, Al Sulimaniyah',
												store: true,
												slots: [
													[slot('merch', 180, 5, 8, 12)],
													[slot('merch', 180, 5, 8, 12), slot('price', 220, 3, 14, 18, 'script')],
													[slot('leaflet', 150, 8, 10, 14)],
													[slot('merch', 180, 5, 8, 12)],
													[],
													[],
													[slot('merch', 180, 5, 8, 12)],
													[slot('price', 220, 3, 12, 16, 'limit')],
													[slot('merch', 180, 5, 8, 12)]
												]
											},
											{
												id: '1063',
												name: '1063 • 7-Eleven',
												caption: 'Tahlia St, Al Sulimaniyah',
												store: true,
												slots: [
													[slot('maint', 250, 2, 7, 11)],
													[],
													[slot('maint', 250, 2, 7, 11)],
													[slot('price', 220, 3, 15, 19)],
													[slot('merch', 180, 5, 18, 22)],
													[],
													[slot('maint', 250, 2, 7, 11)],
													[],
													[slot('price', 220, 3, 15, 19)]
												]
											}
										]
									}
								]
							},
							{
								id: 'malaz-sub',
								name: 'Al Malaz Sub-Municipality',
								cells: cells(
									[98, 95, 101, 104, 61, 83, 97, 100, 96],
									['', 'script', 'manager', '', '', '', '', '', 'radius']
								),
								children: [
									{
										id: 'malaz',
										name: 'Al Malaz District',
										cells: cells(
											[22, 21, 23, 24, 14, 19, 22, 23, 21],
											['', '', 'manager', '', '', '', '', '', 'radius']
										),
										children: [
											{
												id: '1071',
												name: '1071 • 7-Eleven',
												caption: 'Salah Ad Din St, Al Malaz',
												store: true,
												slots: [
													[slot('leaflet', 150, 8, 16, 20)],
													[slot('merch', 180, 5, 9, 13)],
													[slot('merch', 180, 5, 9, 13, 'manager')],
													[],
													[],
													[slot('leaflet', 150, 8, 16, 20)],
													[slot('merch', 180, 5, 9, 13)],
													[slot('merch', 180, 5, 9, 13)],
													[slot('merch', 180, 5, 9, 13, 'radius')]
												]
											}
										]
									}
								]
							}
						]
					}
				]
			},
			{
				id: 'makkah-region',
				name: 'Makkah Region',
				caption: 'Asia/Riyadh · UTC+3',
				cells: cells(
					[514, 498, 531, 557, 320, 433, 510, 526, 503],
					['', 'radius', 'manager', 'script', 'manager', '', '', '', '']
				),
				children: [
					{
						id: 'jeddah',
						name: 'Jeddah',
						caption: 'Asia/Riyadh · UTC+3',
						cells: cells(
							[301, 292, 311, 326, 187, 254, 299, 308, 295],
							['', 'radius', 'manager', 'script', 'manager', '', '', '', '']
						)
					}
				]
			}
		]
	}
];
