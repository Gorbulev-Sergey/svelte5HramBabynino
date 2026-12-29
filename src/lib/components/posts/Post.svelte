<script lang="ts">
	import { goto } from '$app/navigation';
	import { Post, type IPost } from '#lib/models/Post';
	import type { Snippet } from 'svelte';
	import { slide } from 'svelte/transition';
	import { page } from '$app/state';

	interface Props {
		uid?: string;
		post?: IPost;
		_class?: string;
		style?: string;
		children?: Snippet;
		isTagsShow?: boolean;
		subtitle?: Snippet;
	}
	let {
		uid = '',
		post = Post(),
		style = '',
		_class = '',
		children,
		isTagsShow = true,
		subtitle
	}: Props = $props();

	let postColors = $derived(
		post.inverted
			? // ? 'theme-inverse theme-contrast p-2'
				'theme-inverse theme-contrast p-2'
			: post.background
				? `bg-${post.background} bg-opacity-30 p-2`
				: 'bg-body bg-opacity-50'
	);

	let isTagMenuShow = $state(false);
</script>

<div transition:slide class="col" id={uid ? uid : ''}>
	<div
		class="d-flex flex-column gap-2 rounded-3 {postColors} {post.isHeightAuto == true ||
		post.isHeightAuto == null
			? 'h-100'
			: ''} {_class}"
		{style}
	>
		<div class="flex-grow-1 d-flex flex-column gap-1">
			<div class="d-flex flex-column justify-content-between gap-2 ps-1">
				<div class="d-flex align-items-center justify-content-between">
					<div class="d-flex flex-grow-1 align-items-center gap-2">
						{#if post.pinned}
							<small class="overflow-hidden">
								<i class="fa-solid fa-thumbtack" style="transform: rotate(45deg);"></i>
							</small>
						{/if}
						<div class="small fg-danger text-nowrap">
							{new Date(post.created).toLocaleDateString('ru-ru', {
								day: 'numeric',
								month: 'long',
								year: 'numeric'
							})}
						</div>
						<div>{@render subtitle?.()}</div>
					</div>

					<button
						class="btn btn-xs border-0 p-1 rounded-3"
						data-bs-toggle="menu"
						data-bs-placement="bottom-end"
					>
						#{post.tags.length}
					</button>
					<div class="menu border-0 shadow-sm rounded-3">
						{#each post.tags as tag, i}
							<a class="menu-item rounded-3" href="/posts/{tag.name}">
								#{tag.name}
							</a>
						{/each}
					</div>
				</div>
			</div>

			{#if children}
				<div class="">
					{@render children?.()}
				</div>
			{/if}

			{#if post.cover && post.cover.video}
				<div class="">
					{#if post.cover.video.includes('https://youtu.be')}
						<!-- svelte-ignore a11y_missing_attribute -->
						<iframe
							frameborder="0"
							allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope"
							allowfullscreen
							class="rounded-3 w-100 ratio-21x9"
							src={post.cover.video.replace('https://youtu.be', 'https://youtube.com/embed')}
						></iframe>
					{:else if post.cover.video.includes('https://vkvideo.ru/video')}
						<iframe
							title=""
							frameborder="0"
							allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
							class="rounded-3 w-100 ratio-21x9"
							src={post.cover.video
								.replace(
									'https://vkvideo.ru/video',
									`https://vkvideo.ru/video_ext.php?oid=-${post.cover.video?.split('-')[1]?.split('_')[0]}&id=${post.cover.video?.split('-')[1]?.split('_')[1]}`
								)
								.replace('-' + post.cover.video?.split('-')[1], '')}
						></iframe>
					{:else if post.cover.video.includes('https://vk.com/video_ext.php')}
						<iframe
							title=""
							frameborder="0"
							allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
							class="rounded-3 w-100 ratio-21x9"
							src={post.cover.video}
						></iframe>
					{:else if post.cover.video.includes('https://rutube.ru/video')}
						<!-- svelte-ignore a11y_missing_attribute -->
						<iframe
							frameBorder="0"
							allow="clipboard-write; autoplay"
							allowFullScreen
							class="rounded-3 w-100 ratio-21x9"
							src={post.cover.video.replace(
								'https://rutube.ru/video/',
								'https://rutube.ru/play/embed/'
							)}
						></iframe>
					{/if}
				</div>
			{:else if post.cover && post.cover?.image}
				{#if !post.isImageHeightFull}
					<div
						class="img-fluid rounded-3"
						style="background-image: url({post.cover?.image});
					 background-repeat: no-repeat; background-position: center; background-size: cover; min-height:12em ;					 "
					></div>
				{:else}
					<img class="img-fluid rounded-3" src={post.cover?.image} alt="" />
				{/if}
			{/if}

			<div class="d-flex flex-column gap-0 px-1">
				<div class="d-flex align-self-center justify-content-between w-100">
					<b class="text-uppercase">{@html post.title}</b>
				</div>

				{#if post.description}
					<div class="{!post.cover || post.content == '' ? 'mb-3' : ''} text-opacity-50">
						{@html post.description}
					</div>
				{/if}

				{#if post.content}
					<div class="d-flex align-items-center my-1">
						<button
							class="btn btn-sm rounded-3"
							onclick={() => {
								if (uid) goto(`/posts/details/${uid}?returnUrl=${page.url.pathname}`);
							}}
						>
							Подробнее...
						</button>
					</div>
				{/if}
			</div>
		</div>
	</div>
</div>

<style>
	.my-dropdown {
		position: relative;
		display: inline-flex;
		top: -50%;
	}

	.my-dropdown-main-btn {
		position: absolute;
	}

	/* Скрытое меню */
	.my-dropdown-content {
		display: none; /* скрыто по умолчанию */
		position: absolute;
		right: 0;
		z-index: 10;
	}

	/* Показать меню при наведении на контейнер */
	.my-dropdown:hover .my-dropdown-content {
		display: flex;
		flex-direction: column;
	}
</style>
