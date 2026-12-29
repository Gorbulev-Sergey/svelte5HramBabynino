<script lang="ts">
	interface IProps {
		title?: string;
		selected?: boolean;
		onSelect?: (v: boolean) => boolean;
		_class?: string;
	}
	let { title = 'Заголовок', selected = true, onSelect, _class }: IProps = $props();
</script>

<div class="btn-group {_class}">
	<div class="btn btn-sm btn-dark text-dark">{title}</div>
	<div class="dropdown">
		<button
			class="btn btn-sm text-dark dropdown-toggle rounded-0 rounded-end"
			data-bs-toggle="dropdown"
		>
			{selected ? 'да' : 'нет'}
		</button>
		<ul class="dropdown-menu">
			<li>
				<button
					class="dropdown-item"
					onclick={() => {
						selected = true;
						onSelect?.(selected);
					}}
				>
					да
				</button>
			</li>
			<li>
				<button
					class="dropdown-item"
					onclick={() => {
						selected = false;
						onSelect?.(selected);
					}}
				>
					нет
				</button>
			</li>
		</ul>
	</div>
</div>
