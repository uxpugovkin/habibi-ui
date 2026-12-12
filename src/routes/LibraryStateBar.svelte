<!--
	LIBRARY STATE BAR — the dark bar at the bottom of the home page and every docs page.
	The prototypes have their own (their StatePanel), with more switches.

		Theme       Light · Dark · Olive Light · Olive Dark
		Direction   LTR · English  /  RTL · Arabic
		            RTL turns the page right to left AND the examples into Arabic
		            (examples.lang, see ds/examples.svelte.js)

	Placed once by +layout.svelte, next to SiteNav. It stays while you move between
	library pages, so the theme and direction you picked stay too.
-->
<script>
	import StateBar from './StateBar.svelte';
	import StatePick from './StatePick.svelte';
	import { examples, directionOf } from './ds/examples.svelte.js';

	let theme = $state('light');

	const themes = [
		{ value: 'light', label: 'Light' },
		{ value: 'dark', label: 'Dark' },
		{ value: 'olive', label: 'Olive Light' },
		{ value: 'olive-night', label: 'Olive Dark' }
	];
	const directions = [
		{ value: 'en', label: 'LTR · English' },
		{ value: 'ar', label: 'RTL · Arabic' }
	];

	// Theme and direction go onto <html>, so the navigation and the page follow.
	// When the person leaves the library (opens a prototype), the attributes are removed.
	$effect(() => {
		const html = document.documentElement;
		html.dataset.theme = theme;
		html.dir = directionOf(examples.lang);
		return () => {
			delete html.dataset.theme;
			html.removeAttribute('dir');
		};
	});
</script>

<StateBar>
	<StatePick label="Theme" options={themes} bind:value={theme} />
	<StatePick label="Direction" options={directions} bind:value={examples.lang} />
</StateBar>
