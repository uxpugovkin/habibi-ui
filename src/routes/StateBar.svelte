<!--
	STATE BAR — the thin dark strip at the bottom of every prototype and of the home page.
	It is NOT part of the product and NOT part of the design system.
	It holds StatePick switches: theme, direction, and what the "server" answers.

	Figma:  habibi-library → page "overview" → "prototype-settings" → "ptototype-settings"

	Use — once per page (the prototypes via their StatePanel, the library via LibraryStateBar).
	List the switches as Figma does, from left to right — Theme is always the last one:
		<StateBar>
			<StatePick label="Direction" options={directions} bind:value={proto.rtl} />
			<StatePick label="Theme" options={themes} bind:value={proto.theme} />
		</StateBar>

	The bar is 20px tall and sits on top of the page, so the page leaves 20px free at the bottom:
		height: calc(100vh - var(--state-bar-height));
-->
<script>
	let { children } = $props();
</script>

<!-- Always Olive Dark and left to right (as in Figma), whatever theme and direction
     the page shows, so it never looks like part of the screen. -->
<aside class="bar" data-theme="olive-night" dir="ltr" aria-label="Prototype states">
	{@render children()}
</aside>

<style>
	:global(:root) {
		--state-bar-height: 20px;
	}
	.bar {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		z-index: 100; /* above everything, also above save bars and side panels */
		display: flex;
		align-items: center;
		justify-content: flex-end; /* the switches sit at the right end, Theme last */
		gap: 12px;
		height: var(--state-bar-height);
		padding: 0 12px;
		background: var(--uncolorful-grey-background);
	}
</style>
