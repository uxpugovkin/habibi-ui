<!--
	OVERRIDE TAG — a small icon-only tag that says a shift setting is overridden.

	Figma:  madirect-habibi → "override-tag"  (habibi tag, Neutral / S, icon only)
	        type: price · limit · script · manager · radius.
	        Hover darkens it and opens the hint (section "Tooltips"): the setting, then
	        "Set individually for 14 slots" (a day cell) or "… for this slot" (a slot).

	Use:
		<OverrideTag type="script" text="Set individually for 3 slots" />
		<OverrideTag type="price" past />      ← on a past day: greyed out

	Props:
		type    a key of `overrides` in data.js
		text    the second line of the hint.  Default "Set individually for this slot"
		past    true = the day is over (the library Tag's disabled look)
		below   true = the hint opens under the tag (for the first row, under the day names)
-->
<script>
	import { Tag, Tooltip } from '#lib';
	import { overrides } from './data.js';

	let { type, text = 'Set individually for this slot', past = false, below = false } = $props();

	let info = $derived(overrides[type]);
</script>

<Tooltip title={info.title} {text} placement={below ? 'bottom' : 'top'}>
	<span class="override" role="img" aria-label="{info.title}. {text}">
		<Tag size="s" icon={info.icon} disabled={past} />
	</span>
</Tooltip>

<style>
	.override {
		display: inline-flex;
		border-radius: var(--radius-s);
	}
	/* Figma: hover lights the tag up. */
	.override:hover :global(.hb-tag) {
		--tag-fill: var(--uncolorful-grey-disabled);
	}
</style>
