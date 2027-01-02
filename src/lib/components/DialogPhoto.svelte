<script lang="ts">
	import { onMount, untrack, type Snippet } from 'svelte';
	import exifr from 'exifr';
	import type { IPhoto } from '#lib/models/photos/Photo.ts';
	import { toast } from '@gorbulevsv/toaster';

	interface IProps {
		photo?: IPhoto;
		photos?: IPhoto[];
		children?: Snippet<[]>;
		isShow?: boolean;
		onCancel?: () => void;
	}
	let {
		photo,
		photos,
		children,
		isShow = $bindable(false),
		onCancel = () => {}
	}: IProps = $props();

	let id = crypto.randomUUID();
	let dialog = $derived(document.getElementById(id) as HTMLDialogElement);

	let downloadImage = async (imageSrc: string) => {
		let name = imageSrc.split('?')[0];
		fetch(name)
			.then(r => r.blob())
			.then(r => {
				let link = document.createElement('a');
				link.href = URL.createObjectURL(r);
				link.download = name;
				document.body.appendChild(link);
				link.click();
				document.body.removeChild(link);
			});
	};

	$effect(() => {
		if (isShow) {
			dialog.showModal();
			document.body.style.overflow = 'hidden';
		} else {
			dialog.close();
			document.body.style.overflow = 'auto';
		}
	});

	onMount(async () => {
		document.addEventListener('wheel', e => {
			if (photo && photos && photos.length > 0) {
				let index = photos.indexOf(photo);
				if (e.deltaY > 0) {
					index = photos.indexOf(photo) < photos.length - 1 ? photos.indexOf(photo) + 1 : 0;
				} else if (e.deltaY < 0) {
					index = photos.indexOf(photo) > 0 ? photos.indexOf(photo) - 1 : photos.length - 1;
				}
				photo = photos[index];
			}
		});
		document.addEventListener('keydown', e => {
			if (e.key !== 'Escape') return;
			isShow = false;
		});
	});
</script>

<dialog {id} class="my-dialog dialog-fullscreen border-0 p-0 bg-transparent">
	<div
		class="position-absolute w-100 d-flex justify-content-between align-items-center p-3"
		style="z-index:1000; left:0; top:0">
	</div>
	<div
		class="d-flex flex-column position-relative img-fluid h-100"
		style="background-image: url('{photo?.url}'); background-repeat: no-repeat; background-position: center; background-size: contain;">
		{#if children}
			{@render children?.()}
		{/if}

		{#if photo?.url && photo.url.trim() !== ''}
			{let exif = await exifr.parse(photo.url, {})}
			{#if exif}
				<div class="position-absolute d-flex justify-content-center w-100 bottom-0">
					<div
						class="d-flex flex-column gap-0 theme-inverse bg-body bg-opacity-50 rounded-3 mb-3 p-5 flex-wrap"
						style="max-height: 20em;">
						{#if exif.Model}
							<div class="text-light">Камера: <b>{exif.Model}</b></div>
						{/if}
						{#if exif.LensModel}
							<div class="text-light">
								Объектив: <b>{exif.LensModel}</b>
							</div>
						{/if}
						{#if exif.FocalLength}
							<div class="text-light">
								Фокусное расстояние: <b>{exif.FocalLength} мм</b>
							</div>
						{/if}
						{#if exif.FNumber}
							<div class="text-light">
								Диафрагма: <b>{exif.FNumber}</b>
							</div>
						{/if}
						{#if exif.ISO}
							<div class="text-light">
								ISO: <b>{exif.ISO}</b>
							</div>
						{/if}
						{#if exif.ExposureMode}
							<div class="text-light">
								Экспозиция: <b>{exif.ExposureMode}</b>
							</div>
						{/if}
						{#if exif.WhiteBalance}
							<div class="text-light">
								Баланс белого: <b>{exif.WhiteBalance}</b>
							</div>
						{/if}
						{#if exif.ExifImageHeight}
							<div class="text-light">
								Разрешение: <b>{exif.ExifImageWidth}*{exif.ExifImageHeight} пикселей</b>
							</div>
						{/if}
						{#if exif.Artist}
							<div class="text-light">
								Автор: <b>{exif.Artist}</b>
							</div>
						{/if}
						{#if exif.DateTime}
							<div class="text-light">
								Дата: <b>{exif.DateTime}</b>
							</div>
						{/if}
					</div>
				</div>
			{/if}
		{/if}

		<div class="d-flex align-items-center justify-content-between p-1">
			<div class="d-flex gap-1 align-items-center">
				<button
					aria-label="Скачать фотографию"
					class="btn-icon btn-sm bg-1 bg-opacity-50 rounded-3"
					title="Скачать фотографию"
					onclick={() => {
						if (photo?.url) downloadImage(photo.url);
					}}>
					<i class="bi bi-cloud-download"></i>
				</button>
				<button
					aria-label="Скопировать url"
					class="btn-icon btn-sm bg-1 bg-opacity-50 rounded-3"
					title="Скопировать url"
					onclick={() => {
						navigator.clipboard.writeText(photo?.url || '').then(() => {
							// toast({
							// 	title: 'Сообщение',
							// 	content: 'Ссылка скописрована!',
							// 	bg: 'success',
							// 	_class: 'bg-opacity-30'
							// });
						});
					}}>
					<i class="bi bi-copy"></i>
				</button>
			</div>
			<button
				title="Закрыть"
				class="btn-icon btn-sm bg-1 bg-opacity-50 rounded-3"
				onclick={e => {
					isShow = false;
					onCancel();
				}}>
				<i class="bi bi-x-lg"></i>
			</button>
		</div>
		<div class="flex-grow-1 d-flex align-items-end">
			<div class="d-flex align-items-center justify-content-center w-100">
				<div
					class="d-flex align-items-center bg-1 bg-opacity-40 p-2 gap-2 overflow-x-auto m-2 rounded-3 scroll-container">
					{#each photos as p}
						<!-- svelte-ignore a11y_click_events_have_key_events -->
						<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
						<img
							class="rounded-2"
							src={p.url}
							alt=""
							style="height: 4em; cursor:pointer; {photo?.url === p.url
								? 'filter: brightness(1);'
								: 'filter: brightness(0.35);'}"
							onclick={() => (photo = p)} />
					{/each}
				</div>
			</div>
		</div>
	</div>
</dialog>

<style>
	.my-dialog::backdrop {
		background: #212529f0;
		backdrop-filter: blur(1em);
	}
	:global(body) {
		scrollbar-gutter: none;
	}

	.scroll-container::-webkit-scrollbar {
		width: 8px; /* ширина вертикальной полосы */
		height: 8px; /* высота горизонтальной полосы */
	}

	.scroll-container::-webkit-scrollbar-track {
		background: var(--bs-primary); /* цвет дорожки */
		border-radius: 4px; /* скругление дорожки */
	}

	.scroll-container::-webkit-scrollbar-thumb {
		background: var(--bs-bg-body); /* цвет бегунка */
		border-radius: 4px; /* скругление бегунка */
		border: 2px solid var(--bs-bg-body); /* отступ/рамка, чтобы визуально отделить бегунок */
	}

	.scroll-container::-webkit-scrollbar-thumb:hover {
		background: var(--bs-blue-500); /* цвет при наведении */
	}
</style>
