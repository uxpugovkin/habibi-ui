<!--
	SCHEDULE GRID — the hierarchy on the left, two weeks of days, the slots of every store.

	Figma:  madirect-habibi → "Data" (header "Grid" + body "Schedule"), mode = Schedule
	        level · weekday · schedule-cell · timeslot · timeslot-actions · override-tag

	Use:
		<ScheduleGrid />

	What it does:
		- 14 days, Mon Jan 1 … Sun Jan 14, scrolled sideways; the day names and the hierarchy
		  stay in view while the grid scrolls both ways
		- the day columns are striped: dark, darker, dark, darker…
		- a click on a row's name folds or unfolds what is under it; its ⋮ menu starts the bulk flows
		- a row that is not a store shows, for each day, the number of slots under it and the
		  settings overridden under it. Its numbers follow the slots added and deleted
		- a store shows its events and slots: + creates a task, the bin deletes that day's slots,
		  hover on a slot or event offers edit and delete. A past day is grey and read-only
		- the scheme chosen in the toolbar hides the other schemes
		- the filter hides levels; the row the search found is scrolled to and highlighted
-->
<script>
	import { tick } from 'svelte';
	import { Button, Marker } from '#lib';
	import { days, levels, storesUnder } from './data.js';
	import { schedule, initialSlots, open, toggleRow } from './prototype.svelte.js';
	import LevelRow from './LevelRow.svelte';
	import OverrideTag from './OverrideTag.svelte';
	import SearchBox from './SearchBox.svelte';
	import Timeslot from './Timeslot.svelte';

	let scroller;
	let menuFor = $state('');

	/** Brings a row into the middle of the view (after a search). */
	async function scrollToRow(id) {
		await tick();
		scroller
			?.querySelector(`[data-row="${CSS.escape(id)}"]`)
			?.scrollIntoView({ block: 'center', behavior: 'smooth' });
	}

	/** The tree as a flat list of visible rows, with the state of each nesting guide. */
	function flatten() {
		const list = [];
		const visible = (row) =>
			!schedule.hidden.includes(row.id) && (!row.archived || schedule.archived);
		const walk = (items, ancestors) => {
			for (const row of items.filter(visible)) {
				const kids = (row.children ?? []).filter(visible);
				const isOpen = kids.length > 0 && !schedule.collapsed.includes(row.id);
				list.push({ row, ancestors, isOpen, hasKids: kids.length > 0 });
				if (isOpen) walk(kids, [...ancestors, row.id]);
			}
		};
		walk(levels, []);

		// The last visible row of each branch: that is where its guide finishes.
		const last = {};
		list.forEach((item, index) => item.ancestors.forEach((id) => (last[id] = index)));

		return list.map(({ row, ancestors, isOpen, hasKids }, index) => {
			const guides = ancestors.map((id) => (last[id] === index ? 'finish' : 'middle'));
			guides.push(isOpen ? 'start' : 'closed');
			return { row, guides, collapsed: hasKids && !isOpen };
		});
	}

	let rows = $derived(flatten());

	/** A row's number of slots that day: the made-up total, plus what was added or deleted. */
	function slotCount(row, day) {
		const change = storesUnder(row).reduce(
			(sum, store) =>
				sum + schedule.slots[store.id][day].length - initialSlots[store.id][day].length,
			0
		);
		return Math.max(row.cells[day].count + change, 0).toLocaleString('en-US');
	}

	/** "Set individually for 14 slots" — made up from the row's numbers, the same every time. */
	function overrideText(row, day, i) {
		const n = 2 + ((row.cells[day].count * 7 + i * 3) % 13);
		return `Set individually for ${n} slots`;
	}

	const matches = (ids) => !schedule.scheme || ids.includes(schedule.scheme);
	const slotsOf = (storeId, d) => schedule.slots[storeId][d].filter((s) => matches([s.scheme]));
	const eventsOf = (storeId, iso) =>
		schedule.events.filter(
			(e) => e.store === storeId && e.from <= iso && iso <= e.to && matches(e.schemes)
		);

	// Stripes: dark, darker, dark, darker…
	const stripe = (d) => (d % 2 === 0 ? 'col--dark' : 'col--darker');
</script>

<div class="data">
	<div class="grid hb-scroll" bind:this={scroller}>
		<!-- Day names -->
		<div class="head head--levels">
			<SearchBox onpick={scrollToRow} />
		</div>
		{#each days as day, d (day.iso)}
			<div class="head {stripe(d)}" class:head--last={d === days.length - 1}>
				<span
					class="weekday hb-text-body-c"
					class:weekday--today={day.today}
					class:weekday--weekend={day.weekend}
				>
					{#if day.today}<Marker colour="accent-7" size="s" />{/if}
					{day.label}
				</span>
			</div>
		{/each}

		<!-- One line per visible level -->
		{#each rows as { row, guides, collapsed }, r (row.id)}
			{@const found = schedule.found === row.id}
			<div class="levels" class:found class:levels--menu={menuFor === row.id} data-row={row.id}>
				<LevelRow
					{row}
					{guides}
					{collapsed}
					onToggle={() => toggleRow(row.id)}
					menuOpen={menuFor === row.id}
					onMenu={(on) => (menuFor = on ? row.id : '')}
				/>
			</div>

			{#each days as day, d (day.iso)}
				{#if row.store}
					<div class="cell cell--slots {stripe(d)}" class:found>
						{#each eventsOf(row.id, day.iso) as event (event.id)}
							<Timeslot
								{event}
								past={day.past}
								onedit={() => open('edit-event', { event })}
								ondelete={() => open('delete-event', { event })}
							/>
						{/each}
						{#each slotsOf(row.id, d) as slot (slot.id)}
							<Timeslot
								{slot}
								past={day.past}
								onedit={() => open('edit-slot', { store: row, day: d, slot })}
								ondelete={() => open('delete-slot', { store: row, day: d, slot })}
							/>
						{/each}
						{#if !day.past}
							<div class="slot-actions">
								<Button
									icon="plus"
									label="Create a task on {day.label}"
									onclick={() => open('task', { store: row, day: d })}
								/>
								<Button
									icon="delete"
									label="Delete the slots of {day.label}"
									disabled={!schedule.slots[row.id][d].length}
									onclick={() => open('bulk-delete', { level: row, from: day.iso, to: day.iso })}
								/>
							</div>
						{/if}
					</div>
				{:else}
					<div class="cell cell--count {stripe(d)}" class:found>
						<span class="cell__count hb-text-body-c">{slotCount(row, d)}</span>
						{#each row.cells[d].overrides as type, i (type)}
							<OverrideTag {type} text={overrideText(row, d, i)} past={day.past} below={r === 0} />
						{/each}
					</div>
				{/if}
			{/each}
		{:else}
			<p class="nothing hb-text-body-c">
				The filter hides every level. Open the filter and press Clear.
			</p>
		{/each}
	</div>
</div>

<style>
	/* The box fills what is left of the screen; it fades out at the bottom, as in Figma. */
	.data {
		position: relative;
		flex: 1;
		min-height: 0;
	}
	.data::after {
		content: '';
		position: absolute;
		inset-inline: 0;
		bottom: 0;
		height: 48px;
		background: linear-gradient(transparent, var(--uncolorful-grey-background));
		pointer-events: none;
	}

	.grid {
		display: grid;
		grid-template-columns: 312px repeat(14, 176px);
		align-content: start;
		height: 100%;
		overflow: auto;
		padding-bottom: 48px; /* the last row can scroll out of the fade */
	}

	/* ---------- Day stripes: dark, darker, dark, darker… ---------- */
	.col--dark {
		background: var(--uncolorful-grey-surface);
	}
	.col--darker {
		background: var(--uncolorful-grey-background);
	}

	/* ---------- Header: stays at the top ---------- */
	.head {
		position: sticky;
		top: 0;
		z-index: 2;
		display: flex;
		align-items: center;
		height: 72px;
	}
	.head--levels {
		inset-inline-start: 0;
		z-index: 3;
		padding: 12px;
		background: var(--uncolorful-grey-surface);
		border-start-start-radius: var(--radius-m);
	}
	.head--last {
		border-start-end-radius: var(--radius-m);
	}
	.weekday {
		display: flex;
		align-items: center;
		gap: 4px;
		padding-inline: 8px;
		color: var(--uncolorful-grey-tertiary);
	}
	.weekday--today {
		color: var(--boring-blue-50);
	}
	.weekday--weekend {
		color: var(--traffic-light-red-50);
	}

	/* ---------- Left column: stays at the start ---------- */
	.levels {
		position: sticky;
		inset-inline-start: 0;
		z-index: 1;
		background: var(--uncolorful-grey-surface);
	}
	/* The row whose menu is open sits above the rows under it, so the menu is not covered. */
	.levels--menu {
		z-index: 4;
	}

	/* ---------- Day cells ---------- */
	.cell--count {
		display: flex;
		flex-wrap: wrap;
		align-content: center;
		align-items: center;
		gap: 4px;
		min-height: 48px;
		padding: 6px 8px;
	}
	.cell__count {
		flex: 1;
		color: var(--uncolorful-grey-tertiary);
	}
	.cell--slots {
		display: flex;
		flex-direction: column;
		gap: 6px;
		padding: 8px 4px;
	}
	.slot-actions {
		display: flex;
		gap: 4px;
	}

	/* ---------- The row the search found ("Found"), fading back ("Settled") ---------- */
	.levels,
	.cell {
		transition: background-color 0.8s;
	}
	.levels.found,
	.cell.found {
		background: var(--boring-blue-90);
		transition: none;
	}

	.nothing {
		grid-column: 1 / -1;
		margin: 0;
		padding: 16px 12px;
		color: var(--uncolorful-grey-tertiary);
	}
</style>
