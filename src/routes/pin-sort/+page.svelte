<!--
	PIN / UNPIN + SORT — a prototype of the column list in table settings, where a column
	is pinned and the table is sorted right from the list, with one click.
	The table next to the list follows it at once: order, shown columns, pin and sort.

	Figma:  habibi-library → "Table settings" → "Pin / Unpin + Sort"
	        https://www.figma.com/design/8FWSbY8d6RouJYeI2acNsl/habibi-library?node-id=40008328-28492

	What to try:
		- point at a row: a grey arrow (sort) and a grey pin show up
		- click the pin: that column is pinned. Only ONE column is pinned — the one
		  pinned before is unpinned. Click the pinned pin again: unpinned
		- click the arrow: the table is sorted by that column, ↓ first, then ↑, then off.
		  Only ONE column sorts — the sort before is switched off
		- drag a row by its grip to change the order; switch a column off to hide it
		- the table: the pinned column moves to the front and stays when the table scrolls
		  sideways. Its headers sort too, the same way as the arrows in the list
		- "Revert changes": everything back to how it was when the page opened

	Files:
		+page.svelte          this page: the list and what pinning and sorting do
		PinSortRow.svelte     one row of the list
		PinIcon.svelte        the two pin icons (not in the design system yet)
		StatePanel.svelte     the switches in the dark bar at the bottom: theme and direction
		prototype.svelte.js   what the StatePanel switches

	Nothing here is in the design system: if the idea works, the row and the pin icons
	move into src/lib (ask first — see README rule 7).
-->
<script>
	import { flip } from 'svelte/animate';
	import { cubicOut } from 'svelte/easing';
	import { Button, Table } from '#lib';
	import { getEmployees, formatScore } from '../ds/employees.js';
	import PinSortRow from './PinSortRow.svelte';
	import StatePanel from './StatePanel.svelte';
	import { proto } from './prototype.svelte.js';

	// How the list looks when the page opens, and after "Revert changes".
	const start = {
		// `key` is the field of a table row; `width` is the table column's width in px
		columns: [
			{ key: 'fullName', label: 'Employee', width: 220, visible: true },
			{ key: 'status', label: 'Status', width: 130, visible: true },
			{ key: 'skills', label: 'Skills', width: 200, visible: true },
			{ key: 'department', label: 'Department', width: 170, visible: true },
			{ key: 'office', label: 'Office', width: 150, visible: true },
			{ key: 'score', label: 'Score', width: 200, align: 'end', visible: true }
		],
		pinnedKey: 'fullName', // '' = nothing pinned
		sortKey: 'fullName', // '' = not sorted
		sortDirection: 'down' // 'down' | 'up'
	};

	let columns = $state(structuredClone(start.columns));
	let pinnedKey = $state(start.pinnedKey);
	let sortKey = $state(start.sortKey);
	let sortDirection = $state(start.sortDirection);

	// One pinned column at most: pinning another one unpins the one before.
	function pin(key) {
		pinnedKey = pinnedKey === key ? '' : key;
	}

	// One sorted column at most. Clicks on the same column: ↓, then ↑, then off.
	function sortBy(key) {
		if (sortKey !== key) {
			sortKey = key;
			sortDirection = 'down';
		} else if (sortDirection === 'down') {
			sortDirection = 'up';
		} else {
			sortKey = '';
		}
	}

	/* ---------- The table: built from the list above ---------- */

	const employees = getEmployees(); // made-up people, the same as in the docs

	// Shown columns in the list's order; the pinned one goes to the front.
	let tableColumns = $derived(
		columns
			.filter((column) => column.visible)
			.map((column) => ({ ...column, sortable: true, pinned: column.key === pinnedKey }))
			.sort((a, b) => b.pinned - a.pinned)
	);
	// Every column has a width (a pinned column needs one), so the table is as wide as
	// all of them together, and scrolls sideways when the window is narrower.
	let tableWidth = $derived(tableColumns.reduce((sum, column) => sum + column.width, 0));

	// The text a cell shows, also used for sorting.
	function textOf(row, key) {
		if (key === 'skills') return row.skills.join(', ');
		if (key === 'score') return formatScore(row.score);
		return row[key];
	}

	// ↓ = big to small (Z → A), ↑ = small to big (A → Z): the same as the Table's arrows.
	let rows = $derived.by(() => {
		if (!sortKey) return employees;
		const sorted = [...employees].sort((a, b) =>
			sortKey === 'score' ? a.score - b.score : textOf(a, sortKey).localeCompare(textOf(b, sortKey))
		);
		return sortDirection === 'down' ? sorted.reverse() : sorted;
	});

	function revert() {
		columns = structuredClone(start.columns);
		pinnedKey = start.pinnedKey;
		sortKey = start.sortKey;
		sortDirection = start.sortDirection;
	}

	/* ---------- Dragging rows (the same as the DragRow demo, ds/table-settings/ColumnList) ---------- */

	const MOVE_MS = 120; // how long a row takes to slide into its new place. Short = crisp
	let draggedKey = $state(''); // the row being dragged now; '' = none
	let sliding = false; // a sliding row passing under the pointer must not swap straight back

	function startDrag(event, key) {
		draggedKey = key;
		event.dataTransfer.effectAllowed = 'move';
		event.dataTransfer.setData('text/plain', key); // Firefox only drags when something is set
	}

	// While dragging over another row, the dragged one moves into its place right away.
	function dragOver(event, key) {
		event.preventDefault(); // "a drop is allowed here"
		if (!draggedKey || draggedKey === key || sliding) return;

		const from = columns.findIndex((column) => column.key === draggedKey);
		const to = columns.findIndex((column) => column.key === key);
		const reordered = [...columns];
		const [moved] = reordered.splice(from, 1);
		reordered.splice(to, 0, moved);
		columns = reordered;

		sliding = true;
		setTimeout(() => (sliding = false), MOVE_MS);
	}

	// Theme and direction go onto <html>, so every component follows (see the README).
	// When the person leaves the prototype, the site gets its own look back.
	$effect(() => {
		const html = document.documentElement;
		html.dataset.theme = proto.theme;
		html.dir = proto.rtl ? 'rtl' : 'ltr';
		return () => {
			delete html.dataset.theme;
			html.removeAttribute('dir');
		};
	});
</script>

<svelte:head>
	<title>Pin / Unpin + Sort</title>
</svelte:head>

<main class="page">
	<div class="table">
		<Table
			columns={tableColumns}
			{rows}
			minWidth={tableWidth}
			{sortKey}
			sortDirection={sortDirection === 'down' ? 'desc' : 'asc'}
			onsort={sortBy}
		>
			{#snippet cell(row, column)}{textOf(row, column.key)}{/snippet}
		</Table>
	</div>

	<section class="card" aria-label="Columns">
		<div class="list">
			{#each columns as column (column.key)}
				<!-- The wrapper is there for the animation: Svelte animates elements, not components. -->
				<div animate:flip={{ duration: MOVE_MS, easing: cubicOut }}>
					<PinSortRow
						label={column.label}
						bind:visible={column.visible}
						pinned={pinnedKey === column.key}
						sort={sortKey === column.key ? sortDirection : ''}
						onpin={() => pin(column.key)}
						onsort={() => sortBy(column.key)}
						draggable="true"
						dragging={draggedKey === column.key}
						ondragstart={(event) => startDrag(event, column.key)}
						ondragover={(event) => dragOver(event, column.key)}
						ondrop={(event) => event.preventDefault()}
						ondragend={() => (draggedKey = '')}
					/>
				</div>
			{/each}
		</div>
		<div class="revert">
			<Button size="m" onclick={revert}>Revert changes</Button>
		</div>
	</section>
</main>

<StatePanel />

<style>
	/* The table takes the room that is left; the list sits next to it, at the end. */
	.page {
		display: flex;
		align-items: flex-start;
		gap: 24px;
		height: calc(100vh - var(--state-bar-height)); /* room for the StateBar */
		padding: 24px;
		background: var(--uncolorful-grey-background);
	}
	.table {
		flex: 1;
		min-width: 0;
		max-height: 100%;
		display: flex;
		flex-direction: column;
		border-radius: var(--radius-l);
		background: var(--uncolorful-grey-surface);
		overflow: hidden;
	}
	/* Sizes from Figma: 12px above and below, 4px at the sides, 8px between list and button. */
	.card {
		display: flex;
		flex-direction: column;
		gap: 8px;
		flex: none;
		width: 400px;
		padding: 12px 4px;
		border-radius: var(--radius-l);
		background: var(--uncolorful-grey-surface);
	}
	.list {
		display: flex;
		flex-direction: column;
		gap: 4px;
	}
	.revert {
		display: flex;
		padding: 0 4px;
	}
	.revert :global(.hb-btn) {
		flex: 1;
	}
</style>
