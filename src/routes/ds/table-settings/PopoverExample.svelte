<!--
	POPOVER EXAMPLE — guide only. "Option B": table settings in a small card under
	the settings button. Every change reaches the table at once (no "Save").

	Figma:  habibi-library → "Appendix A — LTR" → "Section 03 Popover"

	Use:
		<PopoverExample />

	The settings button opens and closes the card; a click elsewhere, or Esc, closes it.
	Pin and sort in the list work on the table at once; so does a click on a table header.
	"Revert changes" puts the starting columns and sort back.
-->
<script>
	import { Button } from '#lib';
	import TableExample from '../tables/TableExample.svelte';
	import ColumnList from './ColumnList.svelte';
	import { startingColumns } from './columns.js';
	import { content } from '../content.js';
	import { pick } from '../examples.svelte.js';

	const t = pick(content.tableSettings); // the example texts, in the current language

	let columns = $state(startingColumns()); // what the table shows — changed straight from the card
	// The sort, shared by the list and the table (the table's starting sort: score, ↓).
	let sortKey = $state('score');
	let sortDirection = $state('desc');
	let open = $state(true);

	function revert() {
		columns = startingColumns();
		sortKey = 'score';
		sortDirection = 'desc';
	}

	function toggle(event) {
		event.stopPropagation(); // the window handler below must not close what was just opened
		open = !open;
	}
</script>

<svelte:window
	onclick={() => (open = false)}
	onkeydown={(event) => event.key === 'Escape' && (open = false)}
/>

<div class="stage">
	<TableExample wide layout={columns} bind:sortKey bind:sortDirection viewport={528}>
		{#snippet toolbarEnd()}
			<Button icon="download" label={t.download} />
			<Button
				appearance={open ? 'accent' : 'default'}
				icon="settings"
				label={t.title}
				aria-expanded={open}
				onclick={toggle}
			/>
		{/snippet}
	</TableExample>

	{#if open}
		<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
		<div
			class="popover"
			role="dialog"
			tabindex="-1"
			aria-label={t.title}
			onclick={(event) => event.stopPropagation()}
		>
			<ColumnList bind:columns bind:sortKey bind:sortDirection tight />
			<div class="popover__revert">
				<Button size="m" onclick={revert}>{t.revert}</Button>
			</div>
		</div>
	{/if}
</div>

<style>
	.stage {
		position: relative;
	}
	/* Right under the settings button, lined up with its end: the scrolling window keeps a
	   16px strip above the toolbar, then the 28px toolbar, then 4px of air = 48px. It sits
	   above everything the table keeps on top while it scrolls (that goes up to 10).
	   No cast shadow: a 1px line sets the card apart from the table.
	   Sizes from Figma: 12px above and below, none at the sides — the rows run edge to edge;
	   the button keeps 8px at its sides. */
	.popover {
		position: absolute;
		top: 48px;
		inset-inline-end: 0;
		z-index: 20;
		display: flex;
		flex-direction: column;
		gap: 8px;
		width: 320px;
		padding: 12px 0;
		border: 1px solid var(--uncolorful-grey-border);
		border-radius: var(--radius-l);
		background: var(--uncolorful-grey-surface);
	}
	.popover__revert {
		display: flex;
		padding: 0 8px;
	}
	.popover__revert :global(.hb-btn) {
		flex: 1;
	}
</style>
