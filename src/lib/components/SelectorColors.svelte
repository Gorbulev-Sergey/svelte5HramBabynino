<script lang="ts">
	interface IProps {
		title?: string;
		list: string[];
		selectedItem: string | null;
		onSelect?: () => void;
	}

	let { title, list = [], selectedItem = $bindable(), onSelect = () => {} }: IProps = $props();
</script>

<div class="d-flex">
	<div
		class="d-flex align-items-center small {selectedItem
			? `bg-${selectedItem} bg-opacity-50`
			: 'bg-body'} px-2 py-1 rounded-start-3"
		style="cursor:default;"
	>
		{title}:
		<b>{selectedItem}</b>
	</div>
	<button
		aria-label={title}
		class="btn btn-sm rounded-0 border-0 px-2 rounded-end-3"
		data-bs-toggle="menu"
	>
		<i class="fa-solid fa-chevron-down"></i>
	</button>
	<div class="menu border-0 rounded-3">
		<button
			class="menu-item rounded-3 {!selectedItem ? 'fw-bold' : ''}"
			onclick={() => {
				selectedItem = null;
				onSelect();
			}}
		>
			{'null'}
		</button>
		{#each [...list].sort((a, b) => a.localeCompare(b)) as item}
			<button
				class="menu-item rounded-3 fg-{item} {selectedItem == item ? 'fw-bold' : ''}"
				onclick={() => {
					selectedItem = item;
					onSelect();
				}}
			>
				{item}
			</button>
		{/each}
	</div>
</div>
