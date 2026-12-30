<script lang="ts">
	import favicon from '#lib/assets/favicon.png';
	import 'bootstrap/dist/css/bootstrap.min.css';
	import 'bootstrap-icons/font/bootstrap-icons.min.css';
	import { goto, refreshAll } from '$app/navigation';
	import { Toaster } from '@gorbulevsv/toaster';
	import { onMount, type Snippet } from 'svelte';
	import { SETTINGS } from '#lib/settings/settings.svelte.ts';
	import { auth } from '#lib/settings/firebase.js';
	import { logOutSession } from '#lib/remote/firebase-admin.remote.ts';
	import ButtonIcon from '../ButtonIcon.svelte';

	interface IRoute {
		title: string;
		url: string;
		icon?: string;
	}

	let routes: IRoute[] = [
		{
			url: '/admin/posts',
			title: 'Публикации',
			icon: '<i class="bi bi-newspaper"></i>'
		},
		{
			url: '/admin/schedule',
			title: 'Расписание',
			icon: '<i class="bi bi-calendar3"></i>'
		},
		{
			url: '/admin/photos',
			title: 'Фотографии',
			icon: '<i class="bi bi-image"></i>'
		},
		{
			url: '/admin/tags',
			title: 'Теги',
			icon: '<i class="bi bi-bookmarks"></i>'
		},
		{
			url: '/admin/contacts',
			title: 'Контакты',
			icon: '<i class="bi bi-person-vcard-fill"></i>'
		},
		{
			url: '/admin/vkalbums',
			title: 'ВК альбомы',
			icon: '<i class="bi bi-file-earmark-image"></i>'
		},
		{
			url: '/admin/storage',
			title: 'Хранилище firestore',
			icon: '<i class="bi bi-database"></i>'
		},

		{
			url: '/admin/vkvideo',
			title: 'ВК видео',
			icon: '<i class="bi bi-collection-play"></i>'
		}
	];
	let routesOnlyForAdmins: IRoute[] = [
		{
			url: '/admin/users',
			title: 'Пользователи',
			icon: 'fa-solid fa-users'
		},
		{
			url: '/admin/roles',
			title: 'Роли',
			icon: 'fa-solid fa-list-ol'
		}
	];
	let routesRight: IRoute[] = [
		{
			url: '/',
			title: 'На сайт',
			icon: 'fa-solid fa-right-from-bracket'
		}
	];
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

	function toggleSidebar() {
		cookieStore.set('sidebar', String(!SETTINGS.ADMIN.sidebar.isOpen));
		SETTINGS.ADMIN.sidebar.isOpen = !SETTINGS.ADMIN.sidebar.isOpen;
		refreshAll();
	}

	interface IProps {
		breadCrumb?: Snippet;
		sub?: Snippet;
		medium?: Snippet;
		children?: Snippet;
		data?: any;
	}

	onMount(async () => {
		// Работаем с темой
		if (localStorage.getItem('SETTINGS.theme.isSystem') == 'true') {
			SETTINGS.theme.isSystem = true;
			// Устанавливаем прослушиватель на изменение темы в системе
			window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (event) => {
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

		// Работаем с компактным/полным размером админ-панели
		if (!localStorage.getItem('SETTINGS.ADMIN.sidebar.isOpen'))
			localStorage.setItem('SETTINGS.ADMIN.sidebar.isOpen', String(SETTINGS.ADMIN.sidebar.isOpen));
		else
			SETTINGS.ADMIN.sidebar.isOpen =
				localStorage.getItem('SETTINGS.ADMIN.sidebar.isOpen') === 'true';

		// Работаем с количеством колонок постов
		if (!localStorage.getItem('SETTINGS.ADMIN.posts.columns.now'))
			localStorage.setItem(
				'SETTINGS.ADMIN.posts.columns.now',
				String(SETTINGS.ADMIN.posts.columns.now)
			);
		else
			SETTINGS.ADMIN.posts.columns.now = Number(
				localStorage.getItem('SETTINGS.ADMIN.posts.columns.now')
			);
		// Работаем с количеством колонок альбомов
		if (!localStorage.getItem('SETTINGS.ADMIN.albums.columns.now'))
			localStorage.setItem(
				'SETTINGS.ADMIN.albums.columns.now',
				String(SETTINGS.ADMIN.albums.columns.now)
			);
		else
			SETTINGS.ADMIN.albums.columns.now = Number(
				localStorage.getItem('SETTINGS.ADMIN.albums.columns.now')
			);
		// Работаем с количеством колонок фотографий на странице хранилища
		if (!localStorage.getItem('SETTINGS.ADMIN.albums.columns.now'))
			localStorage.setItem(
				'SETTINGS.ADMIN.albums.columns.now',
				String(SETTINGS.ADMIN.albums.columns.now)
			);
		else
			SETTINGS.ADMIN.albums.step = Number(
				localStorage.getItem('SETTINGS.ADMIN.albums.columns.now')
			);
	});

	let { breadCrumb, sub, medium, children, data }: IProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>Храм Вознесения Господня</title>
</svelte:head>

{#snippet mainNav()}
	{#each routes as route}
		<ButtonIcon
			text={route.title}
			icon={route.icon}
			href={route.url}
			isOpen={SETTINGS.ADMIN.sidebar.isOpen}
		/>
	{/each}
{/snippet}

{#snippet addNav()}
	<nav class="d-flex align-items-center gap-1">
		<button class="btn btn-sm rounded-3 border-0" title="тема оформления" data-bs-toggle="menu">
			<i class="bi bi-brightness-high"></i>
		</button>
		<div class="menu border-0 shadow-sm rounded-3">
			<button
				class="menu-item rounded-3 {!SETTINGS.theme.isSystem && SETTINGS.theme.theme == 'light'
					? 'fw-bold'
					: ' '} w-100 text-start rounded-0 ps-3"
				onclick={async () => changeTheme('light', false)}
			>
				Светлая тема
			</button>
			<button
				class="menu-item rounded-3 {!SETTINGS.theme.isSystem && SETTINGS.theme.theme == 'dark'
					? 'fw-bold'
					: ''} w-100 text-start rounded-0 ps-3"
				onclick={async () => changeTheme('dark', false)}
			>
				Тёмная тема
			</button>
			<button
				class="menu-item rounded-3 {SETTINGS.theme.isSystem
					? 'fw-bold'
					: ' '} w-100 text-start rounded-0 ps-3"
				onclick={async () => changeTheme('', true)}
			>
				Как в системе
			</button>
		</div>
		<button
			title=""
			class="btn-icon btn-sm border-0 rounded-3"
			data-bs-toggle="menu"
			aria-expanded="false"
		>
			{#if data.user && data.user.picture}
				<span class="avatar avatar-xs">
					<img class="avatar-img rounded-3" src={data.user.picture} alt="" />
				</span>
			{:else}
				<i class="bi bi-person"></i>
			{/if}
		</button>
		<div class="menu border-0 shadow-sm rounded-3">
			{#if data.user}
				<a class="menu-item rounded-3" href="/admin/profile">Профиль</a>
			{/if}
			<button
				class="menu-item rounded-3"
				onclick={async () => {
					await auth.signOut();
					await logOutSession();
					await refreshAll();
					goto('/');
				}}
			>
				Выйти
			</button>
		</div>
	</nav>
{/snippet}

<div class="w-100">
	<aside
		bind:clientWidth={SETTINGS.ADMIN.sidebar.width}
		class="position-fixed bg-2"
		style="height: {SETTINGS.ADMIN.sidebar.height}dvh;"
	>
		<div
			class="d-flex flex-column p-2 pt-1 light shadow-sm gap-1 h-100"
			style="backdrop-filter: blur(1em);"
		>
			<div class="d-flex align-items-center">
				{#if SETTINGS.ADMIN.sidebar.isOpen}
					<a class="btn bg-transparent rounded-3 text-uppercase text-start" href="/admin">
						<div class="w-100 fw-bold">Панель администратора</div>
					</a>
				{/if}
				<button
					title="Свернуть/Развернуть панель"
					class="btn btn-sm rounded-3 {SETTINGS.ADMIN.sidebar.isOpen
						? 'light'
						: 'btn-solid theme-secondary'}"
					onclick={() => toggleSidebar()}
				>
					<i class="bi bi-arrows-{SETTINGS.ADMIN.sidebar.isOpen ? 'collapse' : 'expand'}-vertical"
					></i>
				</button>
			</div>
			<div class="d-flex flex-column flex-wrap gap-1">
				<div class="d-flex flex-column gap-1 flex-wrap">
					{@render mainNav?.()}
				</div>
			</div>

			<div class="flex-grow-1 d-flex flex-column justify-content-end h-100">
				<div
					class="d-flex {SETTINGS.ADMIN.sidebar.isOpen
						? ''
						: 'flex-column'} align-items-center justify-content-between gap-1"
				>
					<ButtonIcon
						text="Вернуться на сайт"
						icon="<i class='bi bi-box-arrow-left'></i>"
						href="/"
						isOpen={SETTINGS.ADMIN.sidebar.isOpen}
						_class="{SETTINGS.ADMIN.sidebar.isOpen ? 'light' : 'btn-solid theme-secondary'} w-100"
					/>
				</div>
			</div>
		</div>
	</aside>
	<main class="flex-grow-1" style="margin-left: {SETTINGS.ADMIN.sidebar.width}px;">
		<div class="sticky-top px-4 pt-3 pb-1 bg-1 w-100" style="margin-left: .25px;">
			<div class="d-flex align-items-center gap-1 w-100">
				<div class="d-flex align-items-center gap-2">
					{@render breadCrumb?.()}
				</div>
				<div class="flex-grow-1">
					{@render medium?.()}
				</div>
				{@render addNav?.()}
			</div>

			{#if sub}
				<div class="px-0 py-1">
					{@render sub?.()}
				</div>
			{/if}
		</div>

		<main class="p-4 pb-9">
			{@render children?.()}
		</main>
	</main>
</div>

<Toaster />
