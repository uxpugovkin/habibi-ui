<!--
	STATE PANEL — the tiny floating panel for whoever reviews the prototype.
	It is NOT part of the product. It switches:

		Theme     Light · Dark · Olive · Olive Night  (Figma: Olive Night)
		Right-to-left
		Reset     puts back the slots, events, filters and folds of the start

	It only changes `proto` and `schedule` (see prototype.svelte.js); the screen reacts to it.

	Use — once, at the end of the prototype page:
		<StatePanel />
-->
<script>
	import { Button, Select, Switch } from '#lib';
	import { proto, schedule, resetSchedule, notify } from './prototype.svelte.js';

	let open = $state(true);

	const themes = [
		{ value: 'light', label: 'Light' },
		{ value: 'dark', label: 'Dark' },
		{ value: 'olive', label: 'Olive' },
		{ value: 'olive-night', label: 'Olive Night' }
	];

	function reset() {
		resetSchedule();
		notify('Back to the start');
	}
</script>

<!-- Hidden while a drawer or dialog is open, so it never covers their buttons. -->
<aside class="panel" aria-label="Prototype states" hidden={Boolean(schedule.panel)}>
	{#if open}
		<div class="panel__card">
			<div class="panel__head">
				<span class="hb-text-body-e-bold">Prototype states</span>
				<Button mode="ghost" icon="minus" label="Hide the panel" onclick={() => (open = false)} />
			</div>

			<div class="panel__row">
				<span class="hb-text-body-d">Theme</span>
				<div class="panel__select">
					<Select options={themes} bind:value={proto.theme} aria-label="Theme" />
				</div>
			</div>
			<div class="panel__row">
				<span class="hb-text-body-d">Right-to-left</span>
				<Switch bind:checked={proto.rtl} label="Right-to-left" />
			</div>
			<div class="panel__row">
				<span class="hb-text-body-d">Slots</span>
				<Button icon="refresh" onclick={reset}>Reset</Button>
			</div>
		</div>
	{:else}
		<Button icon="tune" label="Prototype states" onclick={() => (open = true)} />
	{/if}
</aside>

<style>
	.panel {
		position: fixed;
		bottom: 16px;
		inset-inline-end: 16px;
		z-index: 100;
	}
	/* No cast shadows: a 1px line sets the panel apart from the page. */
	.panel > :global(.hb-btn) {
		box-shadow: 0 0 0 1px var(--uncolorful-grey-border);
	}
	.panel__card {
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding: 8px 12px 12px;
		border-radius: var(--radius-l);
		background: var(--uncolorful-grey-surface);
		box-shadow: 0 0 0 1px var(--uncolorful-grey-border);
	}
	.panel__head,
	.panel__row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
	}
	.panel__head {
		color: var(--uncolorful-grey-tertiary);
		text-transform: uppercase;
		letter-spacing: 0.04em;
	}
	.panel__row > span {
		color: var(--uncolorful-grey-secondary);
	}
	.panel__select {
		width: 136px;
	}
</style>
