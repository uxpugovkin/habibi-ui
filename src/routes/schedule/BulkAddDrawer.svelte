<!--
	BULK ADD DRAWER — "Add slots in bulk" for a level and everything under it.

	Figma:  madirect-habibi → page "calendar" → "Create — Bulk"
	        Default · Focus · Filled · Error · Result ("Created 2,826 slots in 6 geo points")
	        Entry point: the ⋮ menu of a level → Bulk → Add slots.

	Use (the page opens it through schedule.panel):
		<BulkAddDrawer panel={{ kind: 'bulk-add', level }} />

	One scheme, a range of dates, and patterns. A pattern is a group of timeslots; each
	timeslot has its own weekdays. Every upcoming date in the range on one of those weekdays
	gets the timeslot, in every geo point under the level.
-->
<script>
	import { Button, MultiSelect, Select, TextInput } from '#lib';
	import { allLevels, schemes, WEEKDAYS } from './data.js';
	import { schedule, close, minutes, createBulk } from './prototype.svelte.js';
	import DateField from './DateField.svelte';
	import Drawer from './Drawer.svelte';

	let { panel } = $props();

	// svelte-ignore state_referenced_locally
	const level = panel.level;
	const found = allLevels.find((item) => item.row.id === level.id);
	const crumbs = [found.parents.at(-1)?.name, level.name].filter(Boolean);

	const schemeOptions = schemes.map((s) => ({ value: s.id, label: s.label }));
	const dayOptions = WEEKDAYS.map((name, i) => ({ value: i, label: name }));
	const newRow = () => ({ days: [], start: '00:00', end: '23:59' });

	let scheme = $state(schedule.scheme);
	let from = $state('');
	let to = $state('');
	let patterns = $state([{ rows: [newRow()] }]);
	let tried = $state(false);

	function rowErrors(row) {
		const start = minutes(row.start);
		const end = minutes(row.end, true);
		return {
			days: row.days.length ? '' : 'Choose the days',
			start: start === null ? 'Use the HH:MM format' : '',
			end:
				end === null
					? 'Use the HH:MM format'
					: start !== null && end <= start
						? 'Must be after the start'
						: ''
		};
	}

	let errors = $derived({
		scheme: scheme ? '' : 'Choose a scheme',
		dates: from && to ? '' : 'Choose the dates',
		rows: patterns.map((p) => p.rows.map(rowErrors))
	});
	let valid = $derived(
		!errors.scheme &&
			!errors.dates &&
			errors.rows.flat().every((e) => !e.days && !e.start && !e.end)
	);
	const none = { days: '', start: '', end: '' };
	const shownRow = (p, r) => (tried ? errors.rows[p][r] : none);

	function submit() {
		tried = true;
		if (!valid) return;
		const flat = patterns.flatMap((p) =>
			p.rows.map((row) => ({
				days: row.days,
				times: [{ from: minutes(row.start), to: minutes(row.end, true) }]
			}))
		);
		createBulk(level, scheme, from, to, flat);
	}
</script>

<Drawer {crumbs} title="Add slots in bulk" width={728} onclose={close}>
	<div class="pair">
		<Select
			label="Schemes"
			placeholder="Not selected"
			options={schemeOptions}
			bind:value={scheme}
			error={tried ? errors.scheme : ''}
		/>
		<DateField label="Dates" range bind:from bind:to error={tried ? errors.dates : ''} />
	</div>

	{#each patterns as pattern, p (p)}
		<section class="card">
			<div class="card__head">
				<h3 class="hb-text-body-b-bold">Pattern {p + 1}</h3>
				{#if patterns.length > 1}
					<Button
						mode="ghost"
						icon="close"
						label="Remove pattern {p + 1}"
						onclick={() => patterns.splice(p, 1)}
					/>
				{/if}
			</div>
			{#each pattern.rows as row, r (r)}
				<div class="slot-row">
					<MultiSelect
						label="Days"
						placeholder="Not selected"
						options={dayOptions}
						bind:value={row.days}
						error={shownRow(p, r).days}
					/>
					<TextInput
						label="Start"
						placeholder="HH:MM"
						bind:value={row.start}
						error={shownRow(p, r).start}
					/>
					<TextInput
						label="End"
						placeholder="HH:MM"
						bind:value={row.end}
						error={shownRow(p, r).end}
					/>
					<Button
						appearance="danger"
						mode="primary"
						icon="delete"
						label="Remove this timeslot"
						disabled={pattern.rows.length === 1}
						onclick={() => pattern.rows.splice(r, 1)}
					/>
				</div>
			{/each}
			<div>
				<Button
					appearance="accent"
					mode="ghost"
					size="m"
					icon="plus"
					onclick={() =>
						pattern.rows.push({ ...newRow(), days: [...(pattern.rows.at(-1)?.days ?? [])] })}
				>
					Add timeslot
				</Button>
			</div>
		</section>
	{/each}

	<div class="center">
		<Button
			appearance="accent"
			mode="ghost"
			size="m"
			icon="plus"
			onclick={() => patterns.push({ rows: [newRow()] })}
		>
			Add pattern
		</Button>
	</div>

	{#snippet footer()}
		<Button appearance="accent" mode="primary" size="m" disabled={tried && !valid} onclick={submit}>
			Create
		</Button>
		<Button appearance="accent" mode="ghost" size="m" onclick={close}>Cancel</Button>
	{/snippet}
</Drawer>

<style>
	.pair {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 12px;
		align-items: start;
	}
	.card {
		display: flex;
		flex-direction: column;
		gap: 12px;
		padding: 16px;
		border-radius: var(--radius-l);
		background: var(--uncolorful-grey-surface);
	}
	.card__head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		min-height: 28px;
	}
	.card h3 {
		margin: 0;
		color: var(--uncolorful-grey-primary);
	}
	.slot-row {
		display: grid;
		grid-template-columns: 1fr 145px 145px auto;
		gap: 12px;
		align-items: start;
	}
	/* The bin lines up with the boxes, not with the labels above them. */
	.slot-row > :global(.hb-btn) {
		margin-top: 20px;
	}
	.center {
		display: flex;
		justify-content: center;
	}
</style>
