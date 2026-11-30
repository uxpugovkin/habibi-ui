<!--
	LEVEL ROW — one row of the hierarchy in the left column: country, region, city, …, store.

	Figma:  madirect-habibi → "level"  (with "level/.meta/tree" for the nesting guides)
	        One 4px guide per nesting level. A guide is:
	          start    the row opens a branch (the line starts 4px below the top)
	          middle   the branch goes on through this row
	          finish   the branch ends in this row (the line stops 4px above the bottom)
	          closed   a row alone (both)
	        Stores show a geo point icon and their address.
	        The ⋮ menu is the entry point of the bulk flows ("Entry Points"):
	          Bulk → Add slots · Delete slots;  Advanced settings → Edit variables · Node settings

	Use:
		<LevelRow {row} guides={['middle', 'start']} onToggle={…} menuOpen={…} onMenu={…} />

	Props:
		row        a level from data.js: { name, caption, store, children, archived }
		guides     the state of each guide, outermost first
		collapsed  true = its children are hidden
		onToggle   called by a click on the name of a row that has children
		menuOpen   true = its ⋮ menu is open (the grid keeps one open at a time)
		onMenu     called with true / false to open or close the menu
-->
<script>
	import { Button, Icon, Menu, MenuItem } from '#lib';
	import { open, notBuilt } from './prototype.svelte.js';

	let { row, guides = [], collapsed = false, onToggle, menuOpen = false, onMenu } = $props();

	let hasChildren = $derived(Boolean(row.children?.some((c) => !c.archived)));

	function choose(action) {
		onMenu?.(false);
		action();
	}
</script>

<svelte:window onclick={() => menuOpen && onMenu?.(false)} />

<div class="level" class:level--archived={row.archived}>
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
		{#if row.caption || row.archived}
			<span class="level__caption hb-text-body-d">
				{row.archived ? 'Archived' : row.caption}
			</span>
		{/if}
	</button>

	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
	<div class="level__more" onclick={(event) => event.stopPropagation()}>
		<Button
			mode="ghost"
			icon="overflow"
			label="Actions for {row.name}"
			aria-expanded={menuOpen}
			onclick={() => onMenu?.(!menuOpen)}
		/>
		{#if menuOpen}
			<div class="level__menu">
				<Menu label="Actions for {row.name}">
					<div class="hb-menu__heading">Bulk</div>
					<MenuItem
						icon="add-calendar"
						onclick={() => choose(() => open('bulk-add', { level: row }))}
					>
						Add slots
					</MenuItem>
					<MenuItem
						icon="remove-calendar"
						onclick={() => choose(() => open('bulk-delete', { level: row }))}
					>
						Delete slots
					</MenuItem>
					<div class="hb-menu__heading">Advanced settings</div>
					<MenuItem icon="brackets" onclick={() => choose(() => notBuilt('Edit variables'))}>
						Edit variables
					</MenuItem>
					<MenuItem icon="edit" onclick={() => choose(() => notBuilt('Node settings'))}>
						Node settings
					</MenuItem>
				</Menu>
			</div>
		{/if}
	</div>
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
	.level--archived .level__title {
		color: var(--uncolorful-grey-tertiary);
	}

	/* ---------- The ⋮ menu ---------- */
	.level__more {
		position: relative;
	}
	.level__menu {
		position: absolute;
		top: calc(100% + 4px);
		inset-inline-start: 0;
		z-index: 10;
		width: 280px;
	}
</style>
