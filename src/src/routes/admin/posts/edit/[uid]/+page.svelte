<script lang="ts">
	import { goto } from '$app/navigation';
	import Pin from '#lib/components/Pin.svelte';
	import TagManager from '#lib/components/tags/TagManager.svelte';
	import { Tag, type ITag } from '#lib/models/Tag';
	import { auth, db } from '#lib/settings/firebase.js';
	import { onValue, push, ref, update } from 'firebase/database';
	import Editor from '#lib/components/posts/Editor.svelte';
	import PageTitle from '#lib/components/admin/PageTitle.svelte';
	import SubTitle from '#lib/components/admin/SubTitle.svelte';
	import { onMount } from 'svelte';
	import Selector from '#lib/components/Selector.svelte';
	import { Colors } from '#lib/models/Colors.js';
	import SelectorColors from '#lib/components/SelectorColors.svelte';
	import { SETTINGS } from '#lib/settings/settings.svelte.js';
	import MaketAdmin from '#lib/components/Maket/MaketAdmin.svelte';
	import BreadCrumb from '#lib/components/BreadCrumb.svelte';
	import { page } from '$app/state';

	let { data } = $props();
	let tags: ITag[] = $state([]);
	let post = $state(data.post);
	let background = $derived(
		post.inverted
			? 'bg-dark text-light'
			: post.background
				? `bg-${post.background} bg-opacity-25 text-dark`
				: 'bg-white text-dark'
	);

	onMount(async () => {
		onValue(ref(db, '/tags'), (s) => {
			if (s.exists()) {
				tags = Object.values(s.val());
			}
		});
	});
</script>

<MaketAdmin {data}>
	{#snippet breadCrumb()}
		<BreadCrumb
			routes={[{ title: 'Новая публикация', url: '/admin/posts' }]}
			hasStartArrow={false}
		/>
	{/snippet}
	{#snippet medium()}
		<div class="d-flex align-items-center gap-1">
			<div class="flex-grow-1 d-flex align-items-center"></div>
			<div>
				<button class="btn btn-sm rounded-3" onclick={() => goto(`/admin/posts`)}>Отмена</button>
				<button
					class="btn btn-sm btn-solid theme-inverse rounded-3"
					onclick={async () => {
						if (post.title != '') {
							update(ref(db, `/posts/${page.params.uid}`), post);
							goto('/admin/posts');
						}
					}}
				>
					Сохранить
				</button>
			</div>
		</div>
	{/snippet}
	{#snippet sub()}
		<div class="d-flex flex-wrap justify-content-between align-items-center">
			<div class="nav gap-2">
				<button
					class="btn btn-sm rounded-3 border-0 active"
					data-bs-toggle="tab"
					data-bs-target="#cover"
				>
					Обложка
				</button>
				<button
					class="btn btn-sm rounded-3 border-0"
					data-bs-toggle="tab"
					data-bs-target="#content"
				>
					Содержимое
				</button>
			</div>
			<div class="d-flex align-items-center flex-wrap gap-1">
				<SelectorColors
					title="background"
					list={Object.keys(Colors)}
					bind:selectedItem={post.background}
				/>
				<Pin iconClass="fa-regular fa-eye" text="опубликовать" bind:checked={post.published} />
				<Pin
					iconClass="fa-solid fa-thumbtack"
					text="закрепить наверху"
					bind:checked={post.pinned}
				/>
				<Pin
					iconClass="fa-solid fa-arrows-up-down"
					text="ширина публикации 100%"
					bind:checked={post.isHeightAuto}
				/>
				<Pin
					iconClass="fa-solid fa-brush"
					text="инвертировать цвета"
					bind:checked={post.inverted}
				/>
				{#if post.pinned}
					<Pin
						iconClass="fa-solid fa-ruler-horizontal"
						text="горизонтально"
						bind:checked={post.isHorisontal}
					/>
				{/if}
				{#if post.cover.image}
					<Pin
						iconClass="fa-solid fa-arrows-up-down"
						text="не обрезать ширину фотографии"
						bind:checked={post.isImageHeightFull}
					/>
				{/if}
			</div>
		</div>
	{/snippet}
	<div
		class="rounded-3 p-3 {background}"
		data-bs-theme={!post.inverted ? '' : 'theme-inverse theme-contrast'}
	>
		<div class="tab-content">
			<div class="tab-pane active show" id="cover">
				<div class="row g-2">
					<div class="md:col-8">
						<div class="d-flex flex-column gap-2">
							<input
								class="form-control border-secondary rounded-3"
								placeholder="заголовок"
								bind:value={post.title}
							/>
							<textarea
								class="form-control border-secondary rounded-3"
								placeholder="краткое описание"
								style="min-height: 10em;"
								bind:value={post.description}></textarea>
							<div class="d-flex">
								<span class="px-3 py-2 text-nowrap bg-2 rounded-0 rounded-start-3">
									Дата публикации
								</span>
								<input
									type="date"
									class="form-control border-secondary rounded-0 rounded-end-3"
									bind:value={post.created}
								/>
							</div>
							<TagManager {tags} bind:selectedTags={post.tags} />
						</div>
					</div>
					<div class="md:col-4">
						<div class="d-flex flex-column gap-2">
							<div class="form-group rounded-3">
								<input
									class="form-control border-secondary rounded-3"
									placeholder="обложка (url фото)"
									bind:value={post.cover.image}
								/>

								{#if post.cover.image}
									<img class="card-img rounded-3" src={post.cover.image} alt="" />
								{/if}
							</div>
							<div class="form-group mb-3">
								<input
									class="form-control border-secondary rounded-3"
									placeholder="обложка (url видео)"
									bind:value={post.cover.video}
								/>
								{#if post.cover.video}
									<div class="ratio ratio-16x9 rounded-3 overflow-hidden mt-3">
										<!-- svelte-ignore a11y-missing-attribute -->
										{#if post.cover.video.includes('https://youtu.be')}
											<iframe
												title=""
												frameborder="0"
												allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
												allowfullscreen
												class="embed-responsive-item"
												src={post.cover.video.replace(
													'https://youtu.be',
													'https://youtube.com/embed'
												)}
											></iframe>
										{:else if post.cover.video.includes('https://vkvideo.ru/video')}
											<iframe
												title=""
												class="embed-responsive-item"
												src={post.cover.video
													.replace(
														'https://vkvideo.ru/video',
														`https://vkvideo.ru/video_ext.php?oid=-${post.cover.video?.split('-')[1]?.split('_')[0]}&id=${post.cover.video?.split('-')[1]?.split('_')[1]}&hash=d46c7611ec96988b`
													)
													.replace('-' + post.cover.video?.split('-')[1], '')}
											></iframe>
										{:else if post.cover.video.includes('https://rutube.ru/video')}
											<iframe
												title=""
												frameBorder="0"
												allow="clipboard-write; autoplay"
												allowFullScreen
												class="embed-responsive-item"
												src={post.cover.video.replace(
													'https://rutube.ru/video/',
													'https://rutube.ru/play/embed/'
												)}
											></iframe>
										{/if}
									</div>
								{/if}
							</div>
						</div>
					</div>
				</div>
			</div>
			<div class="tab-pane" id="content">
				<Editor bind:post />
			</div>
		</div>
	</div>
</MaketAdmin>
