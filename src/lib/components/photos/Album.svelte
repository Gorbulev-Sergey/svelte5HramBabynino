<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { Album, type IAlbum } from '#lib/models/photos/Album';
	import type { Snippet } from 'svelte';

	interface IProps {
		uid: string;
		album: IAlbum;
		children?: Snippet;
	}

	let { uid = '', album = Album(), children }: IProps = $props();
	let bgOpacity = $state(50);
	let styleTransition = 'transition: background-color 0.7s ease;';
</script>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<!-- svelte-ignore a11y_mouse_events_have_key_events -->
<div
	id={uid}
	class="img-fluid rounded-3 d-flex flex-column-reverse h-100 hover-lift text-wrap ratio-16x9"
	style="background-image: url({album.cover});
				background-repeat: no-repeat; background-position: center; background-size: cover;  cursor:pointer;"
	onclick={() => {
		if (uid != '' && album.photos.length > 0) {
			goto(`/fullscreen/photos/${uid}?returnTo=${page.url}#${uid}`);
		}
	}}
	onmouseover={() => (bgOpacity = 90)}
	onmouseout={() => (bgOpacity = 50)}
>
	<div
		class="d-flex flex-column bg-1 bg-opacity-{bgOpacity} px-4 py-3 rounded-bottom-3"
		style={styleTransition}
	>
		<h5 class="w-100 mb-0">
			{album.title}
		</h5>
		<div class="d-flex align-items-end justify-content-between">
			<small class="">{album.description ? album.description : ''}</small>

			<div class="d-flex flex-column align-items-end justify-content-between small mt-1">
				{#if album.date}
					<div class="fg-danger text-nowrap">
						{new Date(album.date).toLocaleDateString('ru-ru', {
							day: 'numeric',
							month: 'long',
							year: 'numeric'
						})}
					</div>
				{/if}
			</div>
		</div>
	</div>
	<div class="flex-grow-1 w-100">
		<div class="d-flex justify-content-end m-1">
			<div class="badge rounded-4 bg-1 bg-opacity-{bgOpacity}" style={styleTransition}>
				{album.photos.length} фото
			</div>
		</div>
		{@render children?.()}
	</div>
</div>
