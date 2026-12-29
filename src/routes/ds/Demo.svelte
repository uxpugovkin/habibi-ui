<!--
	DEMO — a helper used only by the docs pages.
	One titled block that shows a component, with a line of explanation.

	Use:
		<Demo title="Button" figma="button" about="Something you click.">
			<Button>Click me</Button>
		</Demo>

	Props:
		title    name of the component
		figma    name of the page in the Figma library (shown as a small note)
		about    one line saying what it is for
		column   true = stack the examples top to bottom instead of in a row
		fixed    true = this block is reference, not an example: it stays English,
		         left to right, also when the Arabic examples are on (colours, icons…)
		more     snippet for a line of docs text under the examples (stays English)

	The grey box with the examples follows the "Arabic examples" switch:
	it gets lang="ar" and dir="rtl" (see examples.svelte.js).

	On a one-component page (/ds/button…) only the Demo whose title matches is drawn:
	that page sets the "ds-only" context (see [component]/+page.svelte). There the title
	is the page's <h1>; on the long /ds page it is an <h3> under the section's <h2>.

	The docs texts (title, about, more) are English: in right-to-left mode they are kept
	left to right inside (dir="ltr" on a span), so the full stop stays at their end.
-->
<script>
	import { getContext } from 'svelte';
	import { examples, directionOf } from './examples.svelte.js';
	import { slug } from './menu.js';

	let { title, figma = '', about = '', column = false, fixed = false, more, children } = $props();

	let lang = $derived(fixed ? 'en' : examples.lang);

	// On a one-component page: the slug that page wants. On /ds: nothing, so all show.
	const only = getContext('ds-only');
	// "Splitter, horizontal" belongs to the Splitter page: the name before a comma counts.
	let shown = $derived(!only || only() === slug(title.split(',')[0]));
</script>

{#if shown}
	<section class="demo" id={slug(title)}>
		<header>
			<svelte:element this={only ? 'h1' : 'h3'} class="demo__title hb-text-h3">
				<span dir="ltr">{title}</span>
			</svelte:element>
			{#if figma}<span class="hb-text-body-d" dir="ltr">Figma page: {figma}</span>{/if}
		</header>
		{#if about}<p class="hb-text-body-c"><span dir="ltr">{about}</span></p>{/if}
		<div class="demo__stage" class:demo__stage--column={column} {lang} dir={directionOf(lang)}>
			{@render children()}
		</div>
		{#if more}<p class="hb-text-body-c"><span dir="ltr">{@render more()}</span></p>{/if}
	</section>
{/if}

<style>
	.demo {
		display: flex;
		flex-direction: column;
		gap: 8px;
		/* When you jump here with a link (/ds#button), leave a little room above. */
		scroll-margin-top: 24px;
	}
	header {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 12px;
	}
	.demo__title,
	p {
		margin: 0;
	}
	header span,
	p {
		color: var(--uncolorful-grey-secondary);
	}
	/* The white card the examples sit on. */
	.demo__stage {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 16px;
		padding: 24px;
		border-radius: var(--radius-l);
		background: var(--uncolorful-grey-surface);
	}
	.demo__stage--column {
		flex-direction: column;
		flex-wrap: nowrap;
		align-items: stretch;
	}
</style>
