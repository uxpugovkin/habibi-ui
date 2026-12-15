<!--
	DRAG ROW
	One row of a list the person can put in their own order — e.g. the columns in
	table settings: a grip to drag it by, its name, and a switch to show or hide it.

	Figma:  habibi-library → page "drag-and-drop" → "drag-row"

	Use:
		<DragRow label="Status" bind:visible={column.visible} />
		<DragRow label="Status" bind:visible={column.visible} hideDisabled />   ← cannot be turned off now

		Dragging is up to the page (rows do not move by themselves). Anything else you
		give the row goes onto it, so the page can add the browser's drag events:
		<DragRow
			label="Status"
			bind:visible={column.visible}
			draggable="true"
			dragging={draggedKey === 'status'}
			ondragstart={…}
			ondragover={…}
			ondragend={…}
		/>

	Props:
		label          the name of the row
		visible        true = shown (switch on). Use bind:visible to read the switch
		hideDisabled   true = a shown row cannot be switched off (e.g. too few would be left).
		               A hidden row can always be switched back on
		showLabel      what the switch does, for screen readers: "Show" → "Show Status".
		               Default "Show"
		dragging       true = this is the row being dragged right now (it turns lighter)
		…anything else (draggable, ondragstart, …) is passed straight to the row

	The look lives in drag-row.css.
-->
<script>
	import Icon from '../icon/Icon.svelte';
	import Switch from '../switch/Switch.svelte';
	import './drag-row.css';

	let {
		label = '',
		visible = $bindable(true),
		hideDisabled = false,
		showLabel = 'Show',
		dragging = false,
		class: extraClass = '',
		...rest
	} = $props();
</script>

<div class="hb-drag-row {extraClass}" class:hb-drag-row--dragging={dragging} {...rest}>
	<span class="hb-drag-row__grip"><Icon name="move" size={24} /></span>
	<span class="hb-drag-row__label">{label}</span>
	<Switch
		bind:checked={visible}
		label="{showLabel} {label}"
		disabled={hideDisabled && visible}
	/>
</div>
