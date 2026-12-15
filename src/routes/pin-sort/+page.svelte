<!--
	PIN / UNPIN + SORT — a prototype of the column list in table settings, where a column
	is pinned and the table is sorted right from the list, with one click.

	Figma:  habibi-library → "Table settings" → "Pin / Unpin + Sort"
	        https://www.figma.com/design/8FWSbY8d6RouJYeI2acNsl/habibi-library?node-id=40008328-28492

	What to try:
		- point at a row: a grey arrow (sort) and a grey pin show up
		- click the pin: that column is pinned. Only ONE column is pinned — the one
		  pinned before is unpinned. Click the pinned pin again: unpinned
		- click the arrow: the table is sorted by that column, ↓ first, then ↑, then off.
		  Only ONE column sorts — the sort before is switched off
		- drag a row by its grip to change the order; switch a column off to hide it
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
	import { Button } from '#lib';
	import PinSortRow from './PinSortRow.svelte';
	import StatePanel from './StatePanel.svelte';
	import { proto } from './prototype.svelte.js';

	// How the list looks when the page opens, and after "Revert changes".
	const start = {
		columns: [
			{ key: 'employee', label: 'Employee', visible: true },
			{ key: 'status', label: 'Status', visible: true },
			{ key: 'skills', label: 'Skills', visible: true },
			{ key: 'department', label: 'Department', visible: true },
			{ key: 'office', label: 'Office', visible: true },
			{ key: 'score', label: 'Score', visible: true }
		],
		pinnedKey: 'employee', // '' = nothing pinned
		sortKey: 'employee', // '' = not sorted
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
	.page {
		display: flex;
		align-items: center;
		justify-content: center;
		height: calc(100vh - var(--state-bar-height)); /* room for the StateBar */
		padding: 24px;
		background: var(--uncolorful-grey-background);
	}
	/* Sizes from Figma: 12px above and below, 4px at the sides, 8px between list and button. */
	.card {
		display: flex;
		flex-direction: column;
		gap: 8px;
		width: 400px;
		max-width: 100%;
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
