<!--
	SCHEDULE GRID — the hierarchy on the left, one column per day, the slots of every store.

	Figma:  madirect-habibi → "Data" (header "Grid" + body "Schedule"), mode = Schedule
	        level · weekday · schedule-cell · timeslot · timeslot-actions · override-tag

	Use:
		<ScheduleGrid />

	What it does:
		- the day names and the hierarchy stay in view while the grid scrolls both ways
		- Search keeps the rows whose name matches (with everything under them)
		- a click on a row's name folds or unfolds what is under it
		- a row that is not a store shows, for each day, the number of slots under it and
		  the settings overridden under it. Its numbers follow the slots added and deleted
		- a store shows its slots: + adds one, the bin deletes the day's slots,
		  hover on a slot offers edit and delete. A past day is grey and read-only
		- the scheme chips of the toolbar hide the slots of other schemes
-->
<script>
	import { Button, Marker, TextInput } from '#lib';
	import { days, levels } from './data.js';
	import {
		schedule,
		initialSlots,
		addSlot,
		deleteSlot,
		clearDay,
		toggleRow,
		notBuilt
	} from './prototype.svelte.js';
	import LevelRow from './LevelRow.svelte';
	import OverrideTag from './OverrideTag.svelte';
	import Timeslot from './Timeslot.svelte';

	let query = $state('');

	// The stores under every row, to keep the row's numbers in step with the slots.
	const storesUnder = {};
	function findStores(row) {
		const found = row.store ? [row.id] : (row.children ?? []).flatMap(findStores);
		storesUnder[row.id] = found;
		return found;
	}
	levels.forEach(findStores);

	/** The rows a search leaves: a match keeps everything under it; others stay for their matches. */
	function search(rows, text) {
		if (!text) return rows;
		return rows.flatMap((row) => {
			if (row.name.toLowerCase().includes(text)) return [row];
			const children = search(row.children ?? [], text);
			return children.length ? [{ ...row, children }] : [];
		});
	}

	/** The tree as a flat list of visible rows, with the state of each nesting guide. */
	function flatten(rows) {
		const list = [];
		const walk = (items, ancestors) => {
			for (const row of items) {
				const open = row.children?.length && !schedule.collapsed.includes(row.id);
				list.push({ row, ancestors });
				if (open) walk(row.children, [...ancestors, row.id]);
			}
		};
		walk(rows, []);

		// The last visible row of each branch: that is where its guide finishes.
		const last = {};
		list.forEach((item, index) => item.ancestors.forEach((id) => (last[id] = index)));

		return list.map((item, index) => {
			const { row, ancestors } = item;
			const open = row.children?.length && !schedule.collapsed.includes(row.id);
			const guides = ancestors.map((id) => (last[id] === index ? 'finish' : 'middle'));
			guides.push(open ? 'start' : 'closed');
			return { row, guides, collapsed: !open && Boolean(row.children?.length) };
		});
	}

	let rows = $derived(flatten(search(levels, query.trim().toLowerCase())));

	/** A row's number of slots that day: the made-up total, plus what was added or deleted. */
	function slotCount(row, day) {
		const change = storesUnder[row.id].reduce(
			(sum, id) => sum + schedule.slots[id][day].length - initialSlots[id][day].length,
			0
		);
		return (row.cells[day].count + change).toLocaleString('en-US');
	}

	function visibleSlots(storeId, day) {
		const list = schedule.slots[storeId][day];
		if (!schedule.schemes.length) return list;
		return list.filter((slot) => schedule.schemes.includes(slot.scheme));
	}

	const columnClass = (day) => (day.past || day.weekend ? 'col--dim' : 'col--lit');
</script>

<div class="data">
	<div class="grid hb-scroll">
		<!-- Day names -->
		<div class="head head--levels">
			<TextInput big icon="search" label="Search" bind:value={query} />
		</div>
		{#each days as day, d (day.label)}
			<div class="head head--day {columnClass(day)}" class:head--last={d === days.length - 1}>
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
			<div class="levels">
				<LevelRow {row} {guides} {collapsed} onToggle={() => toggleRow(row.id)} />
			</div>

			{#each days as day, d (day.label)}
				{#if row.store}
					{@const slots = visibleSlots(row.id, d)}
					<div class="cell cell--slots {columnClass(day)}">
						{#each slots as slot (slot.id)}
							<Timeslot
								{slot}
								past={day.past}
								onedit={() => notBuilt('Editing a slot')}
								ondelete={() => deleteSlot(row.id, d, slot.id)}
							/>
						{/each}
						{#if !day.past}
							<div class="slot-actions">
								<Button icon="plus" label="Add slot" onclick={() => addSlot(row.id, d)} />
								<Button
									icon="delete"
									label="Delete the slots of {day.label}"
									disabled={!schedule.slots[row.id][d].length}
									onclick={() => clearDay(row.id, d)}
								/>
							</div>
						{/if}
					</div>
				{:else}
					<div class="cell cell--count {columnClass(day)}">
						<span class="cell__count hb-text-body-c">{slotCount(row, d)}</span>
						{#each row.cells[d].overrides as type (type)}
							<OverrideTag {type} past={day.past} below={r === 0} />
						{/each}
					</div>
				{/if}
			{/each}
		{:else}
			<p class="nothing hb-text-body-c">Nothing is called “{query}”.</p>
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
		grid-template-columns: 312px repeat(9, 200px);
		grid-auto-rows: auto;
		align-content: start;
		height: 100%;
		overflow: auto;
		padding-bottom: 48px; /* the last row can scroll out of the fade */
	}

	/* ---------- Column colours ----------
	   Days that can be planned are on the surface; past days and the weekend are darker. */
	.col--lit {
		background: var(--uncolorful-grey-surface);
	}
	.col--dim {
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
	.head--levels :global(.hb-field) {
		width: 100%;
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

	.nothing {
		grid-column: 1 / -1;
		margin: 0;
		padding: 16px 12px;
		color: var(--uncolorful-grey-tertiary);
	}
</style>
