<!--
	TAG INPUT
	A box to type several short texts into. Each one becomes a tag in the box;
	the × on a tag removes it.

	Figma:  habibi-library → page "multi-select" → "combobox" (filled: tags in the box)

	Use:
		<TagInput label="Languages" placeholder="Type and press Enter" bind:value={languages} />

	Props:
		value        the texts, as a list. Use bind:value to read them
		label        text above the box
		placeholder  grey text in the box while nothing is typed
		hint         small help text under the box
		error        error message under the box. When set, the field turns red
		disabled     true = cannot be changed
		removeLabel  the first word of the × button's name for screen readers: "Remove" + the
		             tag's text. Default "Remove" (give your own for another language)
		markedLabel  what screen readers hear after the first Backspace: it + the tag's text.
		             Default "Press Backspace again to remove"

	How it behaves:
		- Enter (or a comma: "," or the Arabic "،") turns what is typed into a tag;
		  leaving the box does too
		- pasting "a, b, c" makes three tags
		- the same text twice is added once (the case counts: "Alpha" and "alpha" are two)
		- Backspace in an empty box first marks the last tag, a second Backspace removes it.
		  Any other key unmarks it
		- while an input method (IME) is still composing a word, Enter does not make a tag
		- with many tags the box grows taller, the tags wrap to new lines

	Screen readers: the hint or error is read with the box, and an error marks it invalid.

	The look of the box lives in ../field/field.css (shared with TextInput and Select);
	what is special here lives in ./tag-input.css.
-->
<script>
	import Tag from '../tag/Tag.svelte';
	import '../field/field.css';
	import './tag-input.css';

	let {
		value = $bindable([]),
		label = '',
		placeholder = '',
		hint = '',
		error = '',
		disabled = false,
		removeLabel = 'Remove',
		markedLabel = 'Press Backspace again to remove',
		class: extraClass = ''
	} = $props();

	let typed = $state(''); // what is in the box now, not a tag yet
	let marked = $state(false); // true = the last tag is marked: the next Backspace removes it
	let input;

	const uid = $props.id();
	const tipsId = `${uid}-tips`;

	// The commas that end a tag: the Latin one and the Arabic one.
	const SEPARATORS = /[,،]/;

	// Turns a text into tags: one per part between commas. Empty parts and repeats are skipped.
	function addTexts(text) {
		const next = [...value];
		for (const part of text.split(SEPARATORS)) {
			const tag = part.trim();
			if (tag && !next.includes(tag)) next.push(tag);
		}
		if (next.length !== value.length) value = next;
	}

	// Turns what is typed into a tag.
	function add() {
		addTexts(typed);
		typed = '';
	}

	// Removes one tag. The focus goes back to the box (the × that had it is gone).
	function remove(index) {
		value = value.filter((_, other) => other !== index);
		marked = false;
		input.focus();
	}

	function onkeydown(event) {
		// An input method is still composing a word: its Enter picks the word, it is not ours.
		// (Safari says so only with keyCode 229.)
		if (event.isComposing || event.keyCode === 229) return;

		if (event.key === 'Backspace' && typed === '' && value.length) {
			if (marked) remove(value.length - 1);
			else marked = true;
			return;
		}
		marked = false;

		if (event.key === 'Enter') {
			event.preventDefault();
			add();
		}
	}

	// A comma in the box (typed on any keyboard, or pasted: "a, b, c") ends the tags before it.
	// Read from the text, not from the key: phone keyboards and input methods do not always
	// say which key it was.
	function oninput() {
		if (SEPARATORS.test(typed)) add();
	}
</script>

<!-- A <div>, not a <label>: a label would pass its clicks to the first × inside it. -->
<div
	class="hb-field hb-tag-input {extraClass}"
	class:hb-field--error={error}
	class:hb-field--disabled={disabled}
>
	{#if label}<span class="hb-field__label">{label}</span>{/if}

	<!-- A click anywhere in the box puts the cursor in it. -->
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
	<span class="hb-field__body" onclick={() => input.focus()}>
		<!-- Keyed by place, not by text: a list from the page may hold the same text twice. -->
		{#each value as text, index (index)}
			<Tag
				{disabled}
				class={marked && index === value.length - 1 ? 'hb-tag-input__tag--marked' : ''}
				onremove={() => remove(index)}
				removeLabel="{removeLabel} {text}">{text}</Tag
			>
		{/each}
		<input
			class="hb-field__input"
			bind:this={input}
			bind:value={typed}
			aria-label={label || placeholder}
			aria-invalid={error ? 'true' : undefined}
			aria-describedby={error || hint ? tipsId : undefined}
			placeholder={value.length ? '' : placeholder}
			{disabled}
			{onkeydown}
			{oninput}
			onblur={() => {
				marked = false;
				add();
			}}
		/>
	</span>

	{#if error || hint}
		<span class="hb-field__tips"><span id={tipsId}>{error || hint}</span></span>
	{/if}

	<!-- Not drawn: tells screen-reader users that the next Backspace removes the marked tag. -->
	<span class="hb-tag-input__status" aria-live="polite">
		{marked ? `${markedLabel} ${value.at(-1)}` : ''}
	</span>
</div>
