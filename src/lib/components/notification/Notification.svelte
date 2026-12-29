<!--
	NOTIFICATION
	A short message that tells the person what just happened
	("Saved", "Could not connect").

	Figma:  habibi-library → page "notification"

	Use:
		<Notification type="success">User was added</Notification>
		<Notification type="error" onclose={() => (show = false)}>Could not save</Notification>

	Props:
		type        "success" (green) | "info" (blue) | "warning" (orange) | "error" (red) | "neutral" (grey).  Default "info"
		icon        icon name. By default each type has its own icon
		onclose     called when × is clicked. Leave it out to hide the ×
		closeLabel  what screen readers say for the ×. Default "Close" (give your own for
		            another language)

	Text: put it between the tags.

	Notification only draws the message. Where it appears on the screen and
	when it goes away is up to the page.

	Screen readers: an error is announced at once (role="alert"), the other types when the
	reader is free (role="status"). Many screen readers only read a message that appears
	INSIDE something that was already on the page. For a reliable announcement, keep an
	empty box on the page all the time and put the Notification into it:
		<div class="toasts">{#if saved}<Notification type="success">Saved</Notification>{/if}</div>
-->
<script>
	import Icon from '../icon/Icon.svelte';
	import Button from '../button/Button.svelte';
	import './notification.css';

	// The default icon of each type.
	const icons = {
		success: 'check',
		info: 'info',
		warning: 'warning',
		error: 'wrong',
		neutral: 'info'
	};

	let {
		type = 'info',
		icon = '',
		onclose,
		closeLabel = 'Close',
		children,
		class: extraClass = ''
	} = $props();
</script>

<!-- role: errors are read out at once ("alert"), the rest politely ("status"). -->
<div
	class="hb-notification hb-notification--{type} {extraClass}"
	role={type === 'error' ? 'alert' : 'status'}
>
	<Icon name={icon || icons[type]} />
	<span class="hb-notification__text">{@render children?.()}</span>
	{#if onclose}
		<Button mode="ghost" size="m" icon="close" label={closeLabel} onclick={onclose} />
	{/if}
</div>
