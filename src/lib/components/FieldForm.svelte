<script lang="ts">
	interface IProps {
		title?: string;
		type?: string;
		placeholder?: string;
		value?: any;
	}
	let {
		title,
		type,
		placeholder = title?.replace(':', ''),
		value = $bindable()
	}: IProps = $props();
</script>

<div class="w-100">
	{#if title}
		<small class="ms-1">{title}</small>
	{/if}
	{#if type}
		<input class="form form-control shadow-none rounded-3" {type} {placeholder} {value} />
	{:else}
		<input class="form form-control shadow-none rounded-3" {placeholder} {value} />
	{/if}
</div>
