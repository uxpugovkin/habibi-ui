<!--
	TABS
	Switches between a few views that live in the same place.

	Figma:  habibi-library → page "tabs"

	Use:
		<script>
			let tab = $state('attributes');
		</script>

		<Tabs
			bind:active={tab}
			tabs={[
				{ id: 'attributes', label: 'Domain attributes' },
				{ id: 'roles', label: 'Roles and privileges' },
				{ id: 'delegations', label: 'Delegations', icon: 'share' }
			]}
		/>

		{#if tab === 'attributes'} … {/if}

	Props:
		tabs     the list of tabs. Each one: { id, label, icon (optional), disabled (optional),
		         panelId (optional: the id of the element that shows its content, for screen
		         readers — aria-controls) }
		active   the id of the open tab. Use bind:active to read and change it

	Keyboard: the row is one Tab stop (the open tab). ← → move to the next tab and open it
	(on right-to-left pages the arrows follow the reading direction); Home and End jump to
	the first and the last tab. Disabled tabs are skipped.

	Tabs only shows the row of tabs. Showing the right content under it
	is up to the page (see the {#if} in the example).
-->
<script>
	import Icon from '../icon/Icon.svelte';
	import './tabs.css';

	let { tabs = [], active = $bindable(), class: extraClass = '' } = $props();

	let row;

	// The tab that takes the Tab key: the open one, or else the first that can be clicked.
	let focusId = $derived(
		tabs.some((tab) => tab.id === active && !tab.disabled)
			? active
			: tabs.find((tab) => !tab.disabled)?.id
	);

	// ← → Home End: move to another tab and open it.
	function onkeydown(event) {
		const enabled = tabs.filter((tab) => !tab.disabled);
		const at = enabled.findIndex((tab) => tab.id === focusId);
		const rtl = getComputedStyle(row).direction === 'rtl';
		const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
		const back = rtl ? 'ArrowRight' : 'ArrowLeft';

		let next;
		if (event.key === forward) next = (at + 1) % enabled.length;
		else if (event.key === back) next = (at - 1 + enabled.length) % enabled.length;
		else if (event.key === 'Home') next = 0;
		else if (event.key === 'End') next = enabled.length - 1;
		else return;

		event.preventDefault();
		active = enabled[next].id;
		row.querySelectorAll('[role="tab"]')[tabs.indexOf(enabled[next])].focus();
	}
</script>

<!-- The keys are heard on the row; the tabs themselves take the focus. -->
<!-- svelte-ignore a11y_interactive_supports_focus -->
<div class="hb-tabs {extraClass}" role="tablist" bind:this={row} {onkeydown}>
	{#each tabs as tab}
		<button
			class="hb-tab"
			class:hb-tab--active={tab.id === active}
			type="button"
			role="tab"
			aria-selected={tab.id === active}
			aria-controls={tab.panelId}
			tabindex={tab.id === focusId ? 0 : -1}
			disabled={tab.disabled}
			onclick={() => (active = tab.id)}
		>
			{tab.label}
			{#if tab.icon}<Icon name={tab.icon} size={20} />{/if}
		</button>
	{/each}
</div>
