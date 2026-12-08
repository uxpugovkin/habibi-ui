/*
	ONE COMPONENT PAGE — /ds/button, /ds/textinput, …
	Every name in menu.js gets a page of its own, built when the site is built.
*/
import { error } from '@sveltejs/kit';
import { components } from '../menu.js';

// Which pages to build (the site is static, so they must be listed).
export function entries() {
	return components.map(({ slug }) => ({ component: slug }));
}

export function load({ params }) {
	const found = components.find(({ slug }) => slug === params.component);
	if (!found) error(404, 'There is no such component in the docs');
	return found;
}
