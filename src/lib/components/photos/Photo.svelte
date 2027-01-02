<script lang="ts">
	import { type IPhoto, Photo } from '#lib/models/photos/Photo';
	import type { Snippet } from 'svelte';
	import FieldForm from '../FieldForm.svelte';

	interface Props {
		photo: IPhoto;
		_class?: String;
		onUp?: () => void;
		onDown?: () => void;
		onDelete?: () => void;
		children?: Snippet;
	}
	let {
		photo = $bindable(Photo()),
		_class = '',
		onUp = () => {},
		onDown = () => {},
		onDelete = () => {},
		children = undefined
	}: Props = $props();
</script>

<div
	class="img-fluid rounded-3 d-flex flex-column {_class}"
	style="background-image: url('{photo.url}');
		background-repeat: no-repeat; background-position: center; background-size: cover; min-height:13em;">
	<div class="flex-grow-1 d-flex justify-content-end align-items-start m-3">
		<!-- svelte-ignore a11y_consider_explicit_label -->
		<button class="btn-icon btn-xs rounded-3" onclick={() => onDelete()}>
			<i class="fa-solid fa-trash fg-danger"></i>
		</button>
	</div>
	<div class="d-flex justify-content-between p-3 rounded-bottom-3">
		<div class="flex-grow-1">
			<input
				class="form-control form-control-sm bg-body bg-opacity-60 rounded-3 border-0 shadow-none mb-1"
				placeholder="заголовок"
				bind:value={photo.title} />
			<input
				class="form-control form-control-sm bg-body bg-opacity-60 rounded-3 border-0 shadow-none"
				placeholder="url"
				bind:value={photo.url} />
		</div>
		<div class="btn-group ms-3">
			<!-- svelte-ignore a11y_consider_explicit_label -->
			<button class="btn btn-sm rounded-0 rounded-start-3 me-1" onclick={() => onUp()}>
				<i class="bi bi-chevron-left"></i>
			</button>
			<!-- svelte-ignore a11y_consider_explicit_label -->
			<button class="btn btn-sm rounded-0 rounded-end-3" onclick={() => onDown()}>
				<i class="bi bi-chevron-right"></i>
			</button>
		</div>
	</div>
	{@render children?.()}
</div>
