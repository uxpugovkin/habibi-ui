<!--
	DIALOG — a card in the middle of the screen that asks to confirm something.

	Figma:  madirect-habibi → local component "dialog"
	        (used by "Delete — Bulk", "Delete — Slot", "Delete — Event")
	Local to this prototype (habibi-library has no dialog yet).

	Use:
		<Dialog title="Delete slot" onclose={close}>
			<Notification type="warning">Slot ID 768512 will be permanently deleted</Notification>
			{#snippet footer()}
				<Button appearance="danger" mode="primary" size="m" onclick={…}>Yes, delete</Button>
				<Button mode="ghost" size="m" onclick={close}>No, keep it</Button>
			{/snippet}
		</Dialog>

	Props:
		title      the heading
		onclose    called when the blurred area is clicked or Esc is pressed
-->
<script>
	let { title = '', onclose, footer, children } = $props();
</script>

<svelte:window onkeydown={(event) => event.key === 'Escape' && onclose?.()} />

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="shade" onclick={onclose}></div>

<div class="dialog" role="alertdialog" aria-modal="true" aria-label={title}>
	<h2 class="hb-text-h3">{title}</h2>
	{@render children?.()}
	{#if footer}<footer class="foot">{@render footer()}</footer>{/if}
</div>

<style>
	.shade {
		position: fixed;
		inset: 0;
		z-index: 40;
		background: color-mix(in srgb, var(--uncolorful-grey-background) 72%, transparent);
		backdrop-filter: blur(6px);
	}
	.dialog {
		position: fixed;
		top: 50%;
		left: 50%;
		z-index: 41;
		display: flex;
		flex-direction: column;
		gap: 24px;
		width: 480px;
		max-width: calc(100vw - 32px);
		padding: 32px;
		border-radius: var(--radius-l);
		background: var(--uncolorful-grey-surface);
		transform: translate(-50%, -50%);
	}
	h2 {
		margin: 0;
		color: var(--uncolorful-grey-primary);
	}
	.foot {
		display: flex;
		gap: 8px;
	}
</style>
