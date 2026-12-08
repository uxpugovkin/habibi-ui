<!--
	THE FRAME OF THE DOCS  —  everything under /ds
	Only the content column: the navigation comes from the site (../SiteNav.svelte,
	placed by ../+layout.svelte), the same as on the home page.

	For now there is no theme or right-to-left switch: the docs show the light theme
	and the examples in English. (examples.svelte.js still knows Arabic; a switch for it
	comes back later.)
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
