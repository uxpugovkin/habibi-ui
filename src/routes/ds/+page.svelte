<!--
	DESIGN SYSTEM DOCS  —  /ds
	One long page that shows every token and component, live.
	(The navigation next to it is the site's own: ../SiteNav.svelte.)

	The examples live in ./sections — one file per group. Each component also has a page
	of its own (/ds/button…, see [component]), made from the same section files.
	To document a new component: add a <Demo> to the right section file,
	and add an item for it to `groups` in menu.js.
-->
<script>
	import Foundations from './sections/Foundations.svelte';
	import Buttons from './sections/Buttons.svelte';
	import Forms from './sections/Forms.svelte';
	import Navigation from './sections/Navigation.svelte';
	import Status from './sections/Status.svelte';
	import Data from './sections/Data.svelte';
	import { examples } from './examples.svelte.js';
</script>

<svelte:head>
	<title>Design system · Habibi UI</title>
</svelte:head>

<!-- When the examples language changes, the sections are made again from scratch,
     so every example starts over with its texts in the new language. -->
{#key examples.lang}
	<div class="sections">
		<!-- The page's name, for screen readers: the section titles below are what you see. -->
		<h1 class="page-title">Design system</h1>
		<h2 class="hb-text-h2">Foundations</h2>
		<Foundations />
		<h2 class="hb-text-h2">Basics</h2>
		<Buttons />
		<h2 class="hb-text-h2">Forms</h2>
		<Forms />
		<h2 class="hb-text-h2">Navigation and choice</h2>
		<Navigation />
		<h2 class="hb-text-h2">Status and feedback</h2>
		<Status />
		<h2 class="hb-text-h2">Data and layout</h2>
		<Data />
	</div>
{/key}

<style>
	.sections {
		display: flex;
		flex-direction: column;
		gap: 24px;
	}
	h2 {
		margin: 24px 0 0;
	}
	.page-title + h2 {
		margin-top: 0;
	}
	.page-title {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
</style>
