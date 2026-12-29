<script lang="ts">
	import Container from '#lib/components/Container.svelte';
	import { goto } from '$app/navigation';
	import PostHorizontal from '#lib/components/posts/PostHorizontal.svelte';
	import Post from '#lib/components/posts/Post.svelte';
	import { page } from '$app/state';
	import { SETTINGS } from '#lib/settings/settings.svelte.js';
	import Large from '#lib/components/Breakpoint/Large.svelte';
	import Small from '#lib/components/Breakpoint/Small.svelte';
	import Maket from '#lib/components/Maket/Maket.svelte';
	import BreadCrumb from '#lib/components/BreadCrumb.svelte';

	let { data } = $props();
	let tag = $derived(page.params.tag ?? 'главное');
	let tags = $derived(data.tags);
	let currentTag = $derived(tags.find((t) => t.name === tag));
	let currentBanner = $derived(
		data.banners.at(tags.findIndex((t) => t.name === currentTag?.name)) || data.banners.at(0)
	);
	let posts = $derived(data.posts.filter((v) => v[1].published));
	let postsByTag = $derived(
		posts
			.filter(([k, v]) => v.tags?.some((t) => t.name == page.params.tag))
			.sort(([k1, v1], [k2, v2]) => new Date(v2.created).getTime() - new Date(v1.created).getTime())
	);
	let pinnedPosts = $derived(postsByTag.filter(([k, v]) => v.pinned));
	let notPinnedPosts = $derived(postsByTag.filter(([k, v]) => !v.pinned));

	let notPinnedPostsForShow = $derived(notPinnedPosts.slice(0, SETTINGS.posts.showedPosts[tag]));
	let title = $derived(
		data.tags.find((t) => t.name.toLocaleLowerCase() == page.params.tag)?.description
	);
	let keywords = $derived(`бабынино, храм, храм бабынино, ${title}`);
</script>

<Maket {data}>
	{#snippet breadCrumb()}
		<BreadCrumb
			routes={[
				{ title: 'Публикации', url: '/' },
				{ title: tag, url: `posts/${tag}` }
			]}
		/>
	{/snippet}
	{#snippet sub()}
		<div class="d-flex gap-2">
			<div class="d-flex flex-column great-vibes-regular {currentTag?.content ? 'w-50' : ''}">
				<b class="px-2 text-nowrap">{currentTag?.description}</b>
				<small class="ps-2">{@html currentTag?.content}</small>
			</div>
			<div class="flex-grow-1 d-flex flex-wrap justify-content-end lg:justify-content-end gap-0">
				{#each tags as item, i}
					<a
						class="badge text-nowrap rounded-3 {'admin/posts/' + item.name === page.params.tag
							? 'bg-3'
							: 'bg-transparent'} "
						href={`/posts/${item.name}`}
					>
						#{item.name}
					</a>
				{/each}
			</div>
		</div>
	{/snippet}

	{#snippet banner()}
		<img class="w-100" src={currentBanner} alt="" />
	{/snippet}
	<Container>
		<!-- <PageTitle title={currentTag?.description} /> -->
		<div class="mb-5">
			<!--Для закреплённых-->
			<div>
				{#each pinnedPosts.filter((p) => p[1].isHorisontal) as [uid, post], i}
					<PostHorizontal {uid} {post} />
				{/each}
			</div>
			<!--Для закреплённых-->
			<div
				class="row row-cols-1 md:row-cols-2 lg:row-cols-{SETTINGS.posts.columns -
					0} gx-4 gy-5 flex-row-reverse justify-content-center"
			>
				{#each pinnedPosts.filter((p) => !p[1].isHorisontal) as [uid, post], i}
					<Post {uid} {post} />
				{/each}
			</div>
		</div>

		<!--Для не закреплённых-->
		<div
			class="row row-cols-1 md:row-cols-2 lg:row-cols-{SETTINGS.posts
				.columns} gx-4 gy-5 justify-content-center"
		>
			{#each notPinnedPostsForShow as [uid, post], i}
				<Post {uid} {post} />
			{/each}
		</div>

		{#if notPinnedPosts.length > notPinnedPostsForShow.length}
			<div class="d-flex justify-content-center w-100 mt-4">
				<Large>
					<button
						class="btn rounded-3 border-0 px-5 mt-6"
						onclick={() => {
							SETTINGS.posts.showedPosts[tag] =
								SETTINGS.posts.showedPosts[tag] + SETTINGS.posts.step;
						}}
					>
						Загрузить ещё...
					</button>
				</Large>
				<Small>
					<button
						class="btn bg-secondary bg-opacity-10 text-bg-light border-0 w-100"
						onclick={() => {
							SETTINGS.posts.showedPosts[tag] =
								SETTINGS.posts.showedPosts[tag] + SETTINGS.posts.step;
						}}
					>
						Загрузить ещё...
					</button>
				</Small>
			</div>
		{/if}
	</Container>
</Maket>

<style>
	.scroll::-webkit-scrollbar {
		height: 0;
	}
</style>
