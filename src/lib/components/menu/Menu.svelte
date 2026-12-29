<!--
	MENU
	A floating card with a list of choices (Figma calls it "drop-list").
	Put MenuItem rows inside.

	Figma:  habibi-library → page "menu" → "drop-list"

	Use:
		<Menu>
			<MenuItem icon="edit" onclick={rename}>Rename</MenuItem>
			<MenuItem icon="duplicate" onclick={copy}>Duplicate</MenuItem>
			<div class="hb-menu__heading" role="presentation">Danger zone</div>
			<MenuItem icon="delete" onclick={remove}>Delete</MenuItem>
		</Menu>

	Props:
		label         what the menu is for, for screen readers (optional)
		focusOnOpen   true = when the menu appears, the keyboard focus moves to its first row.
		              Use it for menus that open from a button; then on Esc, close the menu and
		              put the focus back on that button (the page does both)
		role          "menu" (default). "group" for a list of checkboxes (see MultiSelect)

	A heading between groups is a plain <div class="hb-menu__heading" role="presentation">
	(role="presentation": a menu may only hold rows, so the heading is read as plain text).

	Keyboard: ↓ and ↑ move between the rows (round the end), Home and End jump to the first
	and the last row. Disabled rows are skipped.

	Kept simple on purpose: Menu only draws the card. Showing and hiding it,
	and placing it next to a button, is up to the page, e.g.
		{#if open}<Menu focusOnOpen>…</Menu>{/if}
-->
<script>
	import './menu.css';

	let {
		label = '',
		focusOnOpen = false,
		role = 'menu',
		children,
		class: extraClass = ''
	} = $props();

	let card;

	// Every row that can take the focus: MenuItems, and checkboxes in a "group".
	function rows() {
		return [...card.querySelectorAll('button:not(:disabled), input:not(:disabled)')];
	}

	$effect(() => {
		if (focusOnOpen) rows()[0]?.focus();
	});

	function moveFocus(event) {
		const list = rows();
		if (!list.length) return;
		const last = list.length - 1;
		const at = list.indexOf(document.activeElement);

		let next;
		if (event.key === 'ArrowDown') next = at < 0 || at === last ? 0 : at + 1;
		else if (event.key === 'ArrowUp') next = at <= 0 ? last : at - 1;
		else if (event.key === 'Home') next = 0;
		else if (event.key === 'End') next = last;
		else return;

		event.preventDefault(); // the arrows would also scroll the page
		list[next].focus();
	}
</script>

<div
	class="hb-menu {extraClass}"
	{role}
	aria-label={label || undefined}
	bind:this={card}
	onkeydown={moveFocus}
>
	{@render children?.()}
</div>
