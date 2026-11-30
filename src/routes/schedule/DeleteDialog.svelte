<!--
	DELETE DIALOG — asks before deleting slots, a slot or an event.

	Figma:  madirect-habibi → page "calendar"
	        "Delete — Bulk"   Default (dates + warning) · Result ("Deleted N slots")
	        "Delete — Slot"   Default ("Slot ID … will be permanently deleted") · Result
	        "Delete — Event"  the same for an event
	        Entry points: ⋮ of a level → Bulk → Delete slots; the bin under a day (that geo point,
	        that day); the bin on a slot or event, or in its edit drawer.

	Use (the page opens it through schedule.panel):
		<DeleteDialog panel={{ kind: 'bulk-delete', level, from, to }} />
		<DeleteDialog panel={{ kind: 'delete-slot', store, day, slot }} />
		<DeleteDialog panel={{ kind: 'delete-event', event }} />
-->
<script>
	import { Button, Notification } from '#lib';
	import { days } from './data.js';
	import { close, deleteBulk, deleteSlot, deleteEvent } from './prototype.svelte.js';
	import DateField from './DateField.svelte';
	import Dialog from './Dialog.svelte';

	let { panel } = $props();

	// svelte-ignore state_referenced_locally
	const { kind } = panel;
	const today = days.find((day) => day.today).iso;

	// svelte-ignore state_referenced_locally
	let from = $state(panel.from ?? today);
	// svelte-ignore state_referenced_locally
	let to = $state(panel.to ?? days.at(-1).iso);

	const title = {
		'bulk-delete': 'Delete slots in bulk',
		'delete-slot': 'Delete slot',
		'delete-event': 'Delete event'
	}[kind];

	function confirm() {
		if (kind === 'bulk-delete') deleteBulk(panel.level, from, to);
		else if (kind === 'delete-slot') deleteSlot(panel.store.id, panel.day, panel.slot.id);
		else deleteEvent(panel.event.id);
	}
</script>

<Dialog {title} onclose={close}>
	{#if kind === 'bulk-delete'}
		<DateField label="Dates" range bind:from bind:to error={from && to ? '' : 'Choose the dates'} />
		<Notification type="warning">
			All upcoming slots in «{panel.level.name}»{panel.level.store ? '' : ' and its lower levels'}
			within the selected dates will be deleted
		</Notification>
	{:else if kind === 'delete-slot'}
		<Notification type="warning">
			Slot ID {panel.slot.id} will be permanently deleted
		</Notification>
	{:else}
		<Notification type="warning">
			Event ID {panel.event.id} will be permanently deleted
		</Notification>
	{/if}

	{#snippet footer()}
		<Button
			appearance="danger"
			mode="primary"
			size="m"
			disabled={kind === 'bulk-delete' && !(from && to)}
			onclick={confirm}
		>
			Yes, delete
		</Button>
		<Button mode="ghost" size="m" onclick={close}>No, keep it</Button>
	{/snippet}
</Dialog>
