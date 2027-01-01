<script lang="ts">
	import Photo from '#lib/components/photos/Photo.svelte';
	import { goto } from '$app/navigation';
	import { Photo as _Photo } from '#lib/models/photos/Photo';
	import { Album } from '#lib/models/photos/Album';
	import { db, storage } from '#lib/settings/firebase';
	import { push, ref as refDb } from 'firebase/database';
	import { ref, getDownloadURL, listAll, type StorageReference } from 'firebase/storage';
	import Modal from '#lib/components/Modal.svelte';
	import type { IVkAlbum, IVkPhoto } from '../vk';
	import MaketAdmin from '#lib/components/Maket/MaketAdmin.svelte';
	import BreadCrumb from '#lib/components/BreadCrumb.svelte';
	import Dialog from '#lib/components/Dialog.svelte';
	import Column from '#lib/components/Column.svelte';
	import Block from '#lib/components/Block.svelte';
	import { getBuckets, getFolders, getPhotos } from '#lib/remote/minio.remote.js';
	import Subtitle from '#lib/components/Subtitle.svelte';
	import PinButton from '#lib/components/PinButton.svelte';

	let album = $state(Album());
	let checkedPhotos: string[] = $state([]);
	let isSecondTabActive = $state(false);

	let buckets = $derived(await getBuckets());
	let selectedBucket = $derived(buckets?.[0] || '');
	let folders = $derived(await getFolders(selectedBucket?.name));
	let selectedFolder = $derived(folders?.[0] || '');
	let photos = $derived(getPhotos({ bucket: selectedBucket?.name, folder: selectedFolder }));
	let isModalShow = $state({
		bucket: {
			add: false,
			delete: false,
			download: false,
			path: 'C:/Users/gorbu/Desktop'
		},
		folder: { add: false, delete: false },
		photo: { add: false, delete: false, fullScreen: false }
	});
	// Для работы с фотографиями MinIO
	interface IMinIOStore {
		ref: StorageReference;
		isShow: boolean;
		albums: StorageReference[];
		photos: StorageReference[];
		selectedAlbumIndex: number;
		getPhotos: () => void;
	}
	let minIOStore = $state<IMinIOStore>({
		ref: ref(storage, '/Photos'),
		isShow: false,
		albums: [],
		photos: [],
		selectedAlbumIndex: 0,
		getPhotos: () => {
			if (firestore.albums.length > 0) {
				listAll(
					ref(storage, firestore.albums[$state.snapshot(firestore.selectedAlbumIndex)].fullPath)
				).then(s => {
					firestore.photos = s.items.filter(p => p.name != 'empty');
				});
			}
		}
	});

	// Для работы с фотографиями Firestore
	interface IFirestore {
		ref: StorageReference;
		isModalShow: boolean;
		albums: StorageReference[];
		photos: StorageReference[];
		selectedAlbumIndex: number;
		getPhotos: () => void;
	}
	let firestore = $state<IFirestore>({
		ref: ref(storage, '/Photos'),
		isModalShow: false,
		albums: [],
		photos: [],
		selectedAlbumIndex: 0,
		getPhotos: () => {
			if (firestore.albums.length > 0) {
				listAll(
					ref(storage, firestore.albums[$state.snapshot(firestore.selectedAlbumIndex)].fullPath)
				).then(s => {
					firestore.photos = s.items.filter(p => p.name != 'empty');
				});
			}
		}
	});

	// Для работы с фотографиями VK
	interface IVK {
		isModalShow: boolean;
		albums: IVkAlbum[];
		photos: IVkPhoto[];
		selectedAlbumId: string;
		owner_id: string;
		v: string;
	}
	let vk = $state<IVK>({
		isModalShow: false,
		albums: [],
		photos: [],
		selectedAlbumId: '',
		owner_id: '-164431454',
		v: '5.131'
	});

	let { data } = $props();
</script>

<MaketAdmin {data}>
	{#snippet breadCrumb()}
		<BreadCrumb
			routes={[{ title: 'Создать фотоальбом', url: '/admin/photos/create' }]}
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
					class="btn border-0 rounded-3 active"
					data-bs-toggle="tab"
					href="#cover"
					onclick={() => (isSecondTabActive = false)}>
					Обложка
				</a>
				<a
					class="btn border-0 rounded-3"
					data-bs-toggle="tab"
					href="#content"
					onclick={() => (isSecondTabActive = true)}>
					Фотографии
				</a>
			</div>
			{#if isSecondTabActive}
				<div class="d-flex flex-wrap gap-1 mb-3">
					<button class="btn btn-sm btn-dark rounded-3" onclick={() => album.photos.push(_Photo())}>
						<i class="fa-solid fa-plus"></i> 1 фото
					</button>
					<button
						class="btn btn-sm btn-dark rounded-3"
						onclick={() => {
							[...new Array(5)].forEach(i => album.photos.push(_Photo()));
						}}>
						<i class="fa-solid fa-plus"></i> 5 фото
					</button>
					<button
						class="btn btn-sm btn-dark me-1"
						onclick={() => {
							[...new Array(10)].forEach(i => album.photos.push(_Photo()));
						}}>
						<i class="fa-solid fa-plus"></i> 10 фото
					</button>
					<button
						class="btn btn-sm btn-primary me-1"
						onclick={() => {
							minIOStore.isShow = true;
							listAll(minIOStore.ref).then(result => {
								minIOStore.albums = result.prefixes;
								if (minIOStore.photos.length == 0) {
									minIOStore.getPhotos();
								}
							});
						}}>
						<i class="fa-solid fa-cloud-arrow-down me-1"></i>из minIO
					</button>
					<button
						class="btn btn-sm btn-primary me-1"
						onclick={() => {
							firestore.isModalShow = true;
							listAll(firestore.ref).then(result => {
								firestore.albums = result.prefixes;
								if (firestore.photos.length == 0) {
									firestore.getPhotos();
								}
							});
						}}>
						<i class="fa-solid fa-cloud-arrow-down me-1"></i>из Firestore
					</button>
					<button
						class="btn btn-sm btn-primary me-1"
						onclick={() => {
							vk.isModalShow = true;
							// Запрашиваем список альбомов VK
							fetch('/api/vkalbums', {
								method: 'POST',
								headers: {
									'Content-type': 'application/json; charset=UTF-8'
								},
								body: JSON.stringify({
									owner_id: vk.owner_id,
									v: vk.v
								})
							})
								.then(r => r.json())
								.then(data => {
									if (data.response) {
										vk.albums = [...data.response.items].sort((a, b) =>
											a.title.localeCompare(b.title)
										);

										// Запрашиваем фотографии из первого альбома VK
										if (vk.selectedAlbumId == '') {
											vk.selectedAlbumId = vk.albums[0].id;
											fetch('/api/vkphotos', {
												method: 'POST',
												headers: {
													'Content-type': 'application/json; charset=UTF-8'
												},
												body: JSON.stringify({
													owner_id: vk.owner_id,
													album_id: vk.selectedAlbumId,
													v: vk.v
												})
											})
												.then(r => r.json())
												.then(data => {
													if (data.response) {
														vk.photos = data.response.items;
													}
												});
										}
									}
								});
						}}>
						<i class="fa-solid fa-cloud-arrow-down me-1"></i>из VK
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
		if (checkedPhotos.length > 0) {
			checkedPhotos.forEach(v => {
				album.photos = [...album.photos, _Photo('', v)];
			});
			minIOStore.isShow = false;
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
								checkedPhotos.push(i.url);
							});
						} else {
							checkedPhotos = [];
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
										checkedPhotos = !checkedPhotos.includes(photo.url)
											? [...checkedPhotos, photo.url]
											: checkedPhotos.filter(v => v != photo.url);
									}}>
									<input
										type="checkbox"
										class="check m-1 bg-1 bg-opacity-50"
										value={photo.url}
										bind:group={checkedPhotos} />
								</div>
							</div>
						{/each}
					{/await}
				</div>
			</div>
		</div>
	</Column>
</Dialog>

<!-- Фотографии из хранилища (модальное окно) -->
<Modal isModalShow={firestore.isModalShow} isFullScreen={true}>
	<h5 class="mx-2 text-dark">Добавить фотографии из Firestore</h5>
	<div class="d-flex gap-3 p-2 overflow-hidden">
		<!-- Папки -->
		<div class="d-flex flex-column flex-nowrap gap-2">
			<b>Папки:</b>
			<div class="overflow-y-scroll pe-1">
				<div class="d-flex flex-column flex-nowrap gap-1">
					{#each firestore.albums as item, i}
						<!-- svelte-ignore a11y_click_events_have_key_events -->
						<!-- svelte-ignore a11y_no_static_element_interactions -->
						<div
							class="d-flex flex-nowrap align-items-top {firestore.selectedAlbumIndex == i
								? 'bg-dark text-light'
								: 'bg-light'} px-2 rounded-3"
							style="cursor:pointer"
							onclick={() => {
								firestore.selectedAlbumIndex = i;
								firestore.getPhotos();
							}}>
							<div
								class="text-wrap p-1 {firestore.selectedAlbumIndex == i
									? 'text-light'
									: 'text-dark'}">
								{item.name}
							</div>
						</div>
					{/each}
				</div>
			</div>
		</div>
		<!-- Фотографии -->
		<div class="flex-grow-1 d-flex flex-column gap-2" style="min-width: 70%;">
			<b>Фотографии:</b>
			<div class="overflow-y-scroll overflow-x-hidden">
				<div>
					{#if firestore.photos.length > 0}
						<div class="row row-cols-2 row-cols-md-3 row-cols-lg-5 g-2 justify-content-start">
							{#each firestore.photos as photo, i}
								<div class="col">
									<!-- svelte-ignore a11y_click_events_have_key_events -->
									{#await getDownloadURL(ref(storage, photo.fullPath)) then s}
										<!-- svelte-ignore a11y_click_events_have_key_events -->
										<!-- svelte-ignore a11y_no_static_element_interactions -->
										<div
											class="d-flex align-items-start justify-content-end rounded-3 gap-1 p-1"
											style="background-image: url({s}); background-repeat: no-repeat; background-position: center; background-size: cover; min-height:7.4em;"
											onclick={() => {
												checkedPhotos = !checkedPhotos.includes(s)
													? [...checkedPhotos, s]
													: checkedPhotos.filter(v => v != s);
											}}>
											<input
												type="checkbox"
												class="form-check"
												value={s}
												bind:group={checkedPhotos} />
										</div>
									{/await}
								</div>
							{/each}
						</div>
					{/if}
				</div>
			</div>
		</div>
	</div>
	<div class="d-flex justify-content-end align-items-center gap-1">
		<button
			class="btn text-dark"
			data-bs-dismiss="modal"
			onclick={() => {
				checkedPhotos = [];
				firestore.isModalShow = false;
			}}>
			Отмена
		</button>
		<button
			class="btn btn-dark text-light"
			data-bs-dismiss="modal"
			onclick={() => {
				if (checkedPhotos.length > 0) {
					checkedPhotos.forEach(v => {
						album.photos = [...album.photos, _Photo('', v)];
					});
					checkedPhotos = [];
					firestore.isModalShow = false;
				}
			}}>
			Добавить
		</button>
	</div>
</Modal>

<!-- Фотографии из VK (модальное окно) -->
<Modal isModalShow={vk.isModalShow} isFullScreen={true}>
	<div class="d-flex align-items-center justify-content-between gap-2 mx-3">
		<h5 class="mb-0 text-dark">Добавить фотографии из VK</h5>
		<button
			class="btn btn-sm btn-dark text-light me-5"
			onclick={() => {
				vk.photos.forEach(i => {
					checkedPhotos.push(i.orig_photo.url);
				});
			}}>
			отметить все
		</button>
	</div>
	<div class="d-flex gap-3 p-2 overflow-hidden">
		<!-- Папки -->
		<div class="d-flex flex-column flex-nowrap gap-2">
			<b class="text-dark">Папки:</b>
			<div class="overflow-y-scroll pe-1">
				<div class="d-flex flex-column flex-nowrap gap-1">
					{#each vk.albums as item, i}
						<!-- svelte-ignore a11y_click_events_have_key_events -->
						<!-- svelte-ignore a11y_no_static_element_interactions -->
						<div
							class="d-flex justify-content-between align-items-start {vk.selectedAlbumId == item.id
								? 'bg-dark text-light'
								: 'bg-light text-dark'} px-2 rounded-3"
							style="cursor:pointer"
							onclick={() => {
								vk.selectedAlbumId = item.id;
								vk.photos = [];
								for (let offset = 0; offset < item.size; offset += 50) {
									fetch('/api/vkphotos', {
										method: 'POST',
										headers: {
											'Content-type': 'application/json; charset=UTF-8'
										},
										body: JSON.stringify({
											owner_id: vk.owner_id,
											album_id: vk.selectedAlbumId,
											v: vk.v,
											offset: offset
										})
									})
										.then(r => r.json())
										.then(data => {
											if (data.response) {
												vk.photos = [...vk.photos, ...data.response.items];
											}
										});
								}
							}}>
							<div
								class="text-wrap p-1 {vk.selectedAlbumId == item.id ? 'text-light' : 'text-dark'}">
								{item.title}
							</div>
							<div
								class="badge {vk.selectedAlbumId == item.id
									? 'bg-light text-dark'
									: 'bg-dark text-light'} mt-2">
								{item.size}
							</div>
						</div>
					{/each}
				</div>
			</div>
		</div>
		<!-- Фотографии -->
		<div class="flex-grow-1 d-flex flex-column gap-2" style="min-width: 70%;">
			<b class="text-dark">Фотографии:</b>
			<div class="overflow-y-scroll overflow-x-hidden">
				<div>
					{#if vk.photos.length > 0}
						<div class="row row-cols-2 row-cols-md-3 row-cols-lg-5 g-2 justify-content-start">
							{#each vk.photos as item, i}
								<div class="col">
									<!-- svelte-ignore a11y_click_events_have_key_events -->
									<!-- svelte-ignore a11y_no_static_element_interactions -->
									<div
										class="d-flex align-items-start justify-content-end rounded-3 gap-1 p-1"
										style="background-image: url({item?.orig_photo
											?.url}); background-repeat: no-repeat; background-position: center; background-size: cover; min-height:7.4em;"
										onclick={() => {
											checkedPhotos = !checkedPhotos.includes(item?.orig_photo?.url)
												? [...checkedPhotos, item?.orig_photo?.url]
												: checkedPhotos.filter(v => v != item?.orig_photo?.url);
										}}>
										<input
											type="checkbox"
											class="form-check"
											value={item?.orig_photo?.url}
											bind:group={checkedPhotos} />
									</div>
								</div>
							{/each}
						</div>
					{/if}
				</div>
			</div>
		</div>
	</div>
	<div class="d-flex justify-content-end align-items-center gap-1">
		<button
			class="btn text-dark"
			data-bs-dismiss="modal"
			onclick={() => {
				checkedPhotos = [];
				vk.isModalShow = false;
			}}>
			Отмена
		</button>
		<button
			class="btn btn-dark text-light"
			data-bs-dismiss="modal"
			onclick={() => {
				if (checkedPhotos.length > 0) {
					checkedPhotos.forEach(v => {
						album.photos = [...album.photos, _Photo('', v)];
					});
					checkedPhotos = [];
					vk.isModalShow = false;
				}
			}}>
			Добавить
		</button>
	</div>
</Modal>
