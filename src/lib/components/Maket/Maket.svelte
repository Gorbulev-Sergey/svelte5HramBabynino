<script lang="ts">
	import favicon from '#lib/assets/favicon.png';
	import max from '#lib/assets/max.svg';
	import 'bootstrap/dist/css/bootstrap.min.css';
	import 'bootstrap-icons/font/bootstrap-icons.min.css';
	import { Toaster } from '@gorbulevsv/toaster';
	import { onMount, type Snippet } from 'svelte';
	import { page } from '$app/state';
	import { goto, refreshAll } from '$app/navigation';
	import { getIdToken, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
	import { auth } from '#lib/settings/firebase.js';
	import { logInSession, logOutSession } from '#lib/remote/firebase-admin.remote.ts';
	import { SETTINGS } from '#lib/settings/settings.svelte.ts';

	interface IRoute {
		title: string;
		url: string;
	}

	let routesMain: IRoute[] = [
		{
			url: '/posts',
			title: 'Публикации'
		},
		{
			url: '/schedule',
			title: 'Расписание'
		},
		// {
		// 	url: '/posts/св. писание',
		// 	title: 'Святое Писание'
		// },
		{
			url: '/posts/о нашем храме',
			title: 'О храме'
		},

		// {
		// 	url: '/posts/видео',
		// 	title: 'Видео'
		// },
		{
			url: '/photos',
			title: 'Фотографии'
		},
		{
			url: '/contacts',
			title: 'Контакты'
		}
	];

	function toggleTheme() {
		let theme = document.querySelector('[data-bs-theme]');
		theme?.setAttribute(
			'data-bs-theme',
			theme.getAttribute('data-bs-theme') == 'light' ? 'dark' : 'light'
		);
		cookieStore.set('theme', theme?.getAttribute('data-bs-theme') || 'light');
	}

	interface IProps {
		breadCrumb?: Snippet;
		sub?: Snippet;
		banner?: Snippet;
		children?: Snippet;
		data: any;
	}

	let { breadCrumb, sub, banner, children, data }: IProps = $props();

	let changeTheme = (th: string, isSystem: boolean) => {
		if (!isSystem) {
			SETTINGS.theme.theme = th;
			isSystem = false;
			localStorage.setItem('theme', SETTINGS.theme.theme);
			localStorage.setItem('SETTINGS.theme.isSystem', 'false');
		} else {
			// Определяем и переключаем светлую/тёмную тему
			if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
				SETTINGS.theme.theme = 'dark';
			} else {
				SETTINGS.theme.theme = 'light';
			}
			isSystem = true;
			localStorage.setItem('theme', SETTINGS.theme.theme);
			localStorage.setItem('SETTINGS.theme.isSystem', 'true');
		}
	};

	onMount(async () => {
		if (localStorage.getItem('SETTINGS.theme.isSystem') == 'true') {
			SETTINGS.theme.isSystem = true;
			// Устанавливаем прослушиватель на изменение темы в системе
			window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', event => {
				if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
					SETTINGS.theme.theme = 'dark';
				} else {
					SETTINGS.theme.theme = 'light';
				}
				localStorage.setItem('theme', SETTINGS.theme.theme);
			});
		} else {
			SETTINGS.theme.isSystem = false;
		}
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>Храм Вознесения Господня</title>
</svelte:head>

{#snippet mainNav()}
	{#each routesMain as route}
		<a
			class="btn btn-sm bg-transparent {page.url.pathname.includes(route.url)
				? 'fw-bold'
				: ''} rounded-3 text-uppercase px-2"
			href={route.url}>
			{@html route.title}
		</a>
	{/each}
	{#if data.user && data.user.role === 'admin'}
		<a class="btn btn-sm btn-solid theme-inverse rounded-3 text-uppercase" href="/admin/posts">
			Панель администратора
		</a>
	{/if}
{/snippet}

{#snippet addNav()}
	<button class="btn btn-sm rounded-3 border-0" title="тема оформления" data-bs-toggle="menu">
		<i class="bi bi-brightness-high"></i>
	</button>
	<div class="menu border-0 shadow-sm rounded-3">
		<button
			class="menu-item rounded-3 {!SETTINGS.theme.isSystem && SETTINGS.theme.theme == 'light'
				? 'fw-bold'
				: ' '} w-100 text-start rounded-0 ps-3"
			onclick={async () => changeTheme('light', false)}>
			Светлая тема
		</button>
		<button
			class="menu-item rounded-3 {!SETTINGS.theme.isSystem && SETTINGS.theme.theme == 'dark'
				? 'fw-bold'
				: ''} w-100 text-start rounded-0 ps-3"
			onclick={async () => changeTheme('dark', false)}>
			Тёмная тема
		</button>
		<button
			class="menu-item rounded-3 {SETTINGS.theme.isSystem
				? 'fw-bold'
				: ' '} w-100 text-start rounded-0 ps-3"
			onclick={async () => changeTheme('', true)}>
			Как в системе
		</button>
	</div>
{/snippet}

{#snippet footer()}
	<div class="d-flex flex-column align-items-center w-100 p-6 bg-1" style="min-height: 8em;">
		<div class="container flex-grow-1 d-flex flex-column align-items-center flex-wrap row-gap-1">
			<div class="flex-grow-1 d-flex flex-wrap align-items-center justify-content-center gap-1">
				<b class="mb-0">Контакты для связи:</b>
				<div class="d-inline-flex flex-wrap align-items-center justify-content-center gap-1">
					<i>иерей Алексий (настоятель):</i>
					<div class="d-flex flex-wrap text-nowrap justify-content-center align-items-center gap-1">
						<a
							class="badge bg-primary text-decoration-none p-0"
							href="https://max.ru/101623517"
							target="_blank"
							style="width: 1.7em; height: 1.7em;"
							title="Max">
							<img src={max} alt="" />
						</a>
						<a
							class="badge bg-dark text-light text-decoration-none"
							href="tel:89208768928"
							target="_blank">
							+79208768928
						</a>,
					</div>
				</div>

				<div class="d-inline-flex flex-wrap align-items-center justify-content-center gap-1">
					<i>иерей Сергий:</i>
					<div class="d-flex flex-wrap text-nowrap justify-content-center align-items-center gap-1">
						<a
							class="badge bg-primary text-decoration-none p-0"
							href="https://max.ru/44254244"
							target="_blank"
							style="width: 1.7em; height: 1.7em;"
							title="Max">
							<img src={max} alt="" />
						</a>
						<a
							class="badge bg-dark text-light text-decoration-none"
							href="tel:89105163686"
							target="_blank">
							+79105163686
						</a>
					</div>
				</div>
			</div>

			<div class="mb-0 fw-bold text-center">
				<div title="пользователь" class="d-inline-block" data-bs-toggle="menu">
					{#if data.user && data.user.picture}
						<span class="avatar avatar-xs">
							<img class="avatar-img rounded-3" src={data.user.picture} alt="" />
						</span>
					{:else}
						<i class="bi bi-c-circle"></i>
					{/if}
				</div>
				<div class="menu border-0 shadow-sm rounded-3">
					{#if data.user && data.user.role === 'admin'}
						<a class="menu-item rounded-3" href="/admin/posts">Панель администратора</a>
					{/if}
					{#if data.user}
						<button
							class="menu-item rounded-3"
							onclick={async () => {
								await auth.signOut();
								await logOutSession();
								await refreshAll();
								goto('/');
							}}>
							Выйти
						</button>
					{:else}
						<button
							class="menu-item rounded-3"
							onclick={async () => {
								const result = await signInWithPopup(auth, new GoogleAuthProvider());
								const idToken = await getIdToken(result.user);

								await logInSession(idToken);
								await refreshAll();
							}}>
							Войти через Google
						</button>
					{/if}
				</div>
				Калужская область, посёлок Бабынино, храм "Вознесения Господня", {new Date().getFullYear()}
				год
			</div>

			<a
				href="https://tips.tips/000469265"
				class="btn btn-solid theme-inverse rounded-3 mt-1"
				target="_blank">
				Поддержать наш храм
			</a>

			<a class="btn btn-sm rounded-3 mt-2 px-3 py-2" href="#top">
				<div class="d-flex flex-column align-items-center justify-content-center text-center">
					<i class="bi bi-chevron-up"></i>
					<div>Наверх</div>
				</div>
			</a>
		</div>
	</div>
{/snippet}

<div class="sticky-top w-100">
	<div class="d-flex flex-column px-3 py-2 bg-1">
		<div class="d-flex align-items-center px-1">
			<div class="d-flex align-items-center gap-0 flex-wrap">
				<a class="btn bg-transparent rounded-3 px-2" href="/">
					<b class="fg-danger text-uppercase">Храм Вознесения Господня</b>
				</a>
				{@render breadCrumb?.()}
			</div>
			<div class="flex-grow-1 d-flex align-items-center justify-content-end flex-wrap gap-1">
				{@render mainNav?.()}
				{@render addNav?.()}
			</div>
		</div>
		{#if sub}
			<div class="ps-2 pe-1 pt-0 pb-2">
				{@render sub?.()}
			</div>
		{/if}
	</div>
</div>

<div class="container mt-6 mb-12" style={banner ? '' : 'min-height: 100dvh;'}>
	{@render children?.()}
</div>

{@render banner?.()}
{@render footer?.()}

<Toaster />
