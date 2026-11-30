<!--
	FILTER DRAWER — "Filter levels and geo points": hide parts of the hierarchy.

	Figma:  madirect-habibi → page "calendar" → "Read — Filter"
	        Default · Hover · Changed · Loading · Result
	        Entry point: the filters button (tune) of the toolbar. While a filter is on, that
	        button is highlighted.

	Use (the page opens it through schedule.panel):
		<FilterDrawer />

	The eye hides a level (and everything under it) or shows it again. The switch adds the
	archived levels and geo points. Nothing changes on the schedule until Apply;
	Clear shows everything again.
-->
<script>
	import { Button, Icon, Switch } from '#lib';
	import { levels } from './data.js';
	import { schedule, close } from './prototype.svelte.js';
	import Drawer from './Drawer.svelte';

	let hidden = $state([...schedule.hidden]);
	let archived = $state(schedule.archived);
	let open = $state(['sa', 'riyadh-region', 'riyadh', 'olaya-sub', 'olaya']);

	// The tree as a flat list of visible lines: { row, depth, dim }.
	let lines = $derived.by(() => {
		const list = [];
		const walk = (rows, depth, parentHidden) => {
			for (const row of rows) {
				if (row.archived && !archived) continue;
				const isHidden = parentHidden || hidden.includes(row.id);
				list.push({ row, depth, dim: isHidden });
				if (row.children && open.includes(row.id)) walk(row.children, depth + 1, isHidden);
			}
		};
		walk(levels, 0, false);
		return list;
	});

	const toggle = (list, id) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
	const hasChildren = (row) => (row.children ?? []).some((c) => !c.archived || archived);

	function apply() {
		schedule.hidden = hidden;
		schedule.archived = archived;
		close();
	}
	function clear() {
		hidden = [];
		archived = false;
	}
</script>

<Drawer
	crumbs={['Projects', '7-Eleven']}
	title="Filter levels and geo points"
	width={728}
	onclose={close}
>
	{#snippet aside()}
		<Switch bind:checked={archived}>Archived levels and geo points</Switch>
	{/snippet}

	<ul class="tree">
		{#each lines as { row, depth, dim } (row.id)}
			<li class="line" class:line--dim={dim} style:padding-inline-start="{8 + depth * 16}px">
				{#if hasChildren(row)}
					<button
						class="line__fold"
						type="button"
						aria-label={open.includes(row.id) ? `Fold ${row.name}` : `Unfold ${row.name}`}
						aria-expanded={open.includes(row.id)}
						onclick={() => (open = toggle(open, row.id))}
					>
						<Icon name={open.includes(row.id) ? 'chevron-up' : 'chevron-down'} size={16} />
					</button>
				{:else}
					<span class="line__fold"></span>
				{/if}

				<span class="line__name hb-text-body-c">
					{#if row.store}<Icon name="geopoint" size={16} />{/if}
					{row.name}{#if row.store && row.caption}&nbsp;• {row.caption
							.split(',')
							.slice(0, 2)
							.join(',')}{/if}
					{#if row.archived}<span class="line__archived hb-text-body-d">Archived</span>{/if}
				</span>

				<Button
					mode="ghost"
					icon={hidden.includes(row.id) ? 'visibility-off' : 'visibility-on'}
					label={hidden.includes(row.id) ? `Show ${row.name}` : `Hide ${row.name}`}
					onclick={() => (hidden = toggle(hidden, row.id))}
				/>
			</li>
		{/each}
	</ul>

	{#snippet footer()}
		<Button appearance="accent" mode="primary" size="m" onclick={apply}>Apply</Button>
		<Button appearance="accent" mode="ghost" size="m" onclick={clear}>Clear</Button>
	{/snippet}
</Drawer>

<style>
	.tree {
		margin: 0;
		padding: 8px 0;
		list-style: none;
		border-radius: var(--radius-l);
		background: var(--uncolorful-grey-surface);
	}
	.line {
		display: flex;
		align-items: center;
		gap: 4px;
		min-height: 32px;
		padding-inline-end: 8px;
		color: var(--uncolorful-grey-primary);
	}
	.line:hover {
		background: var(--uncolorful-grey-border);
	}
	.line--dim {
		color: var(--uncolorful-grey-tertiary);
	}
	.line__fold {
		flex: none;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 20px;
		height: 20px;
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		cursor: pointer;
	}
	.line__name {
		flex: 1;
		min-width: 0;
		display: flex;
		align-items: center;
		gap: 6px;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
	}
	.line__archived {
		color: var(--uncolorful-grey-tertiary);
	}
</style>
