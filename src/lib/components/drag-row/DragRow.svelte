<!--
	DRAG ROW
	One row of a list the person can put in their own order — e.g. the columns in
	table settings: a grip to drag it by, its name, and a switch to show or hide it.
	Optional: a sort arrow next to the name and a pin before the switch.

		[ grip ][ name ↓ ]……………………[ pin ][ switch ]

	Figma:  habibi-library → page "drag-and-drop" → "drag-row"
	        (pin and sort: "Appendix A — LTR" → "Table settings")

	Use:
		<DragRow label="Status" bind:visible={column.visible} />
		<DragRow label="Status" bind:visible={column.visible} hideDisabled />   ← cannot be turned off now

		With pin and sort (each shows only when its handler is given):
		<DragRow
			label="Status"
			bind:visible={column.visible}
			pinned={pinnedKey === 'status'}
			sort={sortKey === 'status' ? sortDirection : ''}
			onpin={() => pin('status')}
			onsort={() => sortBy('status')}
		/>

		Dragging is up to the page (rows do not move by themselves). Anything else you
		give the row goes onto it, so the page can add the browser's drag events:
		draggable="true", ondragstart={…}, ondragover={…}, ondragend={…}

		Moving without a mouse (keyboard users, WCAG 2.5.7): give onmoveup and onmovedown.
		The grip then takes the focus, and ↑ / ↓ on it call them. Moving is up to the page:
		<DragRow label="Status" onmoveup={() => move('status', -1)} onmovedown={() => move('status', 1)} />

	How the pin and the arrow show:
		- pointer over the row (or keyboard focus in it): row turns grey, pin and arrow show, grey
		- pointer out: row is white again, the grey ones hide
		- the pinned column's pin and the sorted column's arrow: always on, accent colour
		- pointer on the pinned pin: "unpin" icon — but not right after the click that
		  pinned it, only once the pointer comes back
	Which column is pinned or sorted is up to the page (one pin, one sort: see the
	table settings rules in ../table/guidelines.js).

	Props:
		label          the name of the row
		visible        true = shown (switch on). Use bind:visible to read the switch
		hideDisabled   true = a shown row cannot be switched off (e.g. too few would be left).
		               A hidden row can always be switched back on
		pinned         true = this is the pinned column
		sort           '' (not sorted) | 'desc' (arrow down) | 'asc' (arrow up) — as in <Table>
		onpin          called on a click on the pin. Without it: no pin
		onsort         called on a click on the arrow. Without it: no arrow
		dragging       true = this is the row being dragged right now (it turns lighter)
		showLabel      screen-reader words for the switch: "Show" → "Show Status".  Default "Show"
		sortLabel      … for the arrow: "Sort by" → "Sort by Status".  Default "Sort by"
		pinLabel       … for the pin:   "Pin" → "Pin Status".  Default "Pin"
		unpinLabel     … for the pinned pin: "Unpin" → "Unpin Status".  Default "Unpin"
		onmoveup       called on ↑ while the grip has the focus (move the row up one place)
		onmovedown     called on ↓ while the grip has the focus (move the row down one place)
		moveLabel      … for the grip: "Move" → "Move Status".  Default "Move"
		moveHint       … read after the grip's name, says how to use it.
		               Default "Use the up and down arrows to move it"
		…anything else (draggable, ondragstart, …) is passed straight to the row

	The look lives in drag-row.css.
-->
<script>
	import { tick } from 'svelte';
	import Icon from '../icon/Icon.svelte';
	import Switch from '../switch/Switch.svelte';
	import './drag-row.css';

	let {
		label = '',
		visible = $bindable(true),
		hideDisabled = false,
		pinned = false,
		sort = '',
		onpin,
		onsort,
		dragging = false,
		showLabel = 'Show',
		sortLabel = 'Sort by',
		pinLabel = 'Pin',
		unpinLabel = 'Unpin',
		onmoveup,
		onmovedown,
		moveLabel = 'Move',
		moveHint = 'Use the up and down arrows to move it',
		class: extraClass = '',
		...rest
	} = $props();

	// True from a click on the pin until the pointer leaves it: the icon that was
	// just chosen stays on screen, instead of turning at once into its opposite.
	let justClicked = $state(false);

	function clickPin() {
		justClicked = true;
		onpin();
	}

	let pinName = $derived(`${pinned ? unpinLabel : pinLabel} ${label}`);

	// Ties the "how to move" hint to the grip, for screen readers.
	const uid = $props.id();
	const hintId = `${uid}-hint`;

	// ↑ / ↓ on the grip ask the page to move the row.
	let movable = $derived(!!(onmoveup || onmovedown));
	async function gripKey(event) {
		const move = { ArrowUp: onmoveup, ArrowDown: onmovedown }[event.key];
		if (!move) return;
		event.preventDefault(); // the arrows would also scroll the page
		const grip = event.currentTarget;
		move();
		// When the page moves the row, the browser drops the focus: give it back to the grip.
		await tick();
		grip.focus();
	}
</script>

<div class="hb-drag-row {extraClass}" class:hb-drag-row--dragging={dragging} {...rest}>
	{#if movable}
		<!-- A span with role="button", not a <button>: Firefox does not start a drag on a <button>. -->
		<span
			class="hb-drag-row__grip"
			role="button"
			tabindex="0"
			aria-label="{moveLabel} {label}"
			aria-describedby={hintId}
			aria-keyshortcuts="ArrowUp ArrowDown"
			onkeydown={gripKey}><Icon name="move" size={24} /></span
		>
		<!-- Not drawn; read by screen readers after the grip's name. -->
		<span class="hb-drag-row__hint" id={hintId}>{moveHint}</span>
	{:else}
		<span class="hb-drag-row__grip"><Icon name="move" size={24} /></span>
	{/if}

	<span class="hb-drag-row__name">
		<span class="hb-drag-row__label">{label}</span>
		{#if onsort}
			<button
				class="hb-drag-row__control"
				class:hb-drag-row__control--on={sort !== ''}
				type="button"
				title="{sortLabel} {label}"
				aria-label="{sortLabel} {label}"
				onclick={onsort}
			>
				<Icon name={sort === 'asc' ? 'arrow-up' : 'arrow-down'} size={20} />
			</button>
		{/if}
	</span>

	<span class="hb-drag-row__end">
		{#if onpin}
			<button
				class="hb-drag-row__control hb-drag-row__pin"
				class:hb-drag-row__control--on={pinned}
				class:hb-drag-row__pin--fresh={justClicked}
				type="button"
				title={pinName}
				aria-label={pinName}
				aria-pressed={pinned}
				onclick={clickPin}
				onmouseleave={() => (justClicked = false)}
			>
				<Icon name="pin-on" class="hb-drag-row__pin-on" />
				<Icon name="pin-off" class="hb-drag-row__pin-off" />
			</button>
		{/if}
		<Switch bind:checked={visible} label="{showLabel} {label}" disabled={hideDisabled && visible} />
	</span>
</div>
