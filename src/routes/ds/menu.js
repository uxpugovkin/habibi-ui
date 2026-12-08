/*
	DOCS MENU — the list of everything the docs show, in one place.
	The docs side menu (+layout.svelte), the one-page-per-component route ([component])
	and the home page all read it.

	menu     the components, in groups. Each name is the title of its <Demo>
	guides   longer write-ups that have a page of their own
	slug     a <Demo> title → its address: "Radius and shadows" → "radius-and-shadows"
	         (/ds/radius-and-shadows is its page, /ds#radius-and-shadows its place on /ds)

	To document a new component: add its <Demo> to a section file, then its title here.
*/

export const menu = [
	{ group: 'Foundations', items: ['Colours', 'Typography', 'Icons', 'Radius and shadows'] },
	{ group: 'Basics', items: ['Button', 'Loader'] },
	{
		group: 'Forms',
		items: ['TextInput', 'Select', 'MultiSelect', 'Checkbox', 'Radio', 'Switch', 'Slider']
	},
	{
		group: 'Navigation',
		items: ['Tabs', 'Chip', 'Segmented', 'FilterChip', 'SearchChip', 'Menu', 'Tree', 'Sidebar']
	},
	{
		group: 'Status',
		items: ['Tag', 'Badge', 'Marker', 'Notification', 'Tooltip', 'Skeleton', 'Avatar']
	},
	{ group: 'Data', items: ['Table', 'DragRow', 'EmptyState', 'Splitter'] }
];

export const guides = [
	{ label: 'Tables', path: '/ds/tables' },
	{ label: 'Table settings', path: '/ds/table-settings' }
];

export const slug = (title) => title.toLowerCase().replaceAll(' ', '-');

/** Every component, as { title, slug }. */
export const components = menu.flatMap((section) =>
	section.items.map((title) => ({ title, slug: slug(title) }))
);
