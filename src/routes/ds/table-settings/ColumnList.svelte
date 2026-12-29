<!--
	COLUMN LIST — guide only. The columns of a table as rows you can drag into a new
	order, show or hide, pin, and sort by. Used by both table-settings examples
	(drawer and popover) and by the DragRow demo.

	Use:
		<ColumnList bind:columns bind:sortKey bind:sortDirection />

	Props:
		columns        the columns: { key, label, sortable, visible, pinned }, in order.
		               Use bind:columns — dragging, the switches and the pins change it.
		               A column that is not `sortable` gets no sort arrow
		sortKey        the column the table is sorted by. Use bind:sortKey.  Default "score"
		sortDirection  "desc" (↓) | "asc" (↑), as in <Table>. Use bind:sortDirection
		tight        true = the rows touch, no gap between them (the popover).  Default false
		minVisible   how many columns must stay visible. Once only that many are left,
		             their switch is locked on.  Default 2

	One pin, one sort (table settings rules 1.1 and 1.2):
		- pin a column: the pin before drops. Pin the pinned one again: unpinned
		- sort by a column: the sort before drops, ↓ first. The same column again: ↓ / ↑
	How to reorder: drag a row by its grip. With the keyboard: Tab to a grip, then ↑ / ↓. The other rows make room while you drag,
	sliding into their new place in a quick 120ms (Svelte's flip animation).
	Several at once: Shift + click rows to select them, then drag one of them — the
	selected rows move together, in their order. A plain click on a row, or Esc, clears
	the selection. Clicks on the arrow, the pin and the switch never select.
-->
<script>
	import { flip } from 'svelte/animate';
	import { cubicOut } from 'svelte/easing';
	import { DragRow } from '#lib';
	import { content } from '../content.js';
	import { pick } from '../examples.svelte.js';

	let {
		columns = $bindable([]),
		sortKey = $bindable('score'),
		sortDirection = $bindable('desc'),
		minVisible = 2,
		tight = false
	} = $props();

	const t = pick(content.tableSettings); // the example texts, in the current language

	let selectedKeys = $state([]); // rows picked with Shift + click
	let movingKeys = $state([]); // the rows being dragged now: one, or the selected ones

	// How long a row takes to slide into its new place. Short = crisp.
	const MOVE_MS = 120;
	// While rows slide, a row may pass under the pointer; without this pause it would
	// count as "dragged over" and swap straight back.
	let sliding = false;

	let visibleCount = $derived(columns.filter((column) => column.visible).length);

	// One pinned column at most: pinning another one unpins the one before.
	function pin(key) {
		columns = columns.map((column) => ({
			...column,
			pinned: column.key === key ? !column.pinned : false
		}));
	}

	// Exactly one sorted column: a new one starts with ↓; the same one again flips ↓ / ↑.
	function sortBy(key) {
		sortDirection = key === sortKey && sortDirection === 'desc' ? 'asc' : 'desc';
		sortKey = key;
	}

	// Shift + click picks a row or puts it back; a plain click clears the selection.
	// Clicks on the arrow, the pin and the switch (buttons and the switch's label) do not count.
	function clickRow(event, key) {
		if (event.target.closest('button, label')) return;
		if (!event.shiftKey) {
			selectedKeys = [];
		} else if (selectedKeys.includes(key)) {
			selectedKeys = selectedKeys.filter((other) => other !== key);
		} else {
			selectedKeys = [...selectedKeys, key];
		}
	}

	// ↑ / ↓ on a grip: the row swaps places with the one above (-1) or below (+1).
	function move(key, by) {
		const from = columns.findIndex((column) => column.key === key);
		const to = from + by;
		if (to < 0 || to >= columns.length) return;
		const next = [...columns];
		[next[from], next[to]] = [next[to], next[from]];
		columns = next;
	}

	// Dragging a selected row takes all selected rows along; any other row goes alone
	// (and the selection is cleared).
	function startDrag(event, key) {
		if (!selectedKeys.includes(key)) selectedKeys = [];
		movingKeys = selectedKeys.length ? selectedKeys : [key];
		event.dataTransfer.effectAllowed = 'move';
		event.dataTransfer.setData('text/plain', key); // Firefox only drags when something is set
	}

	// While dragging over another row, the dragged rows move next to it right away:
	// after it when they come from above, before it when they come from below.
	function dragOver(event, key) {
		event.preventDefault(); // "a drop is allowed here"
		if (!movingKeys.length || movingKeys.includes(key) || sliding) return;

		const isMoving = (column) => movingKeys.includes(column.key);
		const comingFromAbove =
			columns.findIndex(isMoving) < columns.findIndex((column) => column.key === key);

		const moving = columns.filter(isMoving); // in their current order
		const others = columns.filter((column) => !isMoving(column));
		let at = others.findIndex((column) => column.key === key);
		if (comingFromAbove) at += 1;
		others.splice(at, 0, ...moving);
		columns = others;

		sliding = true;
		setTimeout(() => (sliding = false), MOVE_MS);
	}
</script>

<svelte:window onkeydown={(event) => event.key === 'Escape' && (selectedKeys = [])} />

<div class="list" class:list--tight={tight}>
	{#each columns as column (column.key)}
		<!-- The wrapper is there for the animation: Svelte animates elements, not components. -->
		<div animate:flip={{ duration: MOVE_MS, easing: cubicOut }}>
			<DragRow
				label={column.label}
				bind:visible={column.visible}
				hideDisabled={visibleCount <= minVisible}
				pinned={column.pinned}
				sort={column.key === sortKey ? sortDirection : ''}
				onpin={() => pin(column.key)}
				onsort={column.sortable ? () => sortBy(column.key) : undefined}
				showLabel={t.show}
				sortLabel={t.sortBy}
				pinLabel={t.pin}
				unpinLabel={t.unpin}
				moveLabel={t.move}
				onmoveup={() => move(column.key, -1)}
				onmovedown={() => move(column.key, 1)}
				class={selectedKeys.includes(column.key) ? 'selected' : ''}
				onclick={(event) => clickRow(event, column.key)}
				draggable="true"
				dragging={movingKeys.includes(column.key)}
				ondragstart={(event) => startDrag(event, column.key)}
				ondragover={(event) => dragOver(event, column.key)}
				ondrop={(event) => event.preventDefault()}
				ondragend={() => (movingKeys = [])}
			/>
		</div>
	{/each}
</div>

<style>
	.list {
		display: flex;
		flex-direction: column;
		gap: 4px;
		user-select: none; /* Shift + click would select text otherwise */
	}
	/* Rows picked with Shift + click. Guide only for now — not a DragRow state yet. */
	.list :global(.hb-drag-row.selected) {
		background: var(--boring-blue-90);
	}
	/* In the popover the rows touch (Figma). */
	.list--tight {
		gap: 0;
	}
</style>
