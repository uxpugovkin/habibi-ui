<!--
	RAIL — the narrow navigation strip of the product: logo, the sections, the person.

	Figma:  madirect-habibi → "rail"
	        "Items are habibi icon-button (Ghost = default, Accent/Secondary = current section).
	         Logo is a brand image slot."

	Use:
		<Rail />

	Built from library Buttons. It is not the library Sidebar: the rail has no title,
	no names and does not expand. Only "Projects" is built; the others say so.
-->
<script>
	import { Button } from '#lib';
	import { notBuilt } from './prototype.svelte.js';
	import logo from './logo.png';

	const sections = [
		{ id: 'companies', label: 'Companies', icon: 'bank' },
		{ id: 'projects', label: 'Projects', icon: 'folder' },
		{ id: 'geopoints', label: 'Geo points', icon: 'geopoint' },
		{ id: 'employees', label: 'Employees', icon: 'employee' },
		{ id: 'workers', label: 'Workers', icon: 'worker' },
		{ id: 'tasks', label: 'Tasks', icon: 'check-all' },
		{ id: 'payments', label: 'Payments', icon: 'card' },
		{ id: 'messages', label: 'Messages', icon: 'chat' },
		{ id: 'history', label: 'History', icon: 'wait' },
		{ id: 'managers', label: 'Managers', icon: 'manager' }
	];
	const current = 'projects';
</script>

<nav class="rail" aria-label="Sections">
	<img class="rail__logo" src={logo} alt="MA" width="36" height="36" />

	<div class="rail__menu">
		{#each sections as section (section.id)}
			{@const active = section.id === current}
			<Button
				appearance={active ? 'accent' : 'default'}
				mode={active ? 'secondary' : 'ghost'}
				icon={section.icon}
				label={section.label}
				aria-current={active ? 'page' : undefined}
				onclick={() => active || notBuilt(section.label)}
			/>
		{/each}
	</div>

	<div class="rail__account">
		<span class="rail__divider"></span>
		<Button mode="ghost" icon="profile" label="Account" onclick={() => notBuilt('Account')} />
	</div>
</nav>

<style>
	.rail {
		flex: none;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: space-between;
		width: 56px;
		padding: 24px 0 8px;
		background: var(--uncolorful-grey-surface);
		border-inline-end: 1px solid var(--uncolorful-grey-border);
	}
	.rail__logo {
		flex: none;
		border-radius: var(--radius-l);
	}
	.rail__menu {
		flex: 1;
		min-height: 0;
		display: flex;
		flex-direction: column;
		justify-content: center;
		gap: 16px;
		padding-bottom: 16px;
		overflow: hidden;
	}
	.rail__account {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 8px;
	}
	.rail__divider {
		width: 32px;
		height: 2px;
		border-radius: 1px;
		background: var(--uncolorful-grey-border);
	}
</style>
