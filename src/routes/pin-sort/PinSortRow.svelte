<!--
	PIN-SORT ROW — prototype only. A DragRow with two more controls:
	a sort arrow next to the name and a pin before the switch.

	Figma:  habibi-library → "Table settings" → "Pin / Unpin + Sort"

		[ grip ][ name ↓ ]……………………[ pin ][ switch ]

	How the two controls show:
		- on a row the pointer is over (or the keyboard is in): grey, as a hint.
		  When the pointer leaves, the row is white again and the hints are gone
		  (a click does not keep them: only keyboard focus does)
		- on the sorted / pinned column: accent colour, always
		- the pointer on the pin of the pinned column: "unpin" icon — but not
		  right after the click that pinned it, only once the pointer comes back

	Use:
		<PinSortRow
			label="Status"
			bind:visible={column.visible}
			pinned={pinnedKey === 'status'}
			sort={sortKey === 'status' ? sortDirection : ''}
			onpin={…}
			onsort={…}
		/>

	Props:
		label     the name of the column
		visible   true = shown (switch on). Use bind:visible
		pinned    true = this column is the pinned one
		sort      '' (not sorted) | 'down' | 'up'
		onpin     called on a click on the pin
		onsort    called on a click on the arrow
		dragging  true = this is the row being dragged right now (it turns lighter)
		…anything else (draggable, ondragstart, …) is passed straight to the row
-->
<script>
	import { Icon, Switch } from '#lib';
	import PinIcon from './PinIcon.svelte';

	let {
		label,
		visible = $bindable(true),
		pinned = false,
		sort = '',
		onpin,
		onsort,
		dragging = false,
		...rest
	} = $props();

	// True from a click on the pin until the pointer leaves it: the icon that was
	// just chosen stays on screen, instead of turning at once into its opposite.
	let justClicked = $state(false);

	function clickPin() {
		justClicked = true;
		onpin();
	}
</script>

<div class="row" class:row--dragging={dragging} {...rest}>
	<span class="grip"><Icon name="move" size={24} /></span>

	<span class="name">
		<span class="label">{label}</span>
		<button
			class="control"
			class:control--on={sort !== ''}
			type="button"
			title="Sort by {label}"
			aria-label="Sort by {label}"
			onclick={onsort}
		>
			<Icon name={sort === 'up' ? 'arrow-up' : 'arrow-down'} size={20} />
		</button>
	</span>

	<span class="end">
		<button
			class="control"
			class:control--on={pinned}
			class:control--fresh={justClicked}
			type="button"
			title={pinned ? `Unpin ${label}` : `Pin ${label}`}
			aria-label={pinned ? `Unpin ${label}` : `Pin ${label}`}
			aria-pressed={pinned}
			onclick={clickPin}
			onmouseleave={() => (justClicked = false)}
		>
			<span class="pin-on"><PinIcon /></span>
			<span class="pin-off"><PinIcon off /></span>
		</button>
		<Switch bind:checked={visible} label="Show {label}" />
	</span>
</div>

<style>
	/* Sizes from Figma: 6px above and below, 4px at the sides and between the parts. */
	.row {
		display: flex;
		align-items: center;
		gap: 4px;
		padding: 6px 4px;
		border-radius: var(--radius-m);
		background: var(--uncolorful-grey-surface);
		color: var(--uncolorful-grey-primary);
	}
	.row:hover,
	.row:has(:focus-visible) {
		background: var(--uncolorful-grey-background);
	}
	.row--dragging {
		opacity: 0.4;
	}

	/* Figma puts the 24px grip into a 20px slot. */
	.grip {
		flex: none;
		display: flex;
		justify-content: center;
		width: 20px;
		color: var(--uncolorful-grey-tertiary);
		cursor: grab;
	}

	.name {
		display: flex;
		align-items: center;
		gap: 2px;
		min-width: 0;
	}
	.label {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font: var(--text-body-c);
	}

	.end {
		flex: 1;
		display: flex;
		align-items: center;
		justify-content: flex-end;
		gap: 8px;
		padding: 0 4px;
	}

	/* ---------- The arrow and the pin ---------- */

	.control {
		display: flex;
		padding: 0;
		border: 0;
		border-radius: var(--radius-s);
		background: transparent;
		color: var(--uncolorful-grey-tertiary);
		cursor: pointer;
		opacity: 0; /* hidden until the row is hovered; still reachable by keyboard */
	}
	.row:hover .control,
	.row:has(:focus-visible) .control,
	.control--on {
		opacity: 1;
	}
	.control--on {
		color: var(--boring-blue-50);
	}
	.control:focus-visible {
		outline: 2px solid var(--boring-blue-50);
	}

	/* The pin shows "pin" — except the pinned one under the pointer, which offers "unpin". */
	.pin-on,
	.pin-off {
		display: flex;
	}
	.pin-off {
		display: none;
	}
	.control--on:not(.control--fresh):hover .pin-on {
		display: none;
	}
	.control--on:not(.control--fresh):hover .pin-off {
		display: flex;
	}
</style>
