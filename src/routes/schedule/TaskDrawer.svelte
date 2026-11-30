<!--
	TASK DRAWER — create a task for a store (a slot or an event), or edit one.

	Figma:  madirect-habibi → page "calendar"
	        "Create — Slot"   Default · Focus · Filled · Error · Result ("Created N slots")
	        "Create — Event"  the same with Type = Event: a range of dates, no time
	        "Update — Slot"   Unchanged · Focus · Changed · Error · Result. Only the time changes
	        "Update — Event"  the same for an event. Only the dates change
	        Entry points: + under a day (create), the pencil on a slot or event (edit).

	Use (the page opens it through schedule.panel):
		<TaskDrawer panel={{ kind: 'task', store, day }} />
		<TaskDrawer panel={{ kind: 'edit-slot', store, day, slot }} />
		<TaskDrawer panel={{ kind: 'edit-event', event }} />

	Checks run when Create / Save is pressed; after that each field says what is wrong and the
	button waits until everything is right. Save stays off while nothing has changed.
-->
<script>
	import { Button, MultiSelect, Segmented, TextInput } from '#lib';
	import { allLevels, days, schemes } from './data.js';
	import {
		schedule,
		close,
		open,
		hhmm,
		minutes,
		createSlots,
		createEvent,
		updateSlot,
		updateEvent
	} from './prototype.svelte.js';
	import DateField from './DateField.svelte';
	import Drawer from './Drawer.svelte';

	let { panel } = $props();

	// svelte-ignore state_referenced_locally
	const { kind } = panel;
	const editing = kind !== 'task';
	// svelte-ignore state_referenced_locally
	const event = panel.event;
	// svelte-ignore state_referenced_locally
	const slot = panel.slot;
	// svelte-ignore state_referenced_locally
	const storeId = event ? event.store : panel.store.id;
	const found = allLevels.find((item) => item.row.id === storeId);
	const crumbs = [found.parents.at(-1)?.name, found.row.name].filter(Boolean);

	// ---------- The form ----------

	// svelte-ignore state_referenced_locally
	const startDate = editing ? (event ? event.from : days[panel.day].iso) : days[panel.day].iso;

	let type = $state(kind === 'edit-event' ? 'event' : 'slot');
	let chosen = $state(
		event ? [...event.schemes] : slot ? [slot.scheme] : schedule.scheme ? [schedule.scheme] : []
	);
	let from = $state(startDate);
	let to = $state(event ? event.to : startDate);
	let times = $state(
		slot ? [{ start: hhmm(slot.from), end: hhmm(slot.to) }] : [{ start: '09:00', end: '13:00' }]
	);
	let tried = $state(false);

	const schemeOptions = schemes.map((s) => ({ value: s.id, label: s.label }));
	const types = [
		{ value: 'slot', label: 'Slot' },
		{ value: 'event', label: 'Event' }
	];
	const today = days.find((day) => day.today).iso;

	// ---------- Checks ----------

	function timeErrors(time) {
		const start = minutes(time.start);
		const end = minutes(time.end, true);
		return {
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
		schemes: chosen.length ? '' : 'Choose at least one scheme',
		date: !from
			? 'Choose a date'
			: type === 'event' && !to
				? 'Choose the last date'
				: from < today && !editing
					? 'This day is over'
					: '',
		times: type === 'slot' ? times.map(timeErrors) : []
	});
	let valid = $derived(
		!errors.schemes && !errors.date && errors.times.every((e) => !e.start && !e.end)
	);
	// What the person sees: nothing before the first try.
	let shown = $derived(tried ? errors : { schemes: '', date: '', times: [] });

	let changed = $derived(
		slot
			? times[0].start !== hhmm(slot.from) || times[0].end !== hhmm(slot.to)
			: event
				? from !== event.from || to !== event.to
				: true
	);

	// ---------- Actions ----------

	function submit() {
		tried = true;
		if (!valid) return;
		const parsed = times.map((t) => ({ from: minutes(t.start), to: minutes(t.end, true) }));
		if (kind === 'edit-slot') updateSlot(storeId, panel.day, slot.id, parsed[0].from, parsed[0].to);
		else if (kind === 'edit-event') updateEvent(event.id, from, to);
		else if (type === 'slot') createSlots(storeId, from, chosen, parsed);
		else createEvent(storeId, chosen, from, to);
	}

	function remove() {
		if (slot) open('delete-slot', { store: panel.store, day: panel.day, slot });
		else open('delete-event', { event });
	}
</script>

<Drawer
	{crumbs}
	title={kind === 'task' ? 'Create task' : kind === 'edit-slot' ? 'Edit slot' : 'Edit event'}
	id={slot ? `ID ${slot.id}` : event ? `ID ${event.id}` : ''}
	onclose={close}
>
	<MultiSelect
		label="Schemes"
		placeholder="Not selected"
		options={schemeOptions}
		bind:value={chosen}
		error={shown.schemes}
		disabled={editing}
	/>

	<div class="row">
		<div class="type">
			<span class="hb-text-body-d">Type</span>
			<Segmented options={types} bind:value={type} disabled={editing} class="type__switch" />
		</div>
		{#if type === 'event'}
			<DateField label="Dates" range bind:from bind:to error={shown.date} />
		{:else}
			<DateField label="Date" bind:from error={shown.date} disabled={editing} />
		{/if}
	</div>

	{#if type === 'slot'}
		<section class="card">
			<h3 class="hb-text-body-b-bold">Time</h3>
			{#each times as time, i (i)}
				<div class="time">
					<TextInput
						label="Start"
						placeholder="HH:MM"
						bind:value={time.start}
						error={shown.times[i]?.start}
						inputmode="numeric"
					/>
					<TextInput
						label="End"
						placeholder="HH:MM"
						bind:value={time.end}
						error={shown.times[i]?.end}
						inputmode="numeric"
					/>
					{#if !editing}
						<Button
							appearance="danger"
							mode="primary"
							icon="delete"
							label="Remove this timeslot"
							disabled={times.length === 1}
							onclick={() => times.splice(i, 1)}
						/>
					{/if}
				</div>
			{/each}
			{#if !editing}
				<div>
					<Button
						appearance="accent"
						mode="ghost"
						size="m"
						icon="plus"
						onclick={() => times.push({ start: '', end: '' })}
					>
						Add timeslot
					</Button>
				</div>
			{/if}
		</section>
	{/if}

	{#snippet footer()}
		<Button
			appearance="accent"
			mode="primary"
			size="m"
			disabled={(tried && !valid) || (editing && !changed)}
			onclick={submit}
		>
			{editing ? 'Save' : 'Create'}
		</Button>
		<Button appearance="accent" mode="ghost" size="m" onclick={close}>Cancel</Button>
		{#if editing}
			<span class="foot__space"></span>
			<Button
				appearance="danger"
				mode="primary"
				icon="delete"
				label={slot ? 'Delete slot' : 'Delete event'}
				onclick={remove}
			/>
		{/if}
	{/snippet}
</Drawer>

<style>
	.row {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 12px;
		align-items: start;
	}
	.type {
		display: flex;
		flex-direction: column;
		gap: 4px;
		color: var(--uncolorful-grey-primary);
	}
	.type :global(.type__switch) {
		display: flex;
	}
	.type :global(.type__switch > *) {
		flex: 1;
	}
	.card {
		display: flex;
		flex-direction: column;
		gap: 12px;
		padding: 16px;
		border-radius: var(--radius-l);
		background: var(--uncolorful-grey-surface);
	}
	.card h3 {
		margin: 0 0 4px;
		color: var(--uncolorful-grey-primary);
	}
	.time {
		display: grid;
		grid-template-columns: 128px 128px auto;
		gap: 8px;
		align-items: end;
		justify-content: start;
	}
	/* The bin lines up with the boxes, not with the error text under them. */
	.time > :global(.hb-btn) {
		align-self: start;
		margin-top: 20px;
	}
	.foot__space {
		flex: 1;
	}
</style>
