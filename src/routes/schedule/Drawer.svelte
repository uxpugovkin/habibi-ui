<!--
	DRAWER — a panel that slides over the schedule from the far side: where you are, a title,
	the form, and the buttons at the bottom.

	Figma:  madirect-habibi → page "calendar" → "Create — Bulk", "Create — Slot", "Update — Slot",
	        "Read — Filter" (the panel on the right, the schedule blurred behind it)
	Local to this prototype (habibi-library has no drawer yet). Made like /abac-to-be's Drawer.

	Use:
		<Drawer crumbs={['Riyadh', 'Al Sulimaniyah District']} title="Add slots in bulk" onclose={close}>
			…the form…
			{#snippet footer()}<Button …>Create</Button>{/snippet}
		</Drawer>

	Props:
		crumbs     the small "where am I" line above the title (a list of texts)
		title      the heading
		id         a second part of the heading, after a dot, e.g. "ID 768512" (optional)
		width      starting width in px.  Default 600
		onclose    called when the blurred area is clicked or Esc is pressed

	Snippets:
		aside      something at the end of the title row (optional), e.g. a switch
		footer     the buttons at the bottom

	The edge of the panel can be dragged to make it wider or narrower.
-->
<script>
	import { Splitter } from '#lib';

	let {
		crumbs = [],
		title = '',
		id = '',
		width: start = 600,
		onclose,
		aside,
		footer,
		children
	} = $props();

	// svelte-ignore state_referenced_locally
	let width = $state(start);

	// The panel is AFTER the splitter, so it grows when the line moves backwards.
	function resize(pixels) {
		width = Math.min(Math.max(width - pixels, 480), window.innerWidth - 120);
	}
</script>

<svelte:window onkeydown={(event) => event.key === 'Escape' && onclose?.()} />

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="shade" onclick={onclose}></div>

<div class="drawer" style:width="{width}px" role="dialog" aria-modal="true" aria-label={title}>
	<Splitter ondrag={resize} label="Resize the panel" />

	<div class="body">
		<header class="head">
			<div class="head__text">
				{#if crumbs.length}
					<p class="crumbs hb-text-body-d">
						{#each crumbs as crumb, i (i)}
							{#if i}<span class="crumbs__dot">·</span>{/if}
							<span>{crumb}</span>
						{/each}
					</p>
				{/if}
				<h2 class="hb-text-h2">
					{title}
					{#if id}<span class="head__dot">•</span> {id}{/if}
				</h2>
			</div>
			{#if aside}<div class="head__aside">{@render aside()}</div>{/if}
		</header>

		<div class="content hb-scroll">
			{@render children?.()}
		</div>

		{#if footer}<footer class="foot">{@render footer()}</footer>{/if}
	</div>
</div>

<style>
	/* The schedule behind the panel: darker and blurred. */
	.shade {
		position: fixed;
		inset: 0;
		z-index: 40;
		background: color-mix(in srgb, var(--uncolorful-grey-background) 72%, transparent);
		backdrop-filter: blur(6px);
	}
	.drawer {
		position: fixed;
		top: 0;
		bottom: 0;
		inset-inline-end: 0;
		z-index: 41;
		display: flex;
		max-width: 100vw;
		background: var(--uncolorful-grey-background);
	}
	.body {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 24px;
		padding: 12px 24px 20px;
	}
	.head {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 16px;
	}
	.head__text {
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 4px;
	}
	.head h2 {
		margin: 0;
		color: var(--uncolorful-grey-primary);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.head__dot {
		color: var(--uncolorful-grey-tertiary);
	}
	.head__aside {
		padding-bottom: 4px;
	}
	.crumbs {
		display: flex;
		gap: 8px;
		margin: 0;
		color: var(--uncolorful-grey-secondary);
	}
	.crumbs__dot {
		color: var(--uncolorful-grey-tertiary);
	}
	.content {
		flex: 1;
		min-height: 0;
		display: flex;
		flex-direction: column;
		gap: 16px;
		overflow-y: auto;
	}
	.foot {
		display: flex;
		align-items: center;
		gap: 8px;
	}
</style>
