/*
	SITE MENU — the list of everything on the site, in one place.
	The navigation tree (../SiteNav.svelte), the one-page-per-component route
	([component]) and the cards of the home page (a card per prototype) all read it.

	Figma:  habibi-library → "homepage" → the side menu (groups and names as there)

	groups       the components, in the groups of the Figma menu: Data Input (things that
	             take what the person enters or chooses), Data Output (things that show).
	             Inside those two groups the items are sorted A–Z by their menu name, here
	             in code — add a new one anywhere in its group. Each item:
	               label   the name in the menu
	               title   the title of its <Demo> in ./sections (when it differs from label)
	               slug    its address: /ds/<slug>
	guides       longer write-ups that have a page of their own
	prototypes   one per prototype folder in src/routes
	             `card` = the name on its home card, as in Figma (its picture is
	             ../home/<id>.webp, see ../+page.svelte)

	To document a new component: add its <Demo> to a section file, then an item here.
	To add a prototype: add it to `prototypes`.
*/

/** A <Demo> title → its address: "Radius and shadows" → "radius-and-shadows". */
export const slug = (title) => title.toLowerCase().replaceAll(' ', '-');

const item = (label, title = label) => ({ label, title, slug: slug(title) });
const byName = (items) => items.sort((a, b) => a.label.localeCompare(b.label));

export const groups = [
	{
		id: 'foundations',
		label: 'Foundations',
		items: [
			item('Colors', 'Colours'),
			item('Icons'),
			item('Typo', 'Typography'),
			item('Shadows', 'Radius and shadows')
		]
	},
	{
		id: 'data-input',
		label: 'Data Input',
		items: byName([
			item('Button'),
			item('Inputs', 'TextInput'),
			item('Select'),
			item('MultiSelect'),
			item('Checkbox'),
			item('Chips', 'Chip'),
			item('Segmented'),
			item('FilterChip'),
			item('SearchChip'),
			item('Radio'),
			item('Switch'),
			item('Slider'),
			item('TagInput')
		])
	},
	{
		id: 'data-output',
		label: 'Data Output',
		items: byName([
			item('Avatar'),
			item('Badge'),
			item('Empty Screens', 'EmptyState'),
			item('Loader'),
			item('Marker'),
			item('Menu'),
			item('Tag'),
			item('Notification'),
			item('Tabs'),
			item('Table'),
			item('Tooltip'),
			item('Tree'),
			item('Sidebar'),
			item('Skeleton'),
			item('Splitter'),
			item('Drag and Drop', 'DragRow')
		])
	}
];

export const guides = [
	{ id: 'tables', label: 'Tables', path: '/ds/tables' },
	{ id: 'table-settings', label: 'Table Settings', path: '/ds/table-settings' }
];

export const prototypes = [
	{ id: 'abac-to-be', label: 'ABAC (to be)', card: 'abac-to-be', path: '/abac-to-be' },
	{
		id: 'edit-attributes',
		label: 'ABAC (edit mode)',
		card: 'abac-edit-attributes',
		path: '/edit-attributes'
	},
	{ id: 'rego-playground', label: 'Rego-playground', card: 'rego-v1', path: '/rego-playground' },
	{ id: 'pin-sort', label: 'Pin / Unpin + Sort', card: 'pin-sort', path: '/pin-sort' }
];

/** Every component, as { label, title, slug }. */
export const components = groups.flatMap((group) => group.items);
