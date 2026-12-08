<!--
	SITE NAV — the one navigation of the site: the Habibi mark, then a tree of everything.
	The same on the home page and on every docs page (see +layout.svelte).
	The prototypes have their own product screens and do not show it.

	Figma:  habibi-library → "homepage" → "github-sidebar"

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
	import { Tree } from '#lib';
	import { groups, guides, prototypes } from './ds/menu.js';
	import logo from './home-logo.svg';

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

<aside class="nav hb-scroll">
	<a class="nav__head" href={resolve('/')}>
		<img src={logo} alt="" width="32" height="36" />
		<span class="nav__titles">
			<span class="nav__title">Habibi-UI</span>
			<span class="nav__by hb-text-body-d">by Konstantin P</span>
		</span>
	</a>
	<nav class="nav__tree" aria-label="Habibi-UI">
		{#key `${current} ${opened}`}
			<Tree {nodes} selected={current} onselect={openNode} />
		{/key}
	</nav>
</aside>

<style>
	/* Stays in view while the page next to it scrolls. */
	.nav {
		position: sticky;
		top: 0;
		flex: none;
		display: flex;
		flex-direction: column;
		gap: 12px;
		width: 232px;
		height: 100vh;
		padding: 8px 0 16px;
		overflow-y: auto;
		background: var(--uncolorful-grey-background);
	}
	.nav__head {
		display: flex;
		gap: 8px;
		padding: 8px 16px;
		text-decoration: none;
	}
	.nav__titles {
		display: flex;
		flex-direction: column;
		justify-content: center;
		height: 36px;
	}
	.nav__title {
		margin-bottom: -4px; /* the two lines sit close together, as in Figma */
		font: var(--text-body-a-bold);
		color: var(--uncolorful-grey-primary);
	}
	.nav__by {
		padding-inline-start: 2px;
		color: var(--uncolorful-grey-tertiary);
	}
	.nav__tree {
		padding: 8px;
	}
</style>
