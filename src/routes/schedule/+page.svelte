<!--
	SCHEDULE PROTOTYPE  —  /schedule
	The work-shift schedule of a project ("7-Eleven"): the hierarchy of places on the left,
	one column per day, and the slots of every store. Schedule mode ("Work shifts") only.

	Figma:  madirect-habibi → section "Schedule" → frame "default"
	        https://www.figma.com/design/sTtXfzbEfmxFxgA8c8f6Lg/madirect-habibi?node-id=1341-51483

	The pieces (all in this folder):
		Rail.svelte            the narrow navigation strip (Figma "rail")
		ScheduleHeader.svelte  mode switch, scheme filters, view actions ("schedule-header")
		ScheduleGrid.svelte    the hierarchy and the days, with the slots ("Data")
		LevelRow.svelte        one row of the hierarchy, with its nesting guides ("level")
		Timeslot.svelte        one slot of a store ("timeslot")
		OverrideTag.svelte     the icon tag of an overridden setting ("override-tag")
		StatePanel.svelte      the tiny panel that switches theme and direction, and resets
		prototype.svelte.js    what the screen remembers (`proto`, `schedule`) and its actions
		data.js                the made-up days, schemes, places and slots
		logo.png               the brand image of the rail (exported from Figma)

	The pieces above are particular to this product, so they live here, built from the
	design system (#lib). Nothing here fetches data.
-->
<script>
	import { Notification } from '#lib';
	import { proto, notBuilt } from './prototype.svelte.js';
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

{#if proto.toast}
	<div class="toast"><Notification type={proto.toast.type}>{proto.toast.text}</Notification></div>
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

	/* Short messages: bottom centre, above everything. */
	.toast {
		position: fixed;
		bottom: 16px;
		left: 50%;
		z-index: 90;
		transform: translateX(-50%);
	}
</style>
