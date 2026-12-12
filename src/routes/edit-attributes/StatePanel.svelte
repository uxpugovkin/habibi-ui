<!--
	STATE PANEL — the switches in the dark bar at the bottom, for whoever reviews the prototype.
	It is NOT part of the product. It switches what the screens pretend:

		Theme       Light · Dark · Olive Light · Olive Dark
		Direction   LTR · RTL
		Data        Ready · Loading · Error   what the server "answered" when the page opened
		Save        Saves · Fails             what the server answers to "Save"
		                                      (Fails: the changed rows turn red, "Error")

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
		{ value: 'error', label: 'Error' }
	];
	const saves = [
		{ value: 'success', label: 'Saves' },
		{ value: 'failure', label: 'Fails' }
	];
</script>

<StateBar>
	<StatePick label="Theme" options={themes} bind:value={proto.theme} />
	<StatePick label="Direction" options={directions} bind:value={proto.rtl} />
	<StatePick label="Data" options={dataStates} bind:value={proto.data} />
	<StatePick label="Save" options={saves} bind:value={proto.save} />
</StateBar>
