<!--
	The frame around EVERY page of the site.
	It loads the design tokens once, so all pages get colours, fonts and sizes,
	and it counts visits of the docs and the prototypes (see goatcounter.js).

	The home page and the docs (/ds…) share one navigation: SiteNav at the start,
	the page next to it, and one dark state bar at the bottom (LibraryStateBar).
	The prototypes fill the whole window with their own product screens, so they get
	no navigation and no bar from here (they have their own StatePanel).
-->
<script>
	import '#lib/tokens/index.css';
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { countVisit } from './goatcounter.js';
	import SiteNav from './SiteNav.svelte';
	import LibraryStateBar from './LibraryStateBar.svelte';

	let { children } = $props();

	afterNavigate((navigation) => countVisit(navigation));

	// By route, not by address: the address has the site's base path in front, and while the
	// pages are built into HTML the paths are relative. The route is the same everywhere.
	let withNav = $derived(page.route.id === '/' || !!page.route.id?.startsWith('/ds'));
</script>

<svelte:head>
	<title>Habibi UI</title>
</svelte:head>

{#if withNav}
	<div class="site">
		<SiteNav />
		<div class="site__page">{@render children()}</div>
	</div>
	<LibraryStateBar />
{:else}
	{@render children()}
{/if}

<style>
	.site {
		display: flex;
		align-items: flex-start;
		min-height: 100vh;
		background: var(--uncolorful-grey-background);
	}
	.site__page {
		flex: 1;
		min-width: 0;
		min-height: 100vh;
	}
	/* The navigation stops above the state bar instead of hiding under it. */
	.site :global(.site-nav) {
		height: calc(100vh - var(--state-bar-height));
	}
	/* Every page (docs and prototypes) is at least 1024px wide. A narrower window scrolls
	   sideways; phones show the page zoomed out to fit (see the viewport script in app.html). */
	:global(html) {
		min-width: 1024px;
	}
</style>
