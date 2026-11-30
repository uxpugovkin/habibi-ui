<!--
	DATE FIELD — a box that shows a date (or a range of dates) and opens a small calendar.

	Figma:  madirect-habibi → the "Date" / "Dates" fields of the drawers and dialogs
	        (text, calendar icon at the end; red with a message when wrong)
	Local to this prototype: habibi-library has no Date Picker yet ("Not moved yet" in the
	README). It wears the library's field look (field.css), so it sits well next to TextInput.

	Use:
		<DateField label="Date" bind:from={date} />                       ← one date
		<DateField label="Dates" range bind:from bind:to />               ← a range
		<DateField label="Dates" range bind:from bind:to error="Choose the dates" />

	Props:
		from, to   the dates, as "2024-01-02". Use bind:. `to` only with `range`
		range      true = pick two dates: the first click starts the range, the second ends it
		label      text above the box
		error      error message under the box. When set, the field turns red
		disabled   true = cannot be changed (dashed line)
-->
<script>
	import { Button, Icon } from '#lib';
	import { formatDates, toDate, toIso, WEEKDAYS } from './data.js';

	let {
		from = $bindable(''),
		to = $bindable(''),
		range = false,
		label = '',
		error = '',
		disabled = false
	} = $props();

	let open = $state(false);
	let picking = $state(false); // range: the first date is chosen, waiting for the second
	// svelte-ignore state_referenced_locally
	let month = $state(toDate(from || '2024-01-01'));

	const MONTH_NAMES = [
		'January',
		'February',
		'March',
		'April',
		'May',
		'June',
		'July',
		'August',
		'September',
		'October',
		'November',
		'December'
	];

	// The weeks of the shown month, Monday first; empty places before the 1st.
	let cells = $derived.by(() => {
		const first = new Date(month.getFullYear(), month.getMonth(), 1, 12);
		const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
		const blanks = (first.getDay() + 6) % 7;
		return [
			...Array(blanks).fill(null),
			...Array.from({ length: count }, (_, i) =>
				toIso(new Date(month.getFullYear(), month.getMonth(), i + 1, 12))
			)
		];
	});

	function shift(by) {
		month = new Date(month.getFullYear(), month.getMonth() + by, 1, 12);
	}

	function pick(iso) {
		if (!range) {
			from = iso;
			open = false;
		} else if (!picking) {
			from = iso;
			to = '';
			picking = true;
		} else {
			if (iso < from) [from, to] = [iso, from];
			else to = iso;
			picking = false;
			open = false;
		}
	}

	const inRange = (iso) => from && to && iso >= from && iso <= to;
	const isEdge = (iso) => iso === from || iso === to;
</script>

<svelte:window
	onclick={() => (open = false)}
	onkeydown={(event) => event.key === 'Escape' && (open = false)}
/>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div
	class="hb-field date"
	class:hb-field--error={error}
	class:hb-field--disabled={disabled}
	onclick={(event) => event.stopPropagation()}
>
	{#if label}<span class="hb-field__label">{label}</span>{/if}

	<button
		class="hb-field__body date__box"
		type="button"
		{disabled}
		aria-expanded={open}
		onclick={() => (open = !open)}
	>
		<span class="date__text" class:date__text--empty={!from}>
			{from ? formatDates(from, range ? to || from : '') : 'Not selected'}
		</span>
		<Icon name="calendar" size={20} />
	</button>

	{#if error}<span class="hb-field__tips"><span>{error}</span></span>{/if}

	{#if open}
		<div class="calendar" role="dialog" aria-label="Pick {range ? 'dates' : 'a date'}">
			<div class="calendar__head">
				<Button mode="ghost" icon="chevron-left" label="Previous month" onclick={() => shift(-1)} />
				<span class="hb-text-body-c-bold"
					>{MONTH_NAMES[month.getMonth()]} {month.getFullYear()}</span
				>
				<Button mode="ghost" icon="chevron-right" label="Next month" onclick={() => shift(1)} />
			</div>
			<div class="calendar__grid">
				{#each WEEKDAYS as name (name)}
					<span class="calendar__weekday hb-text-body-e">{name}</span>
				{/each}
				{#each cells as iso, i (iso ?? `blank-${i}`)}
					{#if iso}
						<button
							type="button"
							class="calendar__day hb-text-body-c"
							class:calendar__day--in={inRange(iso)}
							class:calendar__day--edge={isEdge(iso)}
							onclick={() => pick(iso)}
						>
							{toDate(iso).getDate()}
						</button>
					{:else}
						<span></span>
					{/if}
				{/each}
			</div>
			{#if range}
				<p class="calendar__hint hb-text-body-d">
					{picking ? 'Now pick the last date' : 'Pick the first date'}
				</p>
			{/if}
		</div>
	{/if}
</div>

<style>
	.date {
		position: relative;
	}
	.date__box {
		width: 100%;
		border: 0;
		font: inherit;
		text-align: start;
		cursor: pointer;
	}
	.date__text {
		flex: 1;
		min-width: 0;
		color: var(--field-text);
		font: var(--text-body-b);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.date__text--empty {
		color: var(--field-placeholder);
	}

	/* The calendar: a card under the box. */
	.calendar {
		position: absolute;
		top: calc(100% + 4px);
		inset-inline-end: 0;
		z-index: 5;
		display: flex;
		flex-direction: column;
		gap: 8px;
		width: 264px;
		padding: 8px;
		border-radius: var(--radius-l);
		background: var(--uncolorful-grey-surface);
		box-shadow:
			0 0 0 1px var(--uncolorful-grey-border),
			var(--shadow-default-l);
		color: var(--uncolorful-grey-primary);
	}
	.calendar__head {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}
	.calendar__grid {
		display: grid;
		grid-template-columns: repeat(7, 1fr);
		gap: 2px;
	}
	.calendar__weekday {
		padding: 4px 0;
		color: var(--uncolorful-grey-tertiary);
		text-align: center;
	}
	.calendar__day {
		height: 32px;
		border: 0;
		border-radius: var(--radius-m);
		background: transparent;
		color: var(--uncolorful-grey-primary);
		cursor: pointer;
	}
	.calendar__day:hover {
		background: var(--uncolorful-grey-border);
	}
	.calendar__day--in {
		background: var(--boring-blue-90);
		color: var(--boring-blue-50);
	}
	.calendar__day--edge,
	.calendar__day--edge:hover {
		background: var(--boring-blue-50);
		color: var(--boring-blue-90);
	}
	.calendar__hint {
		margin: 0;
		color: var(--uncolorful-grey-tertiary);
		text-align: center;
	}
</style>
