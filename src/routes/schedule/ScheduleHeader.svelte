<!--
	SCHEDULE HEADER — the toolbar above the schedule.

	Figma:  madirect-habibi → "schedule-header" (mode = Schedule)
	        mode switch (Work shifts / Assignment), scheme filters, view actions.

	Use:
		<ScheduleHeader />

	Only the schedule mode is built: "Assignment" shows a message and the switch stays
	on "Work shifts". The scheme chips work as radio buttons: "All schemes" or one scheme,
	whose slots are the only ones shown. The filters button opens "Filter levels and geo
	points" ("Read — Filter") and is highlighted while a filter is on.
-->
<script>
	import { Button, Chip, Marker, Segmented } from '#lib';
	import { schemes } from './data.js';
	import { schedule, open, notBuilt } from './prototype.svelte.js';

	const modes = [
		{ value: 'schedule', label: 'Work shifts' },
		{ value: 'assign', label: 'Assignment' }
	];

	let filtered = $derived(schedule.hidden.length > 0 || schedule.archived);

	// The switch never leaves "Work shifts": picking "Assignment" only says so.
	function getMode() {
		return 'schedule';
	}
	function setMode(value) {
		if (value === 'assign') notBuilt('Assignment');
	}
</script>

<div class="toolbar">
	<Segmented options={modes} bind:value={getMode, setMode} />

	<div class="toolbar__schemes" role="radiogroup" aria-label="Schemes">
		<Chip
			active={!schedule.scheme}
			role="radio"
			aria-checked={!schedule.scheme}
			onclick={() => (schedule.scheme = '')}
		>
			All schemes
		</Chip>
		{#each schemes as scheme (scheme.id)}
			<Chip
				class="toolbar__scheme"
				active={schedule.scheme === scheme.id}
				role="radio"
				aria-checked={schedule.scheme === scheme.id}
				onclick={() => (schedule.scheme = scheme.id)}
			>
				<Marker colour={scheme.colour} />
				{scheme.label}
			</Chip>
		{/each}
	</div>

	<div class="toolbar__actions">
		<Button icon="calendar" label="Pick dates" onclick={() => notBuilt('Picking dates')} />
		<Button
			appearance={filtered ? 'accent' : 'default'}
			icon="tune"
			label="Filter levels and geo points"
			onclick={() => open('filter')}
		/>
		<Button icon="overflow" label="More" onclick={() => notBuilt('More actions')} />
	</div>
</div>

<style>
	.toolbar {
		display: flex;
		align-items: flex-start;
		gap: 12px;
	}
	.toolbar__schemes {
		display: flex;
		gap: 8px;
		min-width: 0;
		overflow: hidden;
	}
	/* Figma: the marker sits in a 20px box, 2px closer to the text than an icon would. */
	.toolbar__schemes :global(.toolbar__scheme .hb-marker) {
		margin-inline: 6px 8px;
	}
	.toolbar__schemes :global(.toolbar__scheme .hb-chip__label) {
		display: inline-flex;
		align-items: center;
		padding-inline-start: 0;
	}
	.toolbar__actions {
		flex: 1;
		display: flex;
		justify-content: flex-end;
		gap: 6px;
	}
</style>
