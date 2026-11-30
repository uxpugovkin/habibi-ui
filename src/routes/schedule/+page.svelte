<!--
	SCHEDULE PROTOTYPE  —  /schedule
	The work-shift schedule of a project ("7-Eleven"): the hierarchy of places on the left,
	two weeks of days, and the slots of every store. Schedule mode ("Work shifts") only,
	with its flows: create, update and delete slots and events (one by one or in bulk),
	search and filter the hierarchy.

	Figma:  madirect-habibi → page "calendar" → section "Schedule" (frame "default") and the flow
	        sections: Entry Points, Create — Bulk / Slot / Event, Update — Slot / Event,
	        Delete — Bulk / Slot / Event, Read — Search / Filter, Tooltips
	        https://www.figma.com/design/sTtXfzbEfmxFxgA8c8f6Lg/madirect-habibi?node-id=1341-51483

	The pieces (all in this folder):
		Rail.svelte            the narrow navigation strip (Figma "rail")
		ScheduleHeader.svelte  mode switch, scheme filters, view actions ("schedule-header")
		ScheduleGrid.svelte    the hierarchy and the days, with the slots ("Data")
		SearchBox.svelte       search with its list of results ("Read — Search")
		LevelRow.svelte        one row of the hierarchy, its guides and ⋮ menu ("level")
		Timeslot.svelte        one slot (or one day of an event) of a store ("timeslot")
		OverrideTag.svelte     the icon tag of an overridden setting ("override-tag")
		TaskDrawer.svelte      create a slot or an event; edit one ("Create/Update — Slot/Event")
		BulkAddDrawer.svelte   add slots in bulk to a level ("Create — Bulk")
		FilterDrawer.svelte    hide levels and geo points ("Read — Filter")
		DeleteDialog.svelte    confirm a delete ("Delete — Bulk / Slot / Event")
		Drawer.svelte, Dialog.svelte, DateField.svelte   the panel, the confirm card and the
		                       date picker those use (the library has none of them yet)
		StatePanel.svelte      the tiny panel that switches theme and direction, and resets
		prototype.svelte.js    what the screen remembers (`proto`, `schedule`) and its actions
		data.js                the made-up days, schemes, places and slots
		logo.png               the brand image of the rail (exported from Figma)

	The pieces above are particular to this product, so they live here, built from the
	design system (#lib). Nothing here fetches data.
-->
<script>
	import { Notification } from '#lib';
	import { proto, schedule, notBuilt } from './prototype.svelte.js';
	import BulkAddDrawer from './BulkAddDrawer.svelte';
	import DeleteDialog from './DeleteDialog.svelte';
	import FilterDrawer from './FilterDrawer.svelte';
	import TaskDrawer from './TaskDrawer.svelte';
	import Rail from './Rail.svelte';
	import ScheduleHeader from './ScheduleHeader.svelte';
	import ScheduleGrid from './ScheduleGrid.svelte';
	import StatePanel from './StatePanel.svelte';

	// Theme and direction go onto <html>, so every component follows (see the README).
	// When the person leaves the prototype, the site gets its own look back.
	$effect(() => {
		const html = document.documentElement;
		html.dataset.theme = proto.theme;
		html.dir = proto.rtl ? 'rtl' : 'ltr';
		return () => {
			delete html.dataset.theme;
			html.removeAttribute('dir');
		};
	});
</script>

<svelte:head>
	<title>Schedule · 7-Eleven — Habibi UI prototype</title>
</svelte:head>

<div class="app">
	<Rail />

	<main class="page">
		<!-- Figma "page-header": the way back to the list of projects, and the project. -->
		<header class="page__header">
			<nav class="crumbs hb-text-body-d" aria-label="Breadcrumbs">
				<button class="crumbs__link" type="button" onclick={() => notBuilt('The list of projects')}>
					Projects
				</button>
				<span class="crumbs__slash">/</span>
			</nav>
			<h1 class="hb-text-h2">7-Eleven</h1>
		</header>

		<ScheduleHeader />
		<ScheduleGrid />
	</main>
</div>

<!-- The drawer or dialog of the flow that is going on (one at a time). -->
{#if schedule.panel}
	{@const panel = schedule.panel}
	{#key panel}
		{#if ['task', 'edit-slot', 'edit-event'].includes(panel.kind)}
			<TaskDrawer {panel} />
		{:else if panel.kind === 'bulk-add'}
			<BulkAddDrawer {panel} />
		{:else if panel.kind === 'filter'}
			<FilterDrawer />
		{:else}
			<DeleteDialog {panel} />
		{/if}
	{/key}
{/if}

{#if proto.toast}
	<div class="toast">
		<Notification
			type={proto.toast.type}
			icon={proto.toast.type === 'neutral' ? 'check-all' : ''}
			onclose={() => (proto.toast = null)}
		>
			{proto.toast.text}
		</Notification>
	</div>
{/if}

<StatePanel />

<style>
	/* The product fills the window: the rail stays, the schedule scrolls inside its box. */
	.app {
		display: flex;
		height: 100vh;
		background: var(--uncolorful-grey-background);
	}
	.page {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 12px;
		padding-inline: 24px;
	}

	.page__header {
		display: flex;
		flex-direction: column;
		gap: 4px;
		padding: 12px 0 4px;
	}
	.page__header h1 {
		margin: 0;
		color: var(--uncolorful-grey-primary);
	}
	.crumbs {
		display: flex;
		gap: 8px;
	}
	.crumbs__link {
		padding: 0;
		border: 0;
		background: none;
		color: var(--boring-blue-50);
		font: inherit;
		cursor: pointer;
	}
	.crumbs__link:hover {
		text-decoration: underline;
	}
	.crumbs__slash {
		color: var(--uncolorful-grey-disabled);
	}

	/* Short messages: top centre, above everything (Figma "Result" frames). */
	.toast {
		position: fixed;
		top: 32px;
		left: 50%;
		z-index: 90;
		width: 640px;
		max-width: calc(100vw - 32px);
		transform: translateX(-50%);
	}
</style>
