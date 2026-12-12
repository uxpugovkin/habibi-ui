<!--
	STATE PICK — one switch in the prototype StateBar: "THEME  OLIVE ⌄".
	Click it and a list of choices opens above it; pick one and the list closes.
	It is a reviewer tool, NOT part of the design system — it only reuses the library Menu.

	Figma:  habibi-library → page "overview" → "prototype-settings" → "select"

	Use (inside a <StateBar>):
		<StatePick label="Theme" options={themes} bind:value={proto.theme} />

	Props:
		label     the grey name in front, e.g. "Theme"
		options   the choices: [{ value, label }, …]. A value can be anything (text, true/false…)
		value     the chosen value (bind it)
-->
<script>
	import { Icon, Menu, MenuItem } from '#lib';

	let { label, options, value = $bindable() } = $props();

	let open = $state(false);
	let picker; // the whole switch, to tell clicks inside it from clicks outside

	let current = $derived(options.find((option) => option.value === value));

	function choose(option) {
		value = option.value;
		open = false;
	}

	// Close the list on a click anywhere else, or on Escape.
	function closeOnOutsideClick(event) {
		if (open && !picker.contains(event.target)) open = false;
	}
	function closeOnEscape(event) {
		if (event.key === 'Escape') open = false;
	}
</script>

<svelte:window onclick={closeOnOutsideClick} onkeydown={closeOnEscape} />

<div class="pick" bind:this={picker}>
	<button
		class="pick__button hb-text-body-e"
		type="button"
		aria-haspopup="menu"
		aria-expanded={open}
		onclick={() => (open = !open)}
	>
		<span class="pick__label">{label}</span>
		<span class="pick__value">{current?.label}</span>
		<span class="pick__chevron">
			<Icon name={open ? 'chevron-up' : 'chevron-down'} size={16} />
		</span>
	</button>

	{#if open}
		<div class="pick__list">
			<Menu {label}>
				{#each options as option (option.value)}
					<MenuItem checked={option.value === value} onclick={() => choose(option)}>
						{option.label}
					</MenuItem>
				{/each}
			</Menu>
		</div>
	{/if}
</div>

<style>
	.pick {
		position: relative;
	}
	.pick__button {
		display: flex;
		align-items: center;
		gap: 4px;
		padding: 0;
		border: 0;
		background: transparent;
		cursor: pointer;
	}
	.pick__label {
		color: var(--uncolorful-grey-tertiary);
	}
	.pick__value,
	.pick__chevron {
		color: var(--uncolorful-grey-secondary);
	}
	.pick__button:hover .pick__value,
	.pick__button:hover .pick__chevron {
		color: var(--uncolorful-grey-primary);
	}
	/* Figma squeezes the 16px chevron into an 8px wide slot. */
	.pick__chevron {
		display: flex;
		justify-content: center;
		width: 8px;
	}
	/* The list opens upwards, 2px above the bar (the bar is 4px taller than the button),
	   lined up with the right edge of the switch, as in Figma. */
	.pick__list {
		position: absolute;
		bottom: calc(100% + 6px);
		right: 0;
	}
</style>
