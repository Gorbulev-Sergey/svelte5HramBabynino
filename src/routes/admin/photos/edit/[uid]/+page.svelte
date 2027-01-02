<script lang="ts">
	import Photo from '#lib/components/photos/Photo.svelte';
	import { goto } from '$app/navigation';
	import { type IPhoto, Photo as _Photo } from '#lib/models/photos/Photo';
	import { Album } from '#lib/models/photos/Album';
	import { db } from '#lib/settings/firebase';
	import { onValue, push, ref as refDb } from 'firebase/database';
	import MaketAdmin from '#lib/components/Maket/MaketAdmin.svelte';
	import BreadCrumb from '#lib/components/BreadCrumb.svelte';
	import Dialog from '#lib/components/Dialog.svelte';
	import Column from '#lib/components/Column.svelte';
	import { getBuckets, getFolders, getPhotos, getPhotosNoCash } from '#lib/remote/minio.remote.js';
	import Subtitle from '#lib/components/Subtitle.svelte';
	import PinButton from '#lib/components/PinButton.svelte';
	import type { IAlbum } from '#lib/models/photos/Album.js';
	import { onMount } from 'svelte';
	import { page } from '$app/state';

	let album = $state<IAlbum>(Album());
	let checkedPhotos: string[] = $state([]);
	let isSecondTabActive = $state(false);

	let buckets = $derived(await getBuckets());
	let selectedBucket = $derived(buckets?.[0] || '');
	let folders = $derived(await getFolders(selectedBucket?.name));
	let selectedFolder = $derived(folders?.[0] || '');
	let photos = $derived(getPhotosNoCash({ bucket: selectedBucket?.name, folder: selectedFolder }));
	// Для работы с фотографиями MinIO
	interface IMinIOStore {
		isShow: boolean;
		photos: string[];
	}
	let minIOStore = $state<IMinIOStore>({
		isShow: false,
		photos: []
	});

	onMount(async () => {
		onValue(refDb(db, `/photos/${page.params.uid}`), s => {
			if (s.exists()) {
				album = s.val();
			}
		});
	});
	let { data } = $props();
</script>

<MaketAdmin {data}>
	{#snippet breadCrumb()}
		<BreadCrumb
			routes={[{ title: 'Редактировать фотоальбом', url: '/admin/photos/edit' }]}
			hasStartArrow={false} />
	{/snippet}
	{#snippet medium()}
		<div class="d-flex align-items-center justify-content-end">
			<div class="d-flex align-items-center gap-1"></div>
			<div class="d-flex align-items-center gap-1">
				<button class="btn btn-sm rounded-3" onclick={() => goto(`/admin/photos`)}>Отмена</button>
				<button
					class="btn btn-sm btn-solid theme-inverse rounded-3"
					onclick={async () => {
						if (!album.cover && album.photos.length > 0) album.cover = album.photos[0].url;
						push(refDb(db, '/photos'), album);
						goto('/admin/photos');
					}}>
					Сохранить
				</button>
			</div>
		</div>
	{/snippet}
	{#snippet sub()}
		<div class="d-flex flex-wrap justify-content-between align-items-center">
			<div class="nav gap-1">
				<a
					class="btn btn-sm border-0 rounded-3 active"
					data-bs-toggle="tab"
					href="#cover"
					onclick={() => (isSecondTabActive = false)}>
					Обложка
				</a>
				<a
					class="btn btn-sm border-0 rounded-3"
					data-bs-toggle="tab"
					href="#content"
					onclick={() => (isSecondTabActive = true)}>
					Фотографии
				</a>
			</div>
			{#if isSecondTabActive}
				<div class="d-flex flex-wrap gap-1">
					<button class="btn btn-sm rounded-3" onclick={() => album.photos.push(_Photo())}>
						<i class="fa-solid fa-plus"></i> 1 фото
					</button>
					<button
						class="btn btn-sm rounded-3"
						onclick={() => {
							[...new Array(5)].forEach(i => album.photos.push(_Photo()));
						}}>
						<i class="fa-solid fa-plus"></i> 5 фото
					</button>
					<button
						class="btn btn-sm rounded-3 me-2"
						onclick={() => {
							[...new Array(10)].forEach(i => album.photos.push(_Photo()));
						}}>
						<i class="fa-solid fa-plus"></i> 10 фото
					</button>
					<button
						class="btn btn-sm rounded-3"
						onclick={() => {
							minIOStore.isShow = true;
						}}>
						<i class="fa-solid fa-cloud-arrow-down me-1"></i>из minIO
					</button>
				</div>
			{/if}
		</div>
	{/snippet}

	<div class="rounded-3 p-3 bg-white text-dark">
		<div class="tab-content">
			<!-- Вкладка обложка -->
			<div id="cover" class="tab-pane active show">
				<div class="row g-2">
					<div class="md:col-8">
						<div class="d-flex flex-column gap-2">
							<input
								class="form-control border-secondary shadow-none rounded-3"
								placeholder="заголовок"
								bind:value={album.title} />
							<input
								class="form-control border-secondary shadow-none rounded-3"
								placeholder="описание"
								bind:value={album.description} />
							<div class="input-group rounded-3 mb-3">
								<span class="input-group-text border-secondary rounded-start-3">
									Дата публикации
								</span>
								<input
									type="date"
									class="form-control border-secondary shadow-none rounded-end-3"
									bind:value={album.date} />
							</div>
						</div>
					</div>
					<div class="md:col-4">
						<div class="d-flex flex-column gap-2">
							<input
								class="form-control rounded-3 border-secondary shadow-none"
								placeholder="обложка (url фото)"
								bind:value={album.cover} />
							{#if album.cover}
								<img class="card-img rounded-3" src={album.cover} alt="" />
							{/if}
						</div>
					</div>
				</div>
			</div>
			<!-- Вкладка содержимое -->
			<div id="content" class="tab-pane">
				<div class="row row-cols-1 sm:row-cols-2 md:row-cols-3 lg:row-cols-4 g-2">
					{#each new Array(album.photos.length) as _, i}
						<div class="col">
							<Photo
								bind:photo={album.photos[i]}
								onUp={() => album.photos.splice(i - 1, 0, album.photos.splice(i, 1)[0])}
								onDown={() => album.photos.splice(i + 1, 0, album.photos.splice(i, 1)[0])}
								onDelete={() => album.photos.splice(i, 1)} />
						</div>
					{/each}
				</div>
			</div>
		</div>
	</div>
</MaketAdmin>

<Dialog
	title="Добавить фотографии из minIO хранилища"
	bind:isShow={minIOStore.isShow}
	onOk={() => {
		if (minIOStore.photos.length > 0) {
			minIOStore.photos.forEach(v => {
				let p = album.photos.find((p: IPhoto) => p.url === v);
				if (p === undefined) album.photos = [...album.photos, _Photo('', v)];
			});
			minIOStore.isShow = false;
			console.log(minIOStore.photos);
		}
	}}
	onCancel={() => {
		minIOStore.isShow = false;
	}}
	isFullScreen={true}>
	<Column gap="2">
		<div class="d-flex align-items-center justify-content-between gap-3 w-100">
			<section class="d-flex align-items-center gap-0">
				{#each selectedFolder?.split('/') as item, i}
					{#if i == 0}
						<button
							class="badge rounded-3"
							onclick={async () => (selectedFolder = folders ? folders[0] : '')}>
							<b>{selectedBucket.name}:</b>
						</button>
					{/if}

					<div class="badge bg-transparent rounded-3 p-1">
						<i class="bi bi-chevron-right"></i>
					</div>

					<button
						class="badge rounded-3"
						onclick={async () => {
							selectedFolder = selectedFolder
								?.split('/')
								?.slice(0, i + 1)
								?.join('/');
							await getPhotos({
								bucket: selectedBucket?.name,
								folder: selectedFolder
							}).refresh();
						}}>
						{item}
					</button>
				{/each}
			</section>
			<section class="d-flex align-items-center gap-3">
				<PinButton
					titleNoPressed={'Выбрать все'}
					titlePressed={'Снять все'}
					onPressed={async value => {
						if (value) {
							(await photos).forEach(i => {
								minIOStore.photos.push(i.url);
							});
						} else {
							minIOStore.photos = [];
						}
					}} />
				<small class="badge bg-10 rounded-3">
					в папке: <b class="text-dark">{(await photos)?.length} фото</b>
				</small>
			</section>
		</div>

		<div class="d-flex gap-2 w-100">
			<section class="d-flex flex-column gap-3" style="max-width: 20%;">
				<section class="d-flex flex-column align-items-stretch gap-1">
					<Subtitle title="Бакеты:"></Subtitle>
					{#each buckets as bucket}
						<button
							class="btn btn-sm w-100 justify-content-start rounded-3 {selectedBucket.name ===
							bucket.name
								? 'btn-subtle theme-inverse fw-bold'
								: ''}"
							onclick={async () => {
								selectedBucket = bucket;
							}}>
							{bucket.name}
						</button>
					{/each}
				</section>

				<div class="d-flex flex-column align-items-stretch gap-1">
					<Subtitle title="Папки:"></Subtitle>
					{#each folders as folder}
						<button
							class="btn btn-sm w-100 justify-content-start rounded-3 text-wrap text-start {selectedFolder ===
							folder
								? 'btn-subtle theme-inverse fw-bold'
								: ''}"
							onclick={() => {
								selectedFolder = folder;
							}}>
							{folder}
						</button>
					{/each}
				</div>
			</section>

			<div class="flex-grow-1 w-100">
				<div class="row row-cols-1 md:row-cols-4 g-2 w-100 m-auto">
					<!-- svelte-ignore await_block_deprecated -->
					{#await photos then photos1}
						{#each photos1 as photo}
							<div class="col position-relative overflow-y-auto">
								<!-- svelte-ignore a11y_click_events_have_key_events -->
								<!-- svelte-ignore a11y_no_static_element_interactions -->
								<div
									class="h-100 rounded-3 w-100 d-flex align-items-start justify-content-end hover-lift"
									style="background-image: url({photo.url}); background-repeat: no-repeat; background-position: center; background-size: cover; min-height:11.5em; cursor:pointer"
									onclick={() => {
										minIOStore.photos = !minIOStore.photos.includes(photo.url)
											? [...minIOStore.photos, photo.url]
											: minIOStore.photos.filter(v => v != photo.url);
									}}>
									<input
										type="checkbox"
										class="check m-1 bg-1 bg-opacity-50"
										value={photo.url}
										bind:group={minIOStore.photos} />
								</div>
							</div>
						{/each}
					{/await}
				</div>
			</div>
		</div>
	</Column>
</Dialog>
