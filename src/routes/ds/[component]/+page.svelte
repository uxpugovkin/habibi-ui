<!--
	ONE COMPONENT PAGE  —  /ds/button, /ds/textinput, …
	Shows a single <Demo> of the docs, on a page of its own.
	(The top bar and the side menu around it come from ../+layout.svelte.)

	It uses the same section files as the long /ds page: it tells every <Demo> which one
	is wanted (the "ds-only" context), and the others draw nothing. So an example is
	written once and shows up both on /ds and on its own page.
-->
<script>
	import { setContext } from 'svelte';
	import Foundations from '../sections/Foundations.svelte';
	import Buttons from '../sections/Buttons.svelte';
	import Forms from '../sections/Forms.svelte';
	import Navigation from '../sections/Navigation.svelte';
	import Status from '../sections/Status.svelte';
	import Data from '../sections/Data.svelte';
	import { examples } from '../examples.svelte.js';

	let { data } = $props();

	// A function, so going from one component page to the next updates the Demos.
	setContext('ds-only', () => data.slug);
</script>

<svelte:head>
	<title>{data.title} · Habibi UI</title>
</svelte:head>

<!-- Made again from scratch when the examples language or the component changes. -->
{#key `${examples.lang} ${data.slug}`}
	<Foundations />
	<Buttons />
	<Forms />
	<Navigation />
	<Status />
	<Data />
{/key}
