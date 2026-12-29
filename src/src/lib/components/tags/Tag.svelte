<script lang="ts">
	import { Tag, type ITag } from '#lib/models/Tag';

	interface IProps {
		item?: ITag;
		onDelete?: () => void;
	}

	let { item = Tag(), onDelete = () => {} }: IProps = $props();
</script>

<div class="d-flex align-items-centerrounded-3">
	<small class="bg-1 bg-opacity-80 px-2 rounded-start-3">{item.name}</small>
	<button
		title="Удалить"
		class="btn btn-xs px-1 btn-dark rounded-0 rounded-end-3 border-0"
		onclick={() => onDelete()}
	>
		<i class="fa-solid fa-delete-left"></i>
	</button>
</div>
