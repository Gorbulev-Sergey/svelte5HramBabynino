<script lang="ts">
	import BreadCrumb from '#lib/components/BreadCrumb.svelte';
	import MaketAdmin from '#lib/components/Maket/MaketAdmin.svelte';
	import Pin from '#lib/components/Pin.svelte';
	import PinButton from '#lib/components/PinButton.svelte';
	import Post from '#lib/components/posts/Post.svelte';
	import TagManager from '#lib/components/tags/TagManager.svelte';
	import { type IPost } from '#lib/models/Post.js';
	import { Tag, type ITag } from '#lib/models/Tag.js';
	import { db } from '#lib/settings/firebase.js';
	import { EFixedUnfixed, SETTINGS } from '#lib/settings/settings.svelte.js';
	import { page } from '$app/state';
	import { onValue, ref, remove, update } from 'firebase/database';
	import { onMount } from 'svelte';

	let { data } = $props();
	let posts: [string, IPost][] = $state([]);
	let tags: ITag[] = $state([]);
	let tag = $derived(page.params.tag ?? 'главное');
	let currentTag = $derived(tags.find((t) => t.name === tag));
	let filteredPosts = $derived.by(() => {
		let p: [string, IPost][] = [];
		switch (SETTINGS.ADMIN.posts.filters.tag.name) {
			case 'все вместе':
				p = posts.filter(([k, v]) => v.published == SETTINGS.ADMIN.posts.filters.published);
				break;
			case 'без тега':
				p = posts.filter(
					([k, v]) =>
						v.published == SETTINGS.ADMIN.posts.filters.published &&
						(v.tags == null || v.tags.length == 0)
				);
				break;
			default:
				p = posts.filter(
					([k, v]) =>
						v.published == SETTINGS.ADMIN.posts.filters.published &&
						v.tags?.find((t) => t.name == SETTINGS.ADMIN.posts.filters.tag.name)
				);
				break;
		}
		switch (SETTINGS.ADMIN.posts.filters.isNewFirst) {
			case true:
				p = p.sort(
					([k1, v1], [k2, v2]) => new Date(v2.created).getTime() - new Date(v1.created).getTime()
				);
				break;
			case false:
				p = p.sort(
					([k1, v1], [k2, v2]) => new Date(v1.created).getTime() - new Date(v2.created).getTime()
				);
				break;
		}
		switch (SETTINGS.ADMIN.posts.filters.fixedUnfixed) {
			case EFixedUnfixed['закреплённые']:
				p = p.filter((v) => v[1].pinned);
				break;
			case EFixedUnfixed['незакреплённые']:
				p = p.filter((v) => !v[1].pinned);
				break;
			case EFixedUnfixed['закреплённые и незакреплённые']:
				break;
		}
		return p;
	});

	onMount(async () => {
		onValue(ref(db, 'tags'), (s) => {
			if (s.exists()) {
				tags = Object.values(s.val());
				tags.push(Tag('все вместе', 'Все вместе'));
				tags.push(Tag('без тега', 'Без тега'));
				tags.forEach(
					(t) => (SETTINGS.ADMIN.posts.showedPosts[t.name] = SETTINGS.ADMIN.posts.columns.now)
				);
			}
		});
		onValue(ref(db, 'posts'), (s) => {
			if (s.exists()) {
				posts = Object.entries(s.val());
			}
		});
	});
</script>

{#snippet header()}
	<PageTitle title="Публикации">
		<div class="flex-grow-1 d-flex align-items-center flex-wrap gap-1">
			<FilterTags
				title="тег:"
				{tags}
				onSelect={(v) => (SETTINGS.ADMIN.posts.filters.tag = v)}
				selected={SETTINGS.ADMIN.posts.filters.tag}
				_class="me-1"
			/>
			<PinButton
				bind:pressed={SETTINGS.ADMIN.posts.filters.isNewFirst}
				_class="btn-sm"
				titleNoPressed="сначала старые"
				titlePressed="сначала новые"
			/>
			<PinButton
				bind:pressed={SETTINGS.ADMIN.posts.filters.published}
				_class="btn-sm"
				titleNoPressed="не опубликованные"
				titlePressed="опубликованные"
			/>
			<div class="d-flex align-items-center gap-1">
				<button
					class="btn btn-sm btn-dark text-light"
					onclick={() => {
						switch (SETTINGS.ADMIN.posts.filters.fixedUnfixed) {
							case EFixedUnfixed['закреплённые']:
								SETTINGS.ADMIN.posts.filters.fixedUnfixed = EFixedUnfixed['незакреплённые'];
								break;
							case EFixedUnfixed['незакреплённые']:
								SETTINGS.ADMIN.posts.filters.fixedUnfixed =
									EFixedUnfixed['закреплённые и незакреплённые'];
								break;
							case EFixedUnfixed['закреплённые и незакреплённые']:
								SETTINGS.ADMIN.posts.filters.fixedUnfixed = EFixedUnfixed['закреплённые'];
								break;
						}
					}}
				>
					<span>{EFixedUnfixed[SETTINGS.ADMIN.posts.filters.fixedUnfixed]}</span>
				</button>
				<button
					class="btn btn-sm btn-dark text-light"
					onclick={() => {
						SETTINGS.ADMIN.posts.columns.now == SETTINGS.ADMIN.posts.columns.max
							? (SETTINGS.ADMIN.posts.columns.now = 1)
							: SETTINGS.ADMIN.posts.columns.now++;
						localStorage.setItem(
							'SETTINGS.ADMIN.posts.columns.now',
							SETTINGS.ADMIN.posts.columns.now.toString()
						);
						tags.forEach(
							(t) => (SETTINGS.ADMIN.posts.showedPosts[t.name] = SETTINGS.ADMIN.posts.columns.now)
						);
					}}
				>
					<span>колонки</span>
					<span class="badge bg-light text-dark ms-1">{SETTINGS.ADMIN.posts.columns.now}</span>
				</button>
			</div>
			<div class="flex-grow-1 text-center text-dark">
				Всего публикаций с тегом
				<span class="badge bg-dark bg-opacity-10 text-dark p-1 border-0">
					{SETTINGS.ADMIN.posts.filters.tag.name}
				</span>
				- {filteredPosts.length}
			</div>
		</div>
		<a class="btn btn-dark" href={'/admin/posts/create'}>Создать</a>
	</PageTitle>
{/snippet}

<!-- {#snippet subtitle(p: IPost, uid: string)}
	<TagManager
		isTagsListShow={false}
		title="Теги:"
		tags={tags.filter((t: ITag) => !p.tags?.find((i) => i.name == t.name))}
		bind:selectedTags={p.tags}
		onSelect={() => {
			update(ref(db, `/posts/${uid}`), post);
		}}
		_class={p.inverted ? 'text-dark' : ''}
	/>
{/snippet} -->

{#snippet postSnippet(uid: string, post: IPost)}
	<Post {uid} {post} _class="" isTagsShow={false}>
		<div class="d-flex align-items-center w-100">
			<div class="flex-grow-1 d-flex align-items-center flex-wrap gap-1">
				<!-- <TagManager
					isTagsListShow={false}
					title="Теги:"
					tags={tags.filter((t: ITag) => !post.tags?.find((i) => i.name == t.name))}
					bind:selectedTags={post.tags}
					onSelect={() => {
						update(ref(db, `/posts/${uid}`), post);
					}}
					_class={post.inverted ? 'text-dark' : ''}
				/> -->
				<Pin
					iconClass="fa-regular fa-eye"
					title="опубликовать"
					_class="btn-icon btn-xs rounded-3"
					bind:checked={post.published}
					onChange={() => {
						update(ref(db, `/posts/${uid}`), post);
					}}
				/>
				<Pin
					iconClass="fa-solid fa-thumbtack"
					title="закрепить"
					_class="btn-icon btn-xs rounded-3"
					bind:checked={post.pinned}
					onChange={() => {
						update(ref(db, `/posts/${uid}`), post);
					}}
				/>
				<Pin
					iconClass="fa-solid fa-brush"
					_class="btn-icon btn-xs rounded-3"
					title="инвертировать"
					bind:checked={post.inverted}
					onChange={() => {
						update(ref(db, `/posts/${uid}`), post);
					}}
				/>
			</div>

			<div class="d-flex align-items-center gap-1">
				<a title="" class="btn-icon btn-xs rounded-3" href={`/admin/posts/edit/${uid}`}>
					<i class="fa-solid fa-pencil"></i>
				</a>
				<button title="" class="btn-icon btn-xs rounded-3" data-bs-toggle="menu">
					<i class="fa-solid fa-trash fg-danger"></i>
				</button>
				<div class="menu border-0 rounded-3 p-3">
					<p>Вы действительно хотите удалить эту публикацию?</p>
					<div class="d-flex align-items-center justify-content-between">
						<button
							class="btn btn-sm fg-danger rounded-3"
							data-bs-toggle="dropdown"
							onclick={() => {
								remove(ref(db, `/posts/${uid}`));
							}}
						>
							Удалить
						</button>
						<button class="btn btn-sm rounded-3" data-bs-toggle="dropdown">Отмена</button>
					</div>
				</div>
			</div>
		</div>
	</Post>
{/snippet}

<MaketAdmin {data}>
	{#snippet breadCrumb()}
		<BreadCrumb
			routes={[
				{ title: 'Публикации', url: '/admin/posts' },
				{ title: tag, url: `admin/posts/${tag}` }
			]}
			hasStartArrow={false}
		/>
	{/snippet}

	{#snippet medium()}
		<div class="d-flex">
			<div class="flex-grow-1 d-flex align-items-center justify-content-center gap-1">
				<PinButton
					titleNoPressed="сначала новые"
					titlePressed="сначала старые"
					onPressed={() => {
						SETTINGS.ADMIN.posts.filters.isNewFirst = !SETTINGS.ADMIN.posts.filters.isNewFirst;
					}}
				/>
				<PinButton
					titleNoPressed="опубликованные"
					titlePressed="неопубликованные"
					onPressed={() => {
						SETTINGS.ADMIN.posts.filters.published = !SETTINGS.ADMIN.posts.filters.published;
					}}
				/>
				<div class="d-flex align-items-center gap-1">
					<button
						class="btn btn-xs rounded-3"
						onclick={() => {
							switch (SETTINGS.ADMIN.posts.filters.fixedUnfixed) {
								case EFixedUnfixed['закреплённые']:
									SETTINGS.ADMIN.posts.filters.fixedUnfixed = EFixedUnfixed['незакреплённые'];
									break;
								case EFixedUnfixed['незакреплённые']:
									SETTINGS.ADMIN.posts.filters.fixedUnfixed =
										EFixedUnfixed['закреплённые и незакреплённые'];
									break;
								case EFixedUnfixed['закреплённые и незакреплённые']:
									SETTINGS.ADMIN.posts.filters.fixedUnfixed = EFixedUnfixed['закреплённые'];
									break;
							}
						}}
					>
						<span>{EFixedUnfixed[SETTINGS.ADMIN.posts.filters.fixedUnfixed]}</span>
					</button>
					<button
						class="btn btn-xs rounded-3"
						onclick={() => {
							SETTINGS.ADMIN.posts.columns.now >= SETTINGS.ADMIN.posts.columns.max
								? (SETTINGS.ADMIN.posts.columns.now = 1)
								: SETTINGS.ADMIN.posts.columns.now++;
							localStorage.setItem(
								'SETTINGS.ADMIN.posts.columns.now',
								SETTINGS.ADMIN.posts.columns.now.toString()
							);
							tags.forEach(
								(t) => (SETTINGS.ADMIN.posts.showedPosts[t.name] = SETTINGS.ADMIN.posts.columns.now)
							);
						}}
					>
						<div class="d-flex align-items-center gap-1">
							<div>колонок</div>
							<b>{SETTINGS.ADMIN.posts.columns.now}</b>
						</div>
					</button>
				</div>
			</div>
			<a class="btn btn-sm btn-solid theme-inverse rounded-3" href="/admin/posts/create">
				<i class="bi bi-plus-circle"></i>Создать
			</a>
		</div>
		<div class="d-flex align-items-center justify-content-end gap-1"></div>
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
						class="badge text-nowrap rounded-3 {item.name == page.params.tag
							? 'bg-3'
							: 'bg-transparent'}"
						href={`/admin/posts/${item.name}`}
						onclick={() => {
							SETTINGS.ADMIN.posts.filters.tag.name = item.name;
						}}
					>
						#{item.name}
					</a>
				{/each}
			</div>
		</div>
	{/snippet}

	<div class="row row-cols-1 md:row-cols-{SETTINGS.ADMIN.posts.columns.now} g-4 mb-4">
		<!-- pinned -->
		{#each [...filteredPosts].filter(([uid, item]) => item.pinned) as [uid, post]}
			{@render postSnippet?.(uid, post)}
		{/each}
	</div>

	<div class="row row-cols-1 md:row-cols-{SETTINGS.ADMIN.posts.columns.now} g-4">
		<!-- not pinned -->
		{#each [...filteredPosts]
			.filter(([uid, post]) => !post.pinned)
			.slice(0, SETTINGS.ADMIN.posts.showedPosts[SETTINGS.ADMIN.posts.filters.tag.name]) as [uid, post]}
			{@render postSnippet?.(uid, post)}
		{/each}
	</div>

	{#if SETTINGS.ADMIN.posts.showedPosts[SETTINGS.ADMIN.posts.filters.tag.name] < filteredPosts.length}
		<div class="d-flex align-items-center justify-content-center mt-6">
			<button
				class="btn btn-sm rounded-3"
				onclick={() =>
					(SETTINGS.ADMIN.posts.showedPosts[SETTINGS.ADMIN.posts.filters.tag.name] +=
						SETTINGS.ADMIN.posts.columns.now)}
			>
				Загрузить ещё...
			</button>
		</div>
	{/if}
</MaketAdmin>
