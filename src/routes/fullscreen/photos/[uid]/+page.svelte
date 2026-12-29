<script lang="ts">
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	import Swiper from 'swiper';
	import { Navigation, Pagination } from 'swiper/modules';
	import 'swiper/css';
	import 'swiper/css/navigation';
	import 'swiper/css/pagination';
	import { browser } from '$app/env';

	let { data } = $props();
	let album = $derived(data.album);
	let sw: Swiper | undefined = $state();

	let downloadImage = async (imageSrc: string, i: number) => {
		fetch(imageSrc)
			.then((r) => r.blob())
			.then((r) => {
				let link = document.createElement('a');
				link.href = URL.createObjectURL(r);
				link.download = `${album.title.replace('"', '')}_${i + 1}`;
				document.body.appendChild(link);
				link.click();
				document.body.removeChild(link);
			});
	};
	let goBack = () => {
		if (document.fullscreenElement) document.exitFullscreen();
		goto(`/photos#${data.uid}`);
	};

	$effect.pre(() => {
		document.documentElement.requestFullscreen();
		document.onfullscreenchange = (e) => {
			if (!document.fullscreenElement) {
				goto(`/photos#${data.uid}`, { replaceState: false });
				document.onfullscreenchange = (r) => {};
			}
		};
	});

	onMount(() => {
		sw = new Swiper('.swiper', {
			modules: [Navigation, Pagination],
			slidesPerView: 'auto',
			pagination: {
				el: '.swiper-pagination',
				clickable: true
			},
			navigation: {
				nextEl: '.swiper-button-next',
				prevEl: '.swiper-button-prev'
			},
			effect: 'flip',
			mousewheel: true
		});
	});
</script>

{#if browser}
	<div class="position-relative" style="height:100svh;" data-bs-theme="dark">
		{#if album.title}
			<div
				class="position-absolute w-100 d-flex justify-content-between align-items-center p-3"
				style="z-index:1000; left:0; top:0"
			>
				<div class="d-flex gap-1 align-items-center">
					<button
						aria-label="Скачать фотографию"
						class="btn btn-sm rounded-3"
						title="Скачать фотографию"
						onclick={() => downloadImage(album.photos[sw.activeIndex].url, sw.activeIndex)}
					>
						<i class="bi bi-cloud-download"></i>
					</button>
					<button
						aria-label="Скопировать url"
						class="btn btn-sm rounded-3"
						title="Скопировать url"
						onclick={() => {
							navigator.clipboard.writeText(album.photos[sw.activeIndex].url);
						}}
					>
						<i class="bi bi-copy"></i>
					</button>
				</div>
				<button
					aria-label="Закрыть"
					class="btn btn-sm rounded-3"
					title="Закрыть"
					onclick={() => goBack()}
				>
					<i class="bi bi-x-lg"></i>
				</button>
			</div>

			<div class="swiper">
				<div class="swiper-wrapper">
					{#each album.photos as photo, i}
						<div class="swiper-slide">
							<div
								class="h-100"
								style="background-image: url({photo.url}); background-color:var(--bs-bg-1);
							background-repeat: no-repeat; background-position: center; background-size: contain; min-height:100svh;"
							></div>
							{#if photo.title}
								<div class="carousel-caption d-none md:d-block mb-2">
									{photo.title}
								</div>
							{/if}
						</div>
					{/each}
				</div>
				<div class="swiper-pagination"></div>
				<div class="swiper-button-prev my-nav mx-4"></div>
				<div class="swiper-button-next my-nav mx-4"></div>
			</div>
		{/if}
	</div>
{/if}

<style>
	:global(.swiper) {
		height: 100svh;
		accent-color: white !important;
	}
	:global(.swiper-pagination) {
		scale: 2;
		margin-bottom: 1em;
		padding: 0 3em;
	}
	.my-nav {
		color: rgba(255, 255, 255, 0.5);
	}
	.my-nav:hover {
		color: white;
	}
</style>
