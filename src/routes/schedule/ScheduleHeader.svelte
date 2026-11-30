<!--
	SCHEDULE HEADER — the toolbar above the schedule.

	Figma:  madirect-habibi → "schedule-header" (mode = Schedule)
	        mode switch (Work shifts / Assignment), scheme filters, view actions.

	Use:
		<ScheduleHeader />

	Only the schedule mode is built: "Assignment" shows a message and the switch stays
	on "Work shifts". The scheme chips filter the slots (none chosen = "All schemes").
-->
<script>
	import { Button, Chip, Marker, Segmented } from '#lib';
	import { schemes } from './data.js';
	import { schedule, notBuilt } from './prototype.svelte.js';

	const modes = [
		{ value: 'schedule', label: 'Work shifts' },
		{ value: 'assign', label: 'Assignment' }
	];

	// The switch never leaves "Work shifts": picking "Assignment" only says so.
	function getMode() {
		return 'schedule';
	}
	function setMode(value) {
		if (value === 'assign') notBuilt('Assignment');
	}

	function toggleScheme(id) {
		const i = schedule.schemes.indexOf(id);
		if (i === -1) schedule.schemes.push(id);
		else schedule.schemes.splice(i, 1);
		// All four chosen is the same as none: go back to "All schemes".
		if (schedule.schemes.length === schemes.length) schedule.schemes = [];
	}
</script>

<div class="toolbar">
	<Segmented options={modes} bind:value={getMode, setMode} />

	<div class="toolbar__schemes">
		<Chip active={schedule.schemes.length === 0} onclick={() => (schedule.schemes = [])}>
			All schemes
		</Chip>
		{#each schemes as scheme (scheme.id)}
			<Chip
				class="toolbar__scheme"
				active={schedule.schemes.includes(scheme.id)}
				onclick={() => toggleScheme(scheme.id)}
			>
				<Marker colour={scheme.colour} />
				{scheme.label}
			</Chip>
		{/each}
	</div>

	<div class="toolbar__actions">
		<Button icon="calendar" label="Pick dates" onclick={() => notBuilt('Picking dates')} />
		<Button icon="tune" label="Filters" onclick={() => notBuilt('Filters')} />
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
