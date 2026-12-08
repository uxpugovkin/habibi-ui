<!--
	THE FRAME OF THE DOCS  —  everything under /ds
	A top bar, a side menu fixed to the left edge, and the page content centred
	in the space next to it.

	The top bar has two switches for checking the design system:
	  - Theme            changes the colours of the whole site
	  - Arabic examples  switches only the EXAMPLES to Arabic, right to left.
	                     The docs text, the bar and the side menu stay English
	                     (see examples.svelte.js and content.js).

	The side menu lists every component (each has its own page, /ds/button…) and the
	guides. To add a page to it, add a line to `menu` or `guides` in menu.js.
-->
<script>
	import { examples } from './examples.svelte.js';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { Select, Switch, Button } from '#lib';
	import { menu, guides, slug } from './menu.js';

	let { children } = $props();

	const themes = [
		{ value: 'light', label: 'Light' },
		{ value: 'dark', label: 'Dark' },
		{ value: 'olive', label: 'Olive' },
		{ value: 'olive-night', label: 'Olive Night' }
	];

	let theme = $state('light');
	let arabic = $state(false);

	// The examples read this (see examples.svelte.js).
	$effect(() => {
		examples.lang = arabic ? 'ar' : 'en';
	});

	// The theme goes onto <html>, so the whole site follows (see tokens/colours.css).
	$effect(() => {
		document.documentElement.dataset.theme = theme;
	});
</script>

<header class="bar">
	<Button mode="ghost" icon="arrow-left" href={resolve('/')} label="Home" />
	<strong class="hb-text-body-b-bold">Habibi UI</strong>
	<span class="bar__space"></span>
	<Switch bind:checked={arabic}>Arabic examples (right-to-left)</Switch>
	<div class="bar__theme"><Select options={themes} bind:value={theme} aria-label="Theme" /></div>
</header>

<div class="layout">
	<nav class="side">
		{#each menu as section}
			<div class="hb-text-body-e-bold side__group">{section.group}</div>
			{#each section.items as item}
				{@const href = resolve('/ds/[component]', { component: slug(item) })}
				<a
					class="hb-text-body-c"
					{href}
					aria-current={page.url.pathname === href ? 'page' : undefined}>{item}</a
				>
			{/each}
		{/each}

		<div class="hb-text-body-e-bold side__group">Guidelines</div>
		{#each guides as guide}
			<a
				class="hb-text-body-c"
				href={resolve(guide.path)}
				aria-current={page.url.pathname === resolve(guide.path) ? 'page' : undefined}
				>{guide.label}</a
			>
		{/each}
	</nav>

	<main class="content">
		{@render children()}
	</main>
</div>

<style>
	/* ---------- Top bar (stays visible while scrolling) ---------- */
	.bar {
		position: sticky;
		top: 0;
		z-index: 20;
		display: flex;
		align-items: center;
		gap: 16px;
		height: 56px;
		padding: 0 24px;
		border-bottom: 1px solid var(--uncolorful-grey-border);
		background: var(--uncolorful-grey-surface);
	}
	.bar__space {
		flex: 1;
	}
	.bar__theme {
		width: 140px;
	}

	/* ---------- Side menu (fixed) + content (centred next to it) ---------- */
	/* The menu stays put at the left edge, under the top bar.
	   The rest of the window is a flex box that centres the content column;
	   it starts after the menu (the 200px of room on its left). */
	.layout {
		display: flex;
		justify-content: center;
		padding-inline-start: 200px;
	}
	.side {
		position: fixed;
		top: 56px;
		bottom: 0;
		inset-inline-start: 0;
		display: flex;
		flex-direction: column;
		width: 200px;
		padding: 16px 12px;
		overflow-y: auto;
	}
	.side__group {
		margin: 16px 8px 4px;
		color: var(--uncolorful-grey-tertiary);
	}
	.side a {
		padding: 2px 8px;
		border-radius: var(--radius-m);
		color: var(--uncolorful-grey-primary);
		text-decoration: none;
	}
	.side a:hover {
		background: var(--uncolorful-grey-border);
	}
	/* The page you are on. */
	.side a[aria-current='page'] {
		background: var(--boring-blue-90);
		color: var(--boring-blue-50);
	}
	/* Code (CSS names, class names) always reads left to right, also in right-to-left mode. */
	.content :global(code) {
		direction: ltr;
		unicode-bidi: isolate;
	}
	.content {
		flex: 1;
		min-width: 0;
		max-width: 1264px; /* 1216px examples (the size they have in Figma) + padding */
		padding: 24px 24px 96px;
	}

	/* On narrow screens the side menu is hidden and the content takes the whole width. */
	@media (max-width: 800px) {
		.side {
			display: none;
		}
		.layout {
			padding-inline-start: 0;
		}
	}
</style>
