<!--
	STATE BAR — the thin dark strip at the bottom of every prototype and of the home page.
	It is NOT part of the product and NOT part of the design system.
	It holds StatePick switches: theme, direction, and what the "server" answers.

	Figma:  habibi-library → page "overview" → "prototype-settings" → "ptototype-settings"

	Use — once, at the end of the prototype page (via its StatePanel) or of the home page:
		<StateBar>
			<StatePick label="Theme" options={themes} bind:value={proto.theme} />
			<StatePick label="Direction" options={directions} bind:value={proto.rtl} />
		</StateBar>

	The bar is 20px tall and sits on top of the page, so the page leaves 20px free at the bottom:
		height: calc(100vh - var(--state-bar-height));
-->
<script>
	let { children } = $props();
</script>

<!-- Always Olive Dark (as in Figma), whatever theme the page shows,
     so it never looks like part of the screen. -->
<aside class="bar" data-theme="olive-night" aria-label="Prototype states">
	{@render children()}
</aside>

<style>
	:global(:root) {
		--state-bar-height: 20px;
	}
	.bar {
		position: fixed;
		inset-inline: 0;
		bottom: 0;
		z-index: 100; /* above everything, also above save bars and side panels */
		display: flex;
		align-items: center;
		gap: 12px;
		height: var(--state-bar-height);
		padding: 0 12px;
		background: var(--uncolorful-grey-background);
	}
</style>
