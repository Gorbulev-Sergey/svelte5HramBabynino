<script lang="ts">
	import type { Album as _Album } from '#lib/models/photos/Album';
	import Album from '#lib/components/photos/Album.svelte';
	import Container from '#lib/components/Container.svelte';
	import { SETTINGS } from '#lib/settings/settings.svelte.js';
	import Maket from '#lib/components/Maket/Maket.svelte';
	import BreadCrumb from '#lib/components/BreadCrumb.svelte';
	import DialogPhoto from '#lib/components/DialogPhoto.svelte';
	import type { IPhoto } from '#lib/models/photos/Photo.js';

	let { data } = $props();
	let albums = $derived(data.albums);
	let title = 'Галерея наших фотографий';
	let description = 'Фотографии храма и событий нашего прихода';
	let keywords = $derived(`бабынино, храм, храм бабынино, ${title}, ${description}`);

	/*1-ый фильтр) Массив альбомов, отфильтрованных по строке поиска*/
	let searchAlbums = $derived(
		albums.filter(a =>
			a[1].title.toLowerCase().includes(SETTINGS.albums.filters.search.toLowerCase())
		)
	);
	/*2-ый фильтр) Сортируем альбомы по дате*/
	let albumsByDate = $derived(() =>
		SETTINGS.albums.filters.isNewFirst
			? searchAlbums.sort(
					(a1, a2) => new Date(a2[1].date).getTime() - new Date(a1[1].date).getTime()
				)
			: searchAlbums.sort(
					(a1, a2) => new Date(a1[1].date).getTime() - new Date(a2[1].date).getTime()
				)
	);
	/*3-ий фильтр) Вывод альбомов в зависимости от переключателя количества альбомов на странице и количества страниц для отображения*/
	let albumsByCountOnPage = $derived(
		albumsByDate().slice(0, SETTINGS.albums.step * SETTINGS.albums.pages)
	);
	/*Страниц всего*/
	let getPagesCount = $derived(Math.ceil(searchAlbums.length / SETTINGS.albums.columns));

	let fullscreenPhotos: { isShow: boolean; selectedPhoto?: IPhoto; photos: IPhoto[] } = $state({
		isShow: false,
		photos: albums[1][1].photos,
		selectedPhoto: albums[1][1].photos[0]
	});
</script>

<Maket {data}>
	{#snippet breadCrumb()}
		<BreadCrumb routes={[{ title: 'Фотографии', url: 'photos' }]} />
	{/snippet}
	{#snippet sub()}
		<div class="d-flex align-items-center justify-content-between">
			<div class="ps-2 my-0 great-vibes-regular"><b>{title}</b></div>
			<div class="d-flex align-items-center justify-content-end gap-2">
				<!-- Строка поиска -->
				<div class="d-flex border-0 rounded-3 flex-nowrap">
					<div class="p-1 rounded-start">
						<i class="bi bi-search"></i>
					</div>
					<input
						class="form-control form-control-sm rounded-3 bg-white text-dark border-0"
						bind:value={SETTINGS.albums.filters.search}
						placeholder="Поиск фотоальбомов" />
					{#if SETTINGS.albums.filters.search}
						<button
							title="Очистить"
							class="btn btn-sm bg-white border-0"
							onclick={() => (SETTINGS.albums.filters.search = '')}>
							<i class="bi bi-x-lg"></i>
						</button>
					{/if}
				</div>
				<div class="d-flex align-items-center gap-2">
					<div class="small text-dark">сначала:</div>
					<button
						class="btn btn-sm rounded-3"
						onclick={() =>
							(SETTINGS.albums.filters.isNewFirst = !SETTINGS.albums.filters.isNewFirst)}>
						{SETTINGS.albums.filters.isNewFirst ? 'новые' : 'старые'}
					</button>
				</div>
			</div>
		</div>
	{/snippet}
	<Container>
		<div class="d-flex flex-column gap-4">
			<div
				class="row row-cols-1 md:row-cols-2 lg:row-cols-{SETTINGS.albums
					.columns} g-4 justify-content-center">
				{#each albumsByCountOnPage as [uid, album]}
					<div class="col">
						<Album
							{uid}
							{album}
							onClick={() => {
								fullscreenPhotos.photos = album.photos;
								fullscreenPhotos.selectedPhoto = album.photos[0];
								fullscreenPhotos.isShow = true;
							}} />
					</div>
				{/each}
			</div>
			{#if SETTINGS.albums.pages < getPagesCount}
				<div class="d-flex justify-content-center w-100 mt-3">
					<button class="btn rounded-3 px-5" onclick={() => SETTINGS.albums.pages++}>
						Загрузить ещё...
					</button>
				</div>
			{/if}
		</div>
	</Container>
</Maket>

<DialogPhoto
	bind:isShow={fullscreenPhotos.isShow}
	photo={fullscreenPhotos.selectedPhoto}
	photos={fullscreenPhotos.photos} />
