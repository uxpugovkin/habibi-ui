/*
	The columns of the "Employees" table that all examples on the guidelines page share.
	(Guide only — a real page simply writes its own `columns` list.)
	The column names are in ../content.js.
*/

import { content } from '../content.js';
import { pick } from '../examples.svelte.js';

/*
	Column widths, by column key.
	  normal     shares of the table width, close to Figma (260 of 1184px = 22%…).
	             The table fills the example box. Skills has no width: it takes what is left.
	  longTexts  the "wrap and cut" example: a slimmer first column, so its long texts wrap
	  wide       px, exactly as in Figma: wider than the box, so the table scrolls sideways.
	             Also the widths of the "more" columns (only the table settings drawer has them)
*/
export const columnWidths = {
	normal: { fullName: '22%', status: '10%', department: '14%', office: '12%', score: '18%' },
	longTexts: { fullName: '19%', status: '11%', department: '13%', office: '15%', score: '22%' },
	wide: {
		fullName: 260,
		status: 130,
		skills: 300,
		department: 240,
		office: 240,
		score: 260,
		employeeId: 140,
		login: 160,
		email: 240,
		phone: 200,
		startDate: 150,
		grade: 110,
		costCenter: 150
	}
};

/* The columns, named in the current examples language, with one set of widths filled in.
   more = true adds seven more columns after the usual six (for the table settings drawer:
   enough columns to scroll its list). Phone cannot be sorted, like Skills. */
export function columnsWith(widths, more = false) {
	const names = pick(content.tables.columns);
	const extra = [
		{ key: 'employeeId', label: names.employeeId, sortable: true },
		{ key: 'login', label: names.login, sortable: true },
		{ key: 'email', label: names.email, sortable: true },
		{ key: 'phone', label: names.phone },
		{ key: 'startDate', label: names.startDate, sortable: true },
		{ key: 'grade', label: names.grade, sortable: true },
		{ key: 'costCenter', label: names.costCenter, sortable: true }
	];
	return [
		{ key: 'fullName', label: names.fullName, sortable: true },
		{ key: 'status', label: names.status, sortable: true },
		{ key: 'skills', label: names.skills },
		{ key: 'department', label: names.department, sortable: true },
		{ key: 'office', label: names.office, sortable: true },
		{ key: 'score', label: names.score, sortable: true, align: 'end' },
		...(more ? extra : [])
	].map((column) => ({ ...column, width: widths[column.key] }));
}
