<!--
	TIMESLOT — one work shift of a store on one day, or one day of an event.

	Figma:  madirect-habibi → "timeslot" (mode = Schedule)
	        price and rates, the time, the overridden settings, and the scheme colour as a
	        stripe on the trailing edge. Hover blurs the text and offers edit (pencil) and
	        delete (bin) — "Entry Points".

	Use:
		<Timeslot {slot} onedit={…} ondelete={…} />
		<Timeslot {slot} past />                       ← a day that is over: grey, no actions
		<Timeslot event={{ schemes, from, to }} … />   ← an event: its dates instead of a time

	Props:
		slot       { scheme, price, rates, from, to, overrides }
		event      { schemes, from, to } — use instead of `slot` for an event
		past       true = grey and read-only
		onedit     called by the pencil
		ondelete   called by the bin
-->
<script>
	import { Button } from '#lib';
	import { schemes, formatDates } from './data.js';
	import { timeRange } from './prototype.svelte.js';
	import OverrideTag from './OverrideTag.svelte';

	let { slot, event, past = false, onedit, ondelete } = $props();

	let ids = $derived(event ? event.schemes : [slot.scheme]);
	let chosen = $derived(ids.map((id) => schemes.find((s) => s.id === id)));
	let top = $derived(
		event
			? `Event · ${chosen.map((s) => s.label).join(', ')}`
			: `SAR ${slot.price} · ${slot.rates} rates`
	);
	let main = $derived(
		event ? formatDates(event.from, event.to).replace(/, \d{4}$/, '') : timeRange(slot)
	);
</script>

<article class="slot" class:slot--past={past} class:slot--event={event} aria-label="{top}, {main}">
	<div class="slot__text">
		<p class="slot__price hb-text-body-c">{top}</p>
		<p class="slot__time hb-text-body-b-bold">{main}</p>
		<div class="slot__badges">
			{#each slot?.overrides ?? [] as type (type)}
				<OverrideTag {type} {past} />
			{/each}
		</div>
	</div>

	<!-- One stripe per scheme (an event can have several). -->
	<span class="slot__accent">
		{#each chosen as scheme (scheme.id)}
			<span style:background="var(--{scheme.colour})"></span>
		{/each}
	</span>

	{#if !past}
		<div class="slot__actions">
			<Button
				mode="ghost"
				appearance="accent"
				icon="edit"
				label={event ? 'Edit event' : 'Edit slot'}
				onclick={onedit}
			/>
			<Button
				mode="ghost"
				appearance="danger"
				icon="delete"
				label={event ? 'Delete event' : 'Delete slot'}
				onclick={ondelete}
			/>
		</div>
	{/if}
</article>

<style>
	.slot {
		position: relative;
		border-radius: var(--radius-s);
		background: var(--boring-blue-90);
		overflow: hidden;
	}
	.slot__text {
		display: flex;
		flex-direction: column;
		padding-block: 8px;
		padding-inline: 8px 12px;
		transition: filter 0.15s;
	}
	.slot p {
		margin: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.slot__price {
		color: var(--boring-blue-60);
	}
	.slot__time {
		color: var(--boring-blue-50);
	}
	/* Room for one row of tags even when there are none: every slot is 82px tall. */
	.slot__badges {
		display: flex;
		flex-wrap: wrap;
		gap: 2px;
		min-height: 22px;
		padding-top: 4px;
	}
	.slot__accent {
		position: absolute;
		inset-block: 0;
		inset-inline-end: 0;
		display: flex;
		flex-direction: column;
		width: 4px;
	}
	.slot__accent > span {
		flex: 1;
	}

	/* An event: a thin edge, so it reads as "over several days", not as a shift. */
	.slot--event {
		box-shadow: inset 0 0 0 1px var(--boring-blue-70);
	}

	/* A day that is over: grey. */
	.slot--past {
		background: var(--uncolorful-grey-surface);
	}
	.slot--past .slot__price,
	.slot--past .slot__time {
		color: var(--uncolorful-grey-tertiary);
	}

	/* Hover (or keyboard focus inside): the text blurs, pencil and bin show in the middle. */
	.slot__actions {
		position: absolute;
		inset: 0;
		display: none;
		align-items: center;
		justify-content: center;
		gap: 8px;
	}
	.slot:hover .slot__actions,
	.slot:focus-within .slot__actions {
		display: flex;
	}
	.slot:not(.slot--past):hover .slot__text,
	.slot:not(.slot--past):focus-within .slot__text {
		filter: blur(3px);
	}
</style>
