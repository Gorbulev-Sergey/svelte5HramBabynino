<script lang="ts">
	import { Tag, type ITag } from '#lib/models/Tag';

	interface IProps {
		title?: string;
		tags?: ITag[];
		selected?: ITag;
		onSelect?: (v: ITag) => ITag;
		_class?: string;
	}

	let {
		title = 'тег:',
		tags = [],
		selected = Tag('главное', 'Главное'),
		onSelect,
		_class
	}: IProps = $props();
</script>

<div class="btn-group {_class}">
	<div class="btn btn-sm bg-dark text-light">{title}</div>
	<div class="dropdown">
		<button
			class="btn btn-sm text-dark dropdown-toggle rounded-0 rounded-end"
			data-bs-toggle="dropdown"
		>
			{selected.name}
		</button>
		<ul class="dropdown-menu bg-light border-0 overflow-y-scroll" style="max-height: 75vh;">
			<div class="d-flex flex-column">
				{#each tags as item}
					<li>
						<button
							class="btn {item.name == selected.name
								? 'fw-bold '
								: ''} btn-sm text-dark rounded-0 w-100 text-start text-nowrap"
							onclick={() => {
								selected = item;
								onSelect?.(item);
							}}
						>
							{item.name}
						</button>
					</li>
				{/each}
			</div>
		</ul>
	</div>
</div>
