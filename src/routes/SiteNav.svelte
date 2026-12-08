<!--
	SITE NAV — the one navigation of the site: the library Sidebar with a tree of everything.
	The same on the home page and on every docs page (see +layout.svelte).
	The prototypes have their own product screens and do not show it.

	Figma:  habibi-library → page "sidebar" → "sidebar-tree" (placed on "homepage")

	Use:
		<SiteNav />

	The tree is the library Tree, filled from ds/menu.js. Picking an item opens its page;
	the item of the page you are on is highlighted. All groups start open, as in Figma.
	Prototypes open in a new window (see README → "Add a prototype").
-->
<script>
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { Sidebar, Tree } from '#lib';
	import { groups, guides, prototypes } from './ds/menu.js';

	// Every node has its address as id, so the current page is easy to find.
	const nodes = [
		...groups.map((group) => ({
			id: group.id,
			label: group.label,
			open: true,
			children: group.items.map((item) => ({
				id: resolve('/ds/[component]', { component: item.slug }),
				label: item.label
			}))
		})),
		{
			id: 'guides',
			label: 'Guides',
			open: true,
			children: guides.map((g) => ({ id: resolve(g.path), label: g.label }))
		},
		{
			id: 'prototypes',
			label: 'Prototypes',
			open: true,
			children: prototypes.map((p) => ({
				id: resolve(p.path),
				label: p.label,
				icon: 'link',
				newWindow: true
			}))
		}
	];

	let current = $derived(page.url.pathname.replace(/\/$/, ''));

	// Rule: a prototype opens in a new window (it is a product of its own, not a page of
	// the site). The site stays where it was, so the tree is redrawn to drop the selection.
	let opened = $state(0);
	function openNode(node) {
		if (!node) return;
		if (node.newWindow) {
			window.open(node.id, '_blank', 'noopener');
			opened++;
		} else {
			goto(node.id);
		}
	}
</script>

<!-- The library Sidebar with a tree as its menu: "sidebar-tree" in Figma. -->
<Sidebar class="site-nav" title="Habibi-UI" subtitle="by Konstantin P">
	{#snippet logo()}
		<!-- The Sidebar has no link of its own, so the mark is the way back to the home page.
		     It is the Sidebar's default habibi mark, wrapped in a link. -->
		<a class="site-nav__home" href={resolve('/')} aria-label="Habibi-UI home">
			<svg width="32" height="32" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
				<path
					d="M16 4.53L13.16 7.37L2.84 2.84L5.67 0L16 4.53ZM29.16 2.84L18.84 7.37L16 4.53L26.33 0L29.16 2.84ZM27.47 16L24.63 13.16L29.16 2.84L32 5.67L27.47 16ZM29.16 29.16L24.63 18.84L27.47 16L32 26.33L29.16 29.16ZM16 27.47L26.33 32L29.16 29.16L18.84 24.63L16 27.47ZM2.84 29.16L5.67 32L16 27.47L13.16 24.63L2.84 29.16ZM4.53 16L7.37 18.84L2.84 29.16L0 26.33L4.53 16ZM4.53 16L7.37 13.16L2.84 2.84L0 5.67L4.53 16Z"
				/>
			</svg>
		</a>
	{/snippet}
	{#snippet menu()}
		<nav aria-label="Habibi-UI">
			{#key `${current} ${opened}`}
				<Tree {nodes} selected={current} onselect={openNode} />
			{/key}
		</nav>
	{/snippet}
</Sidebar>

<style>
	/* Stays in view, full height, while the page next to it scrolls. The look is the Sidebar's. */
	:global(.site-nav) {
		position: sticky;
		top: 0;
		height: 100vh;
	}
	.site-nav__home {
		display: flex;
		color: inherit;
	}
</style>
