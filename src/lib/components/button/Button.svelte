<!--
	BUTTON
	Something you click to make an action happen.

	Figma:  habibi-library → page "button" (covers "button" and "icon-button")

	Use:
		<Button>Cancel</Button>
		<Button appearance="accent" mode="primary" icon="plus">Add user</Button>
		<Button mode="ghost" icon="close" label="Close" />        ← icon only
		<Button href="/users">Go to users</Button>                 ← a link that looks like a button
		<Button onclick={save} disabled={!canSave}>Save</Button>
		<Button icon="play" loading={running} onclick={run}>Run</Button>   ← spins while it runs

	Props:
		appearance   colour set:  "default" (grey) | "accent" (blue) | "danger" (red) | "white".  Default "default"
		mode         how loud:    "primary" (strong fill) | "secondary" (soft fill) | "ghost" (no fill).  Default "secondary"
		size         "s" (28px tall) | "m" (36px tall).  Default "s"
		icon         name of an icon shown BEFORE the text (see Icon)
		iconEnd      name of an icon shown AFTER the text
		label        needed for icon-only buttons: says what the button does (tooltip + screen readers).
		             An icon-only button without it gets a warning in the browser console.
		             Inside a <Tooltip> the browser's own tooltip is left out (the bubble says it)
		disabled     true = cannot be clicked
		loading      true = something is going on: a spinner takes the place of the icon
		             (the text stays, so the button keeps its width). Clicks do nothing meanwhile
		href         if set, the button becomes a link to this address. A disabled or loading
		             link goes nowhere
		onclick      what happens on click. Not called while disabled
		…anything else (type, id, …) is passed straight to the <button>

	Text: put it between the tags. Leave it out for an icon-only button.
-->
<script>
	import { getContext } from 'svelte';
	import Icon from '../icon/Icon.svelte';
	import Loader from '../loader/Loader.svelte';
	import './button.css';

	let {
		appearance = 'default',
		mode = 'secondary',
		size = 's',
		icon = '',
		iconEnd = '',
		label = '',
		disabled = false,
		loading = false,
		href = '',
		onclick,
		children,
		class: extraClass = '',
		...rest
	} = $props();

	// Icons are 20px in size S and 24px in size M (with or without text).
	let iconOnly = $derived(!children);

	// Inside a Tooltip the bubble is the hint: no browser tooltip (title) on top of it.
	const inTooltip = getContext('hb-tooltip') ?? false;
	let title = $derived(inTooltip ? undefined : label || undefined);

	// A link that is disabled or busy has no address, so it goes nowhere.
	let inactive = $derived(disabled || loading);

	// Helpful message while building: an icon-only button needs words for screen readers.
	$effect(() => {
		if (iconOnly && !label && !rest['aria-label'])
			console.warn(`Button: the icon-only button "${icon}" needs a label (what it does).`);
	});
	let iconSize = $derived(size === 'm' ? 24 : 20);

	let classes = $derived(
		[
			'hb-btn',
			`hb-btn--${appearance}`,
			`hb-btn--${mode}`,
			`hb-btn--${size}`,
			iconOnly && 'hb-btn--icon-only',
			extraClass
		]
			.filter(Boolean)
			.join(' ')
	);
</script>

<!-- What goes inside is the same for a real button and for a link. -->
{#snippet content()}
	<!-- The spinner is hidden from screen readers: aria-busy says it, and its "Loading"
	     would otherwise become part of the button's name ("Loading Run"). -->
	{#if loading}<span class="hb-btn__loader" aria-hidden="true"><Loader size={iconSize} /></span>
	{:else if icon}<Icon name={icon} size={iconSize} />{/if}
	{#if children}<span class="hb-btn__label">{@render children()}</span>{/if}
	{#if iconEnd}<Icon name={iconEnd} size={iconSize} />{/if}
{/snippet}

{#if href}
	<!-- A disabled <button> ignores clicks by itself; a link does not, so a disabled link gets no onclick.
	     Without its href an <a> is no longer a link for screen readers: role="link" keeps it one. -->
	<a
		class={classes}
		href={inactive ? undefined : href}
		role={inactive ? 'link' : undefined}
		aria-disabled={disabled ? 'true' : undefined}
		aria-label={label || undefined}
		{title}
		onclick={inactive ? undefined : onclick}
		aria-busy={loading || undefined}
		{...rest}
	>
		{@render content()}
	</a>
{:else}
	<button
		class={classes}
		type="button"
		{disabled}
		aria-label={label || undefined}
		{title}
		onclick={loading ? undefined : onclick}
		aria-busy={loading || undefined}
		{...rest}
	>
		{@render content()}
	</button>
{/if}
