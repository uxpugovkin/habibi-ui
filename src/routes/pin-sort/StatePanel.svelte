<!--
	STATE PANEL — the switches in the dark bar at the bottom, for whoever reviews the prototype.
	It is NOT part of the product.

		Direction   LTR · RTL
		Theme       Light · Dark · Olive Light · Olive Dark

	It only changes `proto` (see prototype.svelte.js); the page reacts to it.
	The bar itself is ../StateBar.svelte, one switch is ../StatePick.svelte.

	Use — once, at the end of the prototype page:
		<StatePanel />
-->
<script>
	import StateBar from '../StateBar.svelte';
	import StatePick from '../StatePick.svelte';
	import { proto } from './prototype.svelte.js';

	const themes = [
		{ value: 'light', label: 'Light' },
		{ value: 'dark', label: 'Dark' },
		{ value: 'olive', label: 'Olive Light' },
		{ value: 'olive-night', label: 'Olive Dark' }
	];
	const directions = [
		{ value: false, label: 'LTR' },
		{ value: true, label: 'RTL' }
	];
</script>

<StateBar>
	<StatePick label="Direction" options={directions} bind:value={proto.rtl} />
	<StatePick label="Theme" options={themes} bind:value={proto.theme} />
</StateBar>
