<!--
	HOME PAGE — a greeting and a card for each guide and prototype.
	The navigation next to it is the site's own (SiteNav, placed by +layout.svelte).

	Figma:  habibi-library → "homepage"
	        https://www.figma.com/design/8FWSbY8d6RouJYeI2acNsl/habibi-library?node-id=40008402-2

	The cards come from ds/menu.js: the guides that have a `card` text, then every prototype.
	The cards have no hover or pressed look yet (they come later from Figma).
-->
<script>
	import { resolve } from '$app/paths';
	import { guides, prototypes } from './ds/menu.js';
	import picture from './home-picture.png';

	const cards = [...guides.filter((g) => g.card), ...prototypes];
</script>

<svelte:head>
	<title>Habibi-UI</title>
</svelte:head>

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
			<!-- Rule: a prototype opens in a new window; a guide opens here. -->
			<a
				class="card"
				class:card--wide={card.wide}
				href={resolve(card.path)}
				target={prototypes.includes(card) ? '_blank' : undefined}
				rel={prototypes.includes(card) ? 'noopener' : undefined}
			>
				<span class="card__title hb-text-body-a-bold">{card.card ?? card.label}</span>
			</a>
		{/each}
	</div>
</main>

<style>
	.content {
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
