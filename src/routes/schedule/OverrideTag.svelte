<!--
	OVERRIDE TAG — a small icon-only tag that says a shift setting is overridden.

	Figma:  madirect-habibi → "override-tag"  (habibi tag, Neutral / S, icon only)
	        type: price · limit · script · manager · radius. Hover opens the override hint.

	Use:
		<OverrideTag type="script" />
		<OverrideTag type="price" past />      ← on a past day: greyed out

	Props:
		type    a key of `overrides` in data.js
		past    true = the day is over (the library Tag's disabled look)
		below   true = the hint opens under the tag (for the first row, under the day names)
-->
<script>
	import { Tag, Tooltip } from '#lib';
	import { overrides } from './data.js';

	let { type, past = false, below = false } = $props();

	let info = $derived(overrides[type]);
</script>

<Tooltip text={info.hint} placement={below ? 'bottom' : 'top'}>
	<span class="override" role="img" aria-label={info.hint}>
		<Tag size="s" icon={info.icon} disabled={past} />
	</span>
</Tooltip>

<style>
	.override {
		display: inline-flex;
		border-radius: var(--radius-s);
	}
	/* Figma: hover darkens the fill. */
	.override:hover :global(.hb-tag) {
		--tag-fill: var(--uncolorful-grey-border);
	}
</style>
