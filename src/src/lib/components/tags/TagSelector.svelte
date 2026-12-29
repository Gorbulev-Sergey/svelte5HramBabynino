<script lang="ts">
	import { Tag, type ITag } from '#lib/models/Tag.ts';

	interface IProps {
		title: string;
		tags: ITag[];
		selected: ITag;
		_class?: string;
		onSelect?: () => void;
	}

	let {
		title = '#:',
		tags = [],
		selected = $bindable(Tag()),
		_class = '',
		onSelect
	}: IProps = $props();
</script>

<div class="d-flex {_class}">
	<div class="bg-1 px-3 py-0 rounded-start-3 align-content-center small" style="cursor:default;">
		{title}
	</div>
	<button title="" class="btn btn-sm border-0 rounded-0 rounded-end-3" data-bs-toggle="menu">
		<i class="fa-solid fa-circle-plus"></i>
	</button>
	<div class="menu rounded-3 border-0 overflow-y-scroll" style="max-height: 75vh;">
		{#each [...tags].sort((a, b) => a.name.localeCompare(b.name)) as item}
			<button
				class="menu-item rounded-3"
				onclick={() => {
					selected = item;
					onSelect?.();
				}}
			>
				{item.name}
			</button>
		{/each}
	</div>
</div>
