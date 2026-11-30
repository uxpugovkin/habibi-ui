<!--
	TIMESLOT — one work shift of a store on one day.

	Figma:  madirect-habibi → "timeslot" (mode = Schedule)
	        price and rates, the time, the overridden settings, and the scheme colour as a
	        stripe on the trailing edge. Hover offers edit / delete.

	Use:
		<Timeslot {slot} ondelete={() => …} />
		<Timeslot {slot} past />              ← a day that is over: grey, no actions

	Props:
		slot       { scheme, price, rates, from, to, overrides }
		past       true = grey and read-only
		ondelete   called by the delete button
		onedit     called by the edit button
-->
<script>
	import { Button } from '#lib';
	import { schemes } from './data.js';
	import { timeRange } from './prototype.svelte.js';
	import OverrideTag from './OverrideTag.svelte';

	let { slot, past = false, ondelete, onedit } = $props();

	let scheme = $derived(schemes.find((s) => s.id === slot.scheme));
</script>

<article class="slot" class:slot--past={past} aria-label="{scheme.label}, {timeRange(slot)}">
	<p class="slot__price hb-text-body-c">SAR {slot.price} · {slot.rates} rates</p>
	<p class="slot__time hb-text-body-b-bold">{timeRange(slot)}</p>
	<div class="slot__badges">
		{#each slot.overrides as type (type)}
			<OverrideTag {type} {past} />
		{/each}
	</div>
	<span class="slot__accent" style:background="var(--{scheme.colour})"></span>

	{#if !past}
		<div class="slot__actions">
			<Button mode="ghost" appearance="accent" icon="edit" label="Edit slot" onclick={onedit} />
			<Button
				mode="ghost"
				appearance="accent"
				icon="delete"
				label="Delete slot"
				onclick={ondelete}
			/>
		</div>
	{/if}
</article>

<style>
	.slot {
		position: relative;
		display: flex;
		flex-direction: column;
		padding-block: 8px;
		padding-inline: 8px 12px;
		border-radius: var(--radius-s);
		background: var(--boring-blue-90);
		overflow: hidden;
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
		width: 4px;
	}

	/* A day that is over: grey. */
	.slot--past {
		background: var(--uncolorful-grey-surface);
	}
	.slot--past .slot__price,
	.slot--past .slot__time {
		color: var(--uncolorful-grey-tertiary);
	}

	/* Edit and delete show on hover (and when a button inside has keyboard focus). */
	.slot__actions {
		position: absolute;
		top: 4px;
		inset-inline-end: 8px;
		display: none;
		border-radius: var(--radius-m);
		background: var(--boring-blue-90);
	}
	.slot:hover .slot__actions,
	.slot:focus-within .slot__actions {
		display: flex;
	}
</style>
