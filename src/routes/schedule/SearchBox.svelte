<!--
	SEARCH BOX — finds a level or a geo point and takes you to its row.

	Figma:  madirect-habibi → page "calendar" → "Read — Search"
	        Focus · Results (a list under the box: path, name, geo points or address) ·
	        Found (the row is highlighted) · Settled (the highlight fades) · No results

	Use:
		<SearchBox onpick={(id) => scrollTo(id)} />

	Props:
		onpick   called with the id of the chosen row, after its parents are unfolded

	Keyboard: ↓ / ↑ move through the results, Enter picks, Esc closes the list.
-->
<script>
	import { TextInput } from '#lib';
	import { allLevels, storesUnder } from './data.js';
	import { schedule, goTo } from './prototype.svelte.js';

	let { onpick } = $props();

	let query = $state('');
	let open = $state(false);
	let active = $state(0);

	let results = $derived.by(() => {
		const text = query.trim().toLowerCase();
		if (!text) return [];
		return allLevels
			.filter(({ row, parents }) => {
				const archived = row.archived || parents.some((p) => p.archived);
				return row.name.toLowerCase().includes(text) && (!archived || schedule.archived);
			})
			.slice(0, 8);
	});

	function caption(row) {
		if (row.store) return row.caption;
		const points = row.points ?? storesUnder(row).length;
		return `${points} geo point${points === 1 ? '' : 's'}`;
	}

	function pick(result) {
		query = result.row.name;
		open = false;
		goTo(result.row, result.parents);
		onpick?.(result.row.id);
	}

	function keys(event) {
		if (!open || !results.length) return;
		if (event.key === 'ArrowDown') active = (active + 1) % results.length;
		else if (event.key === 'ArrowUp') active = (active - 1 + results.length) % results.length;
		else if (event.key === 'Enter') pick(results[active]);
		else return;
		event.preventDefault();
	}
</script>

<svelte:window
	onclick={() => (open = false)}
	onkeydown={(event) => event.key === 'Escape' && (open = false)}
/>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="search" onclick={(event) => event.stopPropagation()}>
	<TextInput
		big
		icon="search"
		label="Search"
		bind:value={query}
		autocomplete="off"
		role="combobox"
		aria-expanded={open && Boolean(query.trim())}
		aria-controls="search-results"
		onfocus={() => (open = true)}
		oninput={() => {
			open = true;
			active = 0;
		}}
		onkeydown={keys}
	/>

	{#if open && query.trim()}
		<ul class="results" id="search-results" role="listbox" aria-label="Search results">
			{#each results as result, i (result.row.id)}
				<li role="option" aria-selected={i === active}>
					<button
						type="button"
						class="result"
						class:result--active={i === active}
						onmouseenter={() => (active = i)}
						onclick={() => pick(result)}
					>
						{#if result.parents.length}
							<span class="result__path hb-text-body-d">
								{result.parents.map((p) => p.name).join(' / ')}
							</span>
						{/if}
						<span class="result__name hb-text-body-b">{result.row.name}</span>
						<span class="result__caption hb-text-body-d">{caption(result.row)}</span>
					</button>
				</li>
			{:else}
				<li class="results__none hb-text-body-c">Nothing is called “{query.trim()}”</li>
			{/each}
		</ul>
	{/if}
</div>

<style>
	.search {
		position: relative;
		flex: 1;
		min-width: 0;
	}
	.results {
		position: absolute;
		top: calc(100% + 4px);
		inset-inline-start: 0;
		z-index: 10;
		width: 400px;
		max-height: 420px;
		margin: 0;
		padding: 4px 0;
		overflow-y: auto;
		list-style: none;
		border-radius: var(--radius-l);
		background: var(--uncolorful-grey-surface);
		box-shadow:
			0 0 0 1px var(--uncolorful-grey-border),
			var(--shadow-default-l);
	}
	.result {
		display: flex;
		flex-direction: column;
		width: 100%;
		padding: 8px 16px;
		border: 0;
		background: none;
		text-align: start;
		font: inherit;
		cursor: pointer;
	}
	.result--active {
		background: var(--uncolorful-grey-border);
	}
	.result > span {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.result__path {
		color: var(--uncolorful-grey-secondary);
	}
	.result__name {
		color: var(--uncolorful-grey-primary);
	}
	.result__caption {
		color: var(--uncolorful-grey-tertiary);
	}
	.results__none {
		padding: 12px 16px;
		color: var(--uncolorful-grey-tertiary);
	}
</style>
