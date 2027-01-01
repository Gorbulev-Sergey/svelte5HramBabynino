<script lang="ts">
	interface IProps {
		titleNoPressed?: string;
		titlePressed?: string;
		pressed?: boolean;
		onPressed?: (value: boolean) => void;
		classNoPressed?: string;
		classPressed?: string;
		_class?: string;
	}

	let {
		titleNoPressed = 'включено',
		titlePressed = 'выключено',
		pressed = $bindable(false),
		onPressed = pressed => {},
		classNoPressed = '',
		classPressed = 'btn-solid theme-inverse',
		_class = ''
	}: IProps = $props();
</script>

<button
	class="btn btn-xs rounded-3 {pressed ? classPressed : classNoPressed} {_class}"
	onclick={() => {
		pressed = !pressed;
		onPressed(pressed);
	}}>
	{pressed ? titlePressed : titleNoPressed}
</button>
