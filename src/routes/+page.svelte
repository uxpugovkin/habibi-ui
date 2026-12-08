<!--
	HOME PAGE — what lives in this repo: a side menu of everything, a greeting and
	a card for each guide and prototype.

	Figma:  habibi-library → "homepage"
	        https://www.figma.com/design/8FWSbY8d6RouJYeI2acNsl/habibi-library?node-id=40008402-2

	The side menu is the library Tree. Picking an item opens its page:
		Foundations, Data Input, Data Output   → the component's own docs page (/ds/button, …)
		Guides                                 → the guide's own page (/ds/tables, …)
		Prototypes                             → the prototype (/abac-to-be, …)

	When you add a prototype folder under src/routes, add it to `prototypes` below:
	it then shows in the menu and as a card.
	The cards have no hover or pressed look yet (they come later from Figma).
-->
<script>
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { Tree } from '#lib';
	import { slug } from './ds/menu.js';
	import logo from './home-logo.svg';
	import picture from './home-picture.png';

	// A component of the docs: its own page, /ds/<slug of its Demo title>.
	const doc = (label, title = label) => ({
		id: title,
		label,
		href: resolve('/ds/[component]', { component: slug(title) })
	});

	// Wide cards span two of the three columns (as in Figma).
	const guides = [
		{
			id: 'tables',
			label: 'Tables',
			card: 'All you need to know about tables',
			wide: true,
			path: '/ds/tables'
		},
		{ id: 'table-settings', label: 'Table Settings', path: '/ds/table-settings' }
	];
	const prototypes = [
		{ id: 'abac-to-be', label: 'ABAC (to be)', path: '/abac-to-be' },
		{ id: 'edit-attributes', label: 'ABAC (edit mode)', path: '/edit-attributes' },
		{ id: 'rego-playground', label: 'Rego-playground', wide: true, path: '/rego-playground' }
	];

	const page = (item, icon) => ({ ...item, icon, href: resolve(item.path) });

	const menu = [
		{
			id: 'foundations',
			label: 'Foundations',
			open: true,
			children: [
				doc('Colors', 'Colours'),
				doc('Icons'),
				doc('Typo', 'Typography'),
				doc('Shadows', 'Radius and shadows')
			]
		},
		{
			id: 'data-input',
			label: 'Data Input',
			open: true,
			children: [
				doc('Button'),
				doc('Inputs', 'TextInput'),
				doc('Checkbox'),
				doc('Chips', 'Chip'),
				doc('Radio'),
				doc('Switch'),
				doc('Slider')
			]
		},
		{
			id: 'data-output',
			label: 'Data Output',
			open: true,
			children: [
				doc('Avatar'),
				doc('Badge'),
				doc('Empty Screens', 'EmptyState'),
				doc('Marker'),
				doc('Tag'),
				doc('Notification'),
				doc('Tabs'),
				doc('Table'),
				doc('Tooltip'),
				doc('Tree'),
				doc('Skeleton'),
				doc('Splitter'),
				doc('Drag and Drop', 'DragRow')
			]
		},
		{ id: 'guides', label: 'Guides', open: true, children: guides.map((g) => page(g, 'doc')) },
		{
			id: 'prototypes',
			label: 'Prototypes',
			open: true,
			children: prototypes.map((p) => page(p, 'link'))
		}
	];

	// Guides with a card, then the prototypes — the order of the Figma grid.
	const cards = [...guides.filter((g) => g.card), ...prototypes];
</script>

<svelte:head>
	<title>Habibi-UI</title>
</svelte:head>

<div class="home">
	<aside class="side hb-scroll">
		<div class="side__head">
			<img src={logo} alt="" width="32" height="36" />
			<div class="side__titles">
				<span class="side__title">Habibi-UI</span>
				<span class="side__by hb-text-body-d">by Konstantin P</span>
			</div>
		</div>
		<nav class="side__menu" aria-label="Habibi-UI">
			<Tree nodes={menu} onselect={(item) => item && goto(item.href)} />
		</nav>
	</aside>

	<main class="content">
		<header class="greeting">
			<h1 class="greeting__name hb-text-display-b">
				Habibi-UI
				<img class="greeting__picture" src={picture} alt="" width="44" height="44" />
			</h1>
			<p class="greeting__lead hb-text-h1">
				The design system, moved from Figma into code — and the prototypes built with it
			</p>
		</header>

		<div class="cards">
			{#each cards as card (card.id)}
				<a class="card" class:card--wide={card.wide} href={resolve(card.path)}>
					<span class="card__title hb-text-body-a-bold">{card.card ?? card.label}</span>
				</a>
			{/each}
		</div>
	</main>
</div>

<style>
	.home {
		display: flex;
		align-items: flex-start;
		min-height: 100vh;
		background: var(--uncolorful-grey-background);
	}

	/* ---------- Side menu: stays in view while the page scrolls ---------- */
	.side {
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
	}
	.side__head {
		display: flex;
		gap: 8px;
		padding: 8px 16px;
	}
	.side__titles {
		display: flex;
		flex-direction: column;
		justify-content: center;
		height: 36px;
	}
	.side__title {
		margin-bottom: -4px; /* the two lines sit close together, as in Figma */
		font: var(--text-body-a-bold);
		color: var(--uncolorful-grey-primary);
	}
	.side__by {
		padding-inline-start: 2px;
		color: var(--uncolorful-grey-tertiary);
	}
	.side__menu {
		padding: 8px;
	}

	/* ---------- Content ---------- */
	.content {
		flex: 1;
		min-width: 0;
		min-height: 100vh;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 16px;
		padding: 36px 24px;
		background: var(--uncolorful-grey-surface);
	}
	.greeting,
	.cards {
		width: 100%;
		max-width: 1140px;
	}
	.greeting {
		padding-block: 32px;
	}
	.greeting__name {
		display: inline-flex;
		align-items: center;
		gap: 10px;
		margin: 0;
		color: var(--uncolorful-grey-primary);
	}
	.greeting__picture {
		align-self: flex-end;
		margin-bottom: 10px;
		border-radius: var(--radius-full);
	}
	.greeting__lead {
		max-width: 600px;
		margin: 0;
		color: var(--uncolorful-grey-tertiary);
	}

	/* ---------- Cards: three columns, wide cards take two ---------- */
	.cards {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 8px;
	}
	.card {
		display: flex;
		flex-direction: column;
		min-height: 328px;
		padding: 12px 16px;
		border-radius: 8px;
		background: var(--uncolorful-grey-background);
		text-decoration: none;
	}
	.card--wide {
		grid-column: span 2;
	}
	.card__title {
		color: var(--pure-100);
		opacity: 0.88;
	}
</style>
