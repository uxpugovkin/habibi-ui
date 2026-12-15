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
	How to reorder: drag a row by its grip. The other rows make room while you drag,
	sliding into their new place in a quick 120ms (Svelte's flip animation).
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

	let draggedKey = $state(''); // the row being dragged now; '' = none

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
</script>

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

<style>
	.list {
		display: flex;
		flex-direction: column;
		gap: 4px;
	}
	/* In the popover the rows touch (Figma). */
	.list--tight {
		gap: 0;
	}
</style>
