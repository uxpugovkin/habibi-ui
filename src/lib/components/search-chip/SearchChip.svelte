<!--
	SEARCH CHIP
	The search of a table toolbar. It takes little room until it is needed:

		1. closed    a small button with a magnifying glass
		2. open      click it → a box to type in
		3. applied   press Enter (or click away) → a blue chip with the text and an ×

	Figma:  habibi-library → page "search-chip" → "filter-tag-icon" (and "Tables Guide" → "Search and filter")

	Use:
		<SearchChip bind:value={query} />                               ← searches several columns
		<SearchChip bind:value={query} placeholder="Search by name" />  ← searches one column: name it

	Props:
		value         the text that is being searched for. Use bind:value.
		              It only changes when the search is applied or cleared — not on every key press
		placeholder   grey text in the open box.  Default "Search"
		clearLabel    what the × button is called, for screen readers.  Default "Clear search"
		open          true = starts with the box open

	Keyboard: Enter applies the search, Esc closes the box and throws away what was typed.
	After either one, and after ×, the focus stays on the search (the chip or the button).
	When the page changes `value` itself (e.g. "Clear all filters"), the box follows.

	The look lives in ../chip/chip.css and ../field/field.css.
-->
<script>
	import { tick } from 'svelte';
	import Icon from '../icon/Icon.svelte';
	import Button from '../button/Button.svelte';
	import TextInput from '../text-input/TextInput.svelte';
	import '../chip/chip.css';

	let {
		value = $bindable(''),
		placeholder = 'Search',
		clearLabel = 'Clear search',
		open = false,
		class: extraClass = ''
	} = $props();

	// What is in the box while typing. It becomes `value` when the search is applied.
	// (Only the starting value is used here, on purpose — hence the ignore.)
	// svelte-ignore state_referenced_locally
	let typed = $state(value);
	// svelte-ignore state_referenced_locally
	let isOpen = $state(open);

	// Ids of what takes the focus after the box closes: the blue chip, or the closed button.
	const uid = $props.id();
	const chipId = `${uid}-chip`;
	const buttonId = `${uid}-button`;

	// While the box is closed, it follows `value`: the page may change or clear it.
	$effect(() => {
		if (!isOpen) typed = value;
	});

	function apply() {
		value = typed.trim();
		isOpen = false;
	}

	// Moves the focus to what took the box's place (or the ×'s place).
	async function keepFocus() {
		await tick();
		document.getElementById(value ? chipId : buttonId)?.focus();
	}

	function clear() {
		typed = '';
		value = '';
		keepFocus();
	}

	function onkeydown(event) {
		if (event.key === 'Enter') {
			// Without this, the same Enter would also "click" the chip that gets the focus,
			// and open the box again.
			event.preventDefault();
			apply();
			keepFocus();
		}
		if (event.key === 'Escape') {
			typed = value; // throw away what was typed
			isOpen = false;
			keepFocus();
		}
	}

	// Leaving the box applies the search. (When the box closes, the browser also reports
	// a blur: then isOpen is already false, and an Esc must not apply what it threw away.)
	function onblur() {
		if (isOpen) apply();
	}

	// Svelte "action": puts the cursor into the box as soon as it appears.
	function focusInput(wrapper) {
		wrapper.querySelector('input')?.focus();
	}
</script>

{#if isOpen}
	<span class="hb-search-chip {extraClass}" use:focusInput>
		<TextInput
			icon="search"
			{placeholder}
			bind:value={typed}
			{onkeydown}
			{onblur}
			aria-label={placeholder}
		/>
	</span>
{:else if value}
	<span class="hb-chip hb-chip--filter hb-chip--active hb-chip--search {extraClass}">
		<button type="button" id={chipId} onclick={() => (isOpen = true)}>
			<Icon name="search" size={20} />
			<span class="hb-chip__filter-value">{value}</span>
		</button>
		<button type="button" aria-label={clearLabel} onclick={clear}>
			<Icon name="close" size={20} />
		</button>
	</span>
{:else}
	<Button
		icon="search"
		label={placeholder}
		id={buttonId}
		onclick={() => (isOpen = true)}
		class={extraClass}
	/>
{/if}
