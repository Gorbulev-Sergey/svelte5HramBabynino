<script lang="ts">
	import type { Snippet } from 'svelte';

	interface IProps {
		children: Snippet;
	}

	interface IRoute {
		url: string;
		title: string;
		icon?: string;
	}

	let routesLeft: IRoute[] = [
		{
			url: '/admin/posts',
			title: 'Публикации',
			icon: 'fa-regular fa-newspaper'
		},
		{
			url: '/admin/schedule',
			title: 'Расписание',
			icon: 'fa-regular fa-calendar-days'
		},
		{
			url: '/admin/photos',
			title: 'Фотографии',
			icon: 'fa-regular fa-images'
		},
		{
			url: '/admin/tags',
			title: 'Теги',
			icon: 'fa-solid fa-tags'
		},
		{
			url: '/admin/contacts',
			title: 'Контакты',
			icon: 'fa-regular fa-id-card'
		},
		{
			url: '/admin/vkalbums',
			title: 'ВК альбомы',
			icon: 'fa-solid fa-images'
		},
		{
			url: '/admin/storage',
			title: 'Хранилище firestore',
			icon: 'fa-solid fa-gift'
		},

		{
			url: '/admin/vkvideo',
			title: 'ВК видео',
			icon: 'fa-brands fa-vk'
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

	let { children }: IProps = $props();

	// let isButtonOnTopShow = $state(false);
	// window.addEventListener('scroll', () => {
	// 	if (window.scrollY > 10) {
	// 		isButtonOnTopShow = true;
	// 	} else {
	// 		isButtonOnTopShow = false;
	// 	}
	// });
</script>

{@render children?.()}
