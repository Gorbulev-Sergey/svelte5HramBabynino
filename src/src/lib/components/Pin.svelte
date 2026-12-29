<script lang="ts">
	class Props {
		text?: string = '';
		title?: string = '';
		iconClass?: string;
		checked?: boolean | null;
		_class?: string;
		onChange? = () => {};
	}

	let {
		text,
		title,
		iconClass,
		checked = $bindable(),
		_class = 'btn btn-xs rounded-3',
		onChange = () => {}
	}: Props = $props();
</script>

<button
	title=""
	class={_class}
	onclick={() => {
		checked = !checked;
		onChange();
	}}
>
	<div class="d-flex align-items-center gap-1">
		<i class="{iconClass} {!checked ? 'fg-3' : ''}"></i>
		{#if text}
			<div class="">{text}</div>
		{/if}
	</div>
</button>
