<script lang="ts">
	import type { Snippet } from 'svelte';

	interface IProps {
		breakpoint?: number;
		children?: Snippet;
	}
	let innerWidth = $state(0);
	let { breakpoint = 922, children }: IProps = $props();
</script>

<svelte:window bind:innerWidth />

{#if innerWidth >= breakpoint}
	{@render children?.()}
{/if}
