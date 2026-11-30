<!--
	LEVEL ROW — one row of the hierarchy in the left column: country, region, city, …, store.

	Figma:  madirect-habibi → "level"  (with "level/.meta/tree" for the nesting guides)
	        One 4px guide per nesting level. A guide is:
	          start    the row opens a branch (the line starts 4px below the top)
	          middle   the branch goes on through this row
	          finish   the branch ends in this row (the line stops 4px above the bottom)
	          closed   a row alone (both)
	        Stores show a geo point icon and their address.

	Use:
		<LevelRow {row} guides={['middle', 'start']} onToggle={() => …} />

	Props:
		row        a level from data.js: { name, caption, store, children }
		guides     the state of each guide, outermost first
		collapsed  true = its children are hidden
		onToggle   called by a click on the name of a row that has children
-->
<script>
	import { Button, Icon } from '#lib';
	import { notBuilt } from './prototype.svelte.js';

	let { row, guides = [], collapsed = false, onToggle } = $props();

	let hasChildren = $derived(Boolean(row.children?.length));
</script>

<div class="level">
	{#each guides as state, i (i)}
		<span class="level__guide level__guide--{state}"></span>
	{/each}

	<button
		class="level__text"
		type="button"
		disabled={!hasChildren}
		aria-expanded={hasChildren ? !collapsed : undefined}
		onclick={onToggle}
	>
		<span class="level__title hb-text-body-c">
			{#if row.store}<Icon name="geopoint" size={16} />{/if}
			<span class="level__name">{row.name}</span>
		</span>
		{#if row.caption}
			<span class="level__caption hb-text-body-d">{row.caption}</span>
		{/if}
	</button>

	<Button
		mode="ghost"
		icon="overflow"
		label="More about {row.name}"
		onclick={() => notBuilt('This menu')}
	/>
</div>

<style>
	.level {
		display: flex;
		align-items: center;
		gap: 12px;
		height: 100%;
		min-height: 48px;
		padding-inline: 12px;
	}

	/* ---------- Guides ---------- */
	.level__guide {
		flex: none;
		align-self: stretch;
		width: 4px;
		background: var(--uncolorful-grey-secondary);
		opacity: 0.24;
	}
	.level__guide--start {
		margin-top: 4px;
		border-radius: 2px 2px 0 0;
	}
	.level__guide--finish {
		margin-bottom: 4px;
		border-radius: 0 0 2px 2px;
	}
	.level__guide--closed {
		margin-block: 4px;
		border-radius: 2px;
	}

	/* ---------- Name and caption ---------- */
	.level__text {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		padding: 4px 0;
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		text-align: start;
		cursor: pointer;
	}
	.level__text:disabled {
		cursor: default;
	}
	.level__title {
		display: flex;
		align-items: center;
		gap: 4px;
		color: var(--uncolorful-grey-secondary);
	}
	.level__text:not(:disabled):hover .level__title {
		color: var(--uncolorful-grey-primary);
	}
	.level__name,
	.level__caption {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.level__caption {
		color: var(--uncolorful-grey-tertiary);
	}
</style>
