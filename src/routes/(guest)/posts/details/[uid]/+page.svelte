<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import Container from '#lib/components/Container.svelte';
	import Maket from '#lib/components/Maket/Maket.svelte';
	import BreadCrumb from '#lib/components/BreadCrumb.svelte';

	let { data } = $props();
	let post = $derived(data.post);
</script>

<svelte:head>
	{#if post.title}
		<title>{post.title}</title>
	{/if}
</svelte:head>

{#snippet buttonBack()}
	<button
		class="btn btn-sm rounded-3 text-nowrap"
		onclick={() => goto(`${page.url.searchParams.get('returnUrl')}/#${page.params.uid}`)}
	>
		<i class="bi bi-chevron-left"></i>Вернуться назад
	</button>
{/snippet}

<Maket {data}>
	{#snippet breadCrumb()}
		<BreadCrumb
			routes={[
				{ title: 'Публикации', url: '/' },
				{ title: 'Молитвы', url: '/posts/молитвы' }
			]}
		/>
	{/snippet}
	{#snippet sub()}
		<div class="d-flex align-items-center justify-content-between gap-3">
			{@render buttonBack?.()}
			<b class="great-vibes-regular">{post.title}</b>
		</div>
	{/snippet}
	<Container>
		{#if post.title}
			<div class="rounded-3 mt-3">
				<div
					class="d-flex flex-column justify-content-end rounded-3"
					style="background-image: url({post.cover?.image ? post.cover.image : ''});
					 background-repeat: no-repeat; background-position: center; background-size: cover; {post.cover
						?.image
						? 'min-height: 18em;'
						: ''}"
				>
					<div class="d-flex justify-content-between align-items-end bg-1 bg-opacity-40 px-4 py-3">
						<div class="me-4">
							<h4 class="mb-0 pb-0 text-uppercase">{@html post.title}</h4>
							{#if post.description}
								<div class="mt-1 small">{@html post.description}</div>
							{/if}
						</div>
						<div class="text-end">
							<div class="small fg-danger text-nowrap">
								{new Date(post.created).toLocaleDateString('ru-ru', {
									day: 'numeric',
									month: 'long',
									year: 'numeric'
								})}
							</div>
						</div>
					</div>
				</div>
				<div class="py-4">
					{@html post.content}
				</div>
			</div>
			{@render buttonBack?.()}
		{/if}
	</Container>
</Maket>
