<!--
	HOME PAGE — a greeting and a card for each prototype.
	The navigation next to it is the site's own (SiteNav, placed by +layout.svelte).

	Figma:  habibi-library → "homepage"
	        https://www.figma.com/design/8FWSbY8d6RouJYeI2acNsl/habibi-library?node-id=40008402-2

	The cards come from ds/menu.js (`prototypes`); the name on a card is its `card` text.
	The picture of a card is home/<prototype id>.webp: the card exported from Figma, already
	cropped, at twice its size (744 × 656) as a lossless WebP. A new prototype needs one.
	The cards have no hover or pressed look yet (they come later from Figma).

	The dark bar at the bottom (StateBar) switches the theme and the direction of the page,
	the same way it does in the prototypes.
-->
<script>
	import { resolve } from '$app/paths';
	import { prototypes } from './ds/menu.js';
	import picture from './home-picture.png';
	import StateBar from './StateBar.svelte';
	import StatePick from './StatePick.svelte';

	let theme = $state('light');
	let rtl = $state(false);

	const themes = [
		{ value: 'light', label: 'Light' },
		{ value: 'dark', label: 'Dark' },
		{ value: 'olive', label: 'Olive Light' },
		{ value: 'olive-night', label: 'Olive Dark' }
	];
	const directions = [
		{ value: false, label: 'LTR' },
		{ value: true, label: 'RTL' }
	];

	// Theme and direction go onto <html>, so the navigation follows too.
	// When the person leaves the home page, the docs get their own look back.
	$effect(() => {
		const html = document.documentElement;
		html.dataset.theme = theme;
		html.dir = rtl ? 'rtl' : 'ltr';
		return () => {
			delete html.dataset.theme;
			html.removeAttribute('dir');
		};
	});

	// Every picture in ./home, by prototype id.
	const pictures = Object.fromEntries(
		Object.entries(import.meta.glob('./home/*.webp', { eager: true, import: 'default' })).map(
			([file, url]) => [file.slice('./home/'.length, -'.webp'.length), url]
		)
	);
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
		{#each prototypes as card (card.id)}
			<!-- Rule: a prototype opens in a new window. -->
			<a class="card" href={resolve(card.path)} target="_blank" rel="noopener">
				{#if pictures[card.id]}
					<img class="card__picture" src={pictures[card.id]} alt="" width="372" height="328" />
				{/if}
				<span class="card__name hb-text-body-b">{card.card ?? card.label}</span>
			</a>
		{/each}
	</div>
</main>

<StateBar>
	<StatePick label="Theme" options={themes} bind:value={theme} />
	<StatePick label="Direction" options={directions} bind:value={rtl} />
</StateBar>

<style>
	.content {
		min-height: 100vh;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 16px;
		padding: 36px 24px calc(36px + var(--state-bar-height)); /* + room for the StateBar */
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

	/* ---------- Cards: three columns, the picture fills the card, the name on top ---------- */
	.cards {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 12px;
	}
	.card {
		position: relative;
		display: flex;
		align-items: flex-start;
		height: 328px;
		padding: 20px;
		overflow: hidden;
		border-radius: 8px;
		background: var(--uncolorful-grey-background);
		text-decoration: none;
	}
	.card__picture {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: left top; /* cropped from the top left, as in Figma */
	}
	.card__name {
		position: relative;
		padding: 6px 12px;
		border-radius: var(--radius-full);
		background: var(--uncolorful-grey-surface);
		color: var(--uncolorful-grey-secondary);
	}
</style>
