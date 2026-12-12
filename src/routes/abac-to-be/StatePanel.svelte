<!--
	STATE PANEL — the switches in the dark bar at the bottom, for whoever reviews the prototype.
	It is NOT part of the product. It switches what the screens pretend:

		Theme        Light · Dark · Olive Light · Olive Dark
		Direction    LTR · RTL
		Data         Ready · Loading · Empty · Error   what the server "answered"
		Comparison   Differs · Same · Nothing          what a comparison finds (users, snapshots)

	It only changes `proto` (see prototype.svelte.js); the screens react to it.
	The bar itself is ../StateBar.svelte, one switch is ../StatePick.svelte.

	Use — once, at the end of the prototype page:
		<StatePanel />

	To add a switch: add a field to `proto`, then one StatePick here.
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
	const dataStates = [
		{ value: 'ready', label: 'Ready' },
		{ value: 'loading', label: 'Loading' },
		{ value: 'empty', label: 'Empty' },
		{ value: 'error', label: 'Error' }
	];
	const compares = [
		{ value: 'diff', label: 'Differs' },
		{ value: 'same', label: 'Same' },
		{ value: 'nothing', label: 'Nothing' }
	];
</script>

<StateBar>
	<StatePick label="Theme" options={themes} bind:value={proto.theme} />
	<StatePick label="Direction" options={directions} bind:value={proto.rtl} />
	<StatePick label="Data" options={dataStates} bind:value={proto.data} />
	<StatePick label="Comparison" options={compares} bind:value={proto.compare} />
</StateBar>
