<script lang="ts">
	import { goto } from '$app/navigation';
	import Album from '#lib/components/photos/Album.svelte';
	import type { IAlbum } from '#lib/models/photos/Album.js';
	import { db } from '#lib/settings/firebase';
	import { get, onValue, ref, remove } from 'firebase/database';
	import { onMount } from 'svelte';
	import MaketAdmin from '#lib/components/Maket/MaketAdmin.svelte';
	import { SETTINGS } from '#lib/settings/settings.svelte.js';
	import BreadCrumb from '#lib/components/BreadCrumb.svelte';

	let albums: [string, IAlbum][] = $state([]);
	let filteredAlbums = $derived.by(() =>
		[...albums]
			.sort(([k1, v1], [k2, v2]) =>
				SETTINGS.ADMIN.albums.filters.isNewFirst
					? new Date(v2.date).getTime() - new Date(v1.date).getTime()
					: new Date(v1.date).getTime() - new Date(v2.date).getTime()
			)
			.slice(0, SETTINGS.ADMIN.albums.columns.now * SETTINGS.ADMIN.albums.pages)
	);

	onMount(async () => {
		onValue(ref(db, '/photos'), (s) => {
			if (s.exists()) {
				albums = Object.entries(s.val());
			}
		});
	});

	let downloadImage = async (src: string, i: number) => {
		fetch(src)
			.then((r) => r.blob())
			.then((r) => {
				let link = document.createElement('a');
				link.href = URL.createObjectURL(r);
				link.download = `photo${i}.jpg`;
				document.body.appendChild(link);
				link.click();
				document.body.removeChild(link);
			});
	};
	let { data } = $props();
</script>

<MaketAdmin {data}>
	{#snippet breadCrumb()}
		<BreadCrumb routes={[{ title: 'Фотографии', url: '/admin/photos' }]} hasStartArrow={false} />
	{/snippet}
	{#snippet medium()}
		<div class="d-flex align-items-center gap-1">
			<div class="flex-grow-1 d-flex align-items-center justify-content-end gap-1">
				<button
					class="btn btn-xs rounded-3"
					onclick={() =>
						(SETTINGS.ADMIN.albums.filters.isNewFirst = !SETTINGS.ADMIN.albums.filters.isNewFirst)}
				>
					сначала {SETTINGS.ADMIN.albums.filters.isNewFirst ? 'новые' : 'старые'}
				</button>
				<button
					class="btn btn-xs rounded-3"
					onclick={() => {
						SETTINGS.ADMIN.albums.columns.now == SETTINGS.ADMIN.albums.columns.max
							? (SETTINGS.ADMIN.albums.columns.now = 1)
							: SETTINGS.ADMIN.albums.columns.now++;
						localStorage.setItem(
							'SETTINGS.ADMIN.albums.columns.now',
							String(SETTINGS.ADMIN.albums.columns.now)
						);
					}}
				>
					<span>колонок</span>
					<b class="">{SETTINGS.ADMIN.albums.columns.now}</b>
				</button>
			</div>

			<button
				class="btn btn-sm btn-solid theme-inverse rounded-3"
				onclick={() => goto(`/admin/photos/create`)}
			>
				Создать
			</button>
		</div>
	{/snippet}
	{#snippet sub()}
		<div class="d-flex align-items-center small">
			<div class="">
				Всего <span class="badge">{albums.length} альбомов</span>
			</div>
		</div>
	{/snippet}

	<div class="row row-cols-1 md:row-cols-{SETTINGS.ADMIN.albums.columns.now} g-4">
		{#each filteredAlbums as [uid, album]}
			<div class="col">
				<Album {uid} {album}>
					<div class="flex-grow-1">
						<div class="d-flex align-items-center justify-content-between flex-wrap gap-1 m-2">
							<div class="d-flex align-items-center gap-1">
								<a
									href="#"
									title="Скопировать путь к альбому: /fullscreen/photos/{uid}"
									class="btn btn-xs rounded-3"
									onclick={(e) => {
										e.stopPropagation();
										navigator.clipboard.writeText(`/fullscreen/photos/${uid}`);
									}}
								>
									<b>id:</b>
									{uid}
								</a>
								<button
									aria-label="Скачать фотоальбом"
									title="Скачать фотоальбом"
									class="btn-icon btn-xs rounded-3"
									onclick={(e) => {
										e.stopPropagation();
										get(ref(db, `/photos/${uid}`)).then((s) => {
											if (s.exists()) {
												(s.val() as IAlbum).photos.forEach((ph, i) => {
													downloadImage(ph.url, i + 1);
												});
											}
										});
									}}
								>
									<i class="fa-solid fa-cloud-arrow-down"></i>
								</button>
								<button
									aria-label="Редактировать фотоальбом"
									title="Редактировать фотоальбом"
									class="btn-icon btn-xs rounded-3"
									onclick={(e) => {
										e.stopPropagation();
										goto(`/admin/photos/edit/${uid}`);
									}}
								>
									<i class="fa-solid fa-pencil"></i>
								</button>
							</div>

							<div class="d-flex justify-content-end align-items-start gap-1">
								<button
									aria-label="Удалить фотоальбом"
									title="Удалить фотоальбом"
									class="btn-icon btn-xs rounded-3"
									onclick={async (e) => {
										e.stopPropagation();
										remove(ref(db, `/photos/${uid}`));
									}}
								>
									<i class="fa-solid fa-trash fg-danger"></i>
								</button>
							</div>
						</div>
					</div>
				</Album>
			</div>
		{/each}
	</div>

	{#if SETTINGS.ADMIN.albums.pages < albums.length / SETTINGS.ADMIN.albums.columns.now}
		<div class="d-flex align-items-center justify-content-center mt-6">
			<button class="btn btn-sm rounded-3" onclick={() => (SETTINGS.ADMIN.albums.pages += 2)}>
				Загрузить ещё...
			</button>
		</div>
	{/if}
</MaketAdmin>
