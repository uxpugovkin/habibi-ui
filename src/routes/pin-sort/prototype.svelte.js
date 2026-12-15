/*
	PROTOTYPE STATE — what the StatePanel switches (the dark bar at the bottom).

	Use:
		import { proto } from './prototype.svelte.js';

	proto.theme   "light" | "dark" | "olive" | "olive-night".  Figma draws this in olive
	proto.rtl     true = right-to-left
*/

export const proto = $state({
	theme: 'olive',
	rtl: false
});
