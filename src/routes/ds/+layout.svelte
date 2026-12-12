<!--
	THE FRAME OF THE DOCS  —  everything under /ds
	Only the content column: the navigation comes from the site (../SiteNav.svelte,
	placed by ../+layout.svelte), the same as on the home page.

	Theme and direction are switched in the dark bar at the bottom (../LibraryStateBar.svelte).
	Direction RTL also turns the examples into Arabic (see examples.svelte.js).
-->
<script>
	let { children } = $props();
</script>

<main class="content">
	{@render children()}
</main>

<style>
	.content {
		max-width: 1264px; /* 1216px examples (the size they have in Figma) + padding */
		margin: 0 auto;
		padding: 24px 24px 96px;
	}
	/* Code (CSS names, class names) always reads left to right, also in right-to-left mode. */
	.content :global(code) {
		direction: ltr;
		unicode-bidi: isolate;
	}
</style>
