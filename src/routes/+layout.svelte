<!--
	The frame around EVERY page of the site.
	It loads the design tokens once, so all pages get colours, fonts and sizes,
	and it counts visits of the docs and the prototypes (see goatcounter.js).

	The home page and the docs (/ds…) share one navigation: SiteNav at the start,
	the page next to it. The prototypes fill the whole window with their own product
	screens, so they get no navigation from here.
-->
<script>
	import '#lib/tokens/index.css';
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { countVisit } from './goatcounter.js';
	import SiteNav from './SiteNav.svelte';

	let { children } = $props();

	afterNavigate((navigation) => countVisit(navigation));

	// By route, not by address: the address has the site's base path in front, and while the
	// pages are built into HTML the paths are relative. The route is the same everywhere.
	let withNav = $derived(page.route.id === '/' || !!page.route.id?.startsWith('/ds'));
	// Only the home page has the StateBar at the bottom (see +page.svelte).
	let withStateBar = $derived(page.route.id === '/');
</script>

<svelte:head>
	<title>Habibi UI</title>
</svelte:head>

{#if withNav}
	<div class="site" class:site--state-bar={withStateBar}>
		<SiteNav />
		<div class="site__page">{@render children()}</div>
	</div>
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
	/* The navigation stops above the StateBar instead of hiding under it. */
	.site--state-bar :global(.site-nav) {
		height: calc(100vh - var(--state-bar-height));
	}
</style>
