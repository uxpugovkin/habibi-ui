<!--
	TOOLTIP
	A small dark bubble with a hint. Appears when the mouse is over something
	(or when it is focused with the keyboard).

	Figma:  habibi-library → page "tooltip"

	Use — wrap the thing that needs a hint:
		<Tooltip text="Download as JSON">
			<Button icon="download" label="Download" />
		</Tooltip>

		<Tooltip title="Last sync" text="12.08.2026, 14:30" placement="bottom">
			<Tag>Synced</Tag>
		</Tooltip>

	Props:
		text        the hint
		title       optional bold first line
		placement   "top" | "bottom".  Default "top"
		align       "center" | "end".  Default "center".
		            "end" lines the bubble up with the end of the wrapped thing, so it does
		            not run off the screen at the far edge. Made for icon buttons: the
		            arrow sits 14px from the end (the middle of a 28px button)

	Wrap ONE thing (one button, one tag…): the bubble belongs to it.
	Screen readers: the bubble is tied to the first thing inside that takes focus (a button,
	a link…) with aria-describedby, so it is read when that thing is focused. This also works
	when that thing appears later or is replaced.
	A Button inside leaves out the browser's own tooltip, so only the bubble shows.
	Esc hides the bubble; the mouse can move onto the bubble without it disappearing.

	Kept simple on purpose: the bubble does not check the edges of the screen.
	Near an edge, pick the placement and align that fit.
-->
<script>
	import { setContext } from 'svelte';
	import './tooltip.css';

	let {
		text = '',
		title = '',
		placement = 'top',
		align = 'center',
		children,
		class: extraClass = ''
	} = $props();

	const uid = $props.id();
	const bubbleId = `${uid}-bubble`;
	let wrapper;
	let dismissed = $state(false); // true after Esc, until the mouse or the focus comes back

	// Tells a Button inside not to show the browser's own tooltip (see Button.svelte).
	setContext('hb-tooltip', true);

	// The first thing inside that takes focus gets the bubble as its description.
	// Done again whenever the content changes (something shown by an {#if}, or replaced).
	$effect(() => {
		function describe() {
			const target = wrapper.querySelector('a[href], button, input, select, textarea, [tabindex]');
			if (target && !target.hasAttribute('aria-describedby')) {
				target.setAttribute('aria-describedby', bubbleId);
			}
		}
		describe();
		const watcher = new MutationObserver(describe);
		watcher.observe(wrapper, { childList: true, subtree: true });
		return () => watcher.disconnect();
	});
</script>

<svelte:window onkeydown={(event) => event.key === 'Escape' && (dismissed = true)} />

<span
	class="hb-tooltip hb-tooltip--{placement} hb-tooltip--align-{align} {extraClass}"
	class:hb-tooltip--dismissed={dismissed}
	bind:this={wrapper}
	onmouseenter={() => (dismissed = false)}
	onfocusin={() => (dismissed = false)}
	role="presentation"
>
	{@render children?.()}
	<span class="hb-tooltip__bubble" id={bubbleId} role="tooltip">
		{#if title}<span class="hb-tooltip__title">{title}</span>{/if}
		{#if text}<span>{text}</span>{/if}
	</span>
</span>
