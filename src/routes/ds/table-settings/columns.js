/*
	The columns of the example table, as the table settings see them. Guide only.
	Each one: { key, label, sortable, visible, pinned }, in the order the table shows them.
	`sortable` comes from the table's columns: the list shows a sort arrow only for those.
	(The same "Employees" columns as the table guidelines, see ../tables/columns.js.)
*/

import { columnsWith, columnWidths } from '../tables/columns.js';

/** The columns before anyone changes them. Nothing pinned.
    more = true: thirteen columns instead of six (the drawer, to try scrolling while dragging). */
export function startingColumns(more = false) {
	return columnsWith(columnWidths.wide, more).map((column) => ({
		key: column.key,
		label: column.label,
		sortable: !!column.sortable,
		visible: true,
		pinned: false
	}));
}

/** A copy to change without touching the original (a draft). */
export function copyColumns(columns) {
	return columns.map((column) => ({ ...column }));
}
