<script lang="ts">
	import { goto, refreshAll } from '$app/navigation';
	import Large from '#lib/components/Breakpoint/Large.svelte';
	import Smalle from '#lib/components/Breakpoint/Small.svelte';
	import IsAuth from '#lib/components/IsAuth.svelte';
	import { onMount, type Snippet } from 'svelte';
	import { SETTINGS } from '#lib/settings/settings.svelte';
	import { page } from '$app/state';

	interface IProps {
		title: String;
		routesLeft: { url: string; title: string }[];
		routesRight: { url: string; title: string }[];
		children?: Snippet<[]>;
	}

	let { title = 'Название', routesLeft = [], routesRight = [], children }: IProps = $props();
	let color = $state('rgba(255,50,60,0)');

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
	});
</script>

<div id="top"></div>
<nav class="sticky-top bg-body text-dark no-print py-2">
	<Smalle>
		<div class="container-fluid d-flex justify-content-between align-items-center dropdown px-0">
			<div class="flex-grow-1 d-flex justify-content-between align-items-center">
				<button
					class="btn text-dark border-0"
					style="background-color: {color}; font-size:.9em"
					onclick={() => goto(routesLeft[0].url)}
				>
					{@html title}
				</button>
				<div class="dropdown rounded">
					<!-- svelte-ignore a11y_consider_explicit_label -->
					<button
						class="btn bg-light text-dark bg-transparent border-0"
						data-bs-toggle="dropdown"
						title="тема оформления"
					>
						<i class="fa-regular fa-sun"></i>
					</button>
					<ul
						class="dropdown-menu dropdown-menu-end border-0 rounded-3 w-100 bg-light text-dark shadow-sm py-1"
					>
						<button
							class="btn {!SETTINGS.theme.isSystem && SETTINGS.theme.theme == 'light'
								? 'fg-danger'
								: ' text-dark'} w-100 text-start rounded-0 ps-3"
							onclick={async () => changeTheme('light', false)}
						>
							Светлая тема
						</button>
						<button
							class="btn {!SETTINGS.theme.isSystem && SETTINGS.theme.theme == 'dark'
								? 'fg-danger'
								: ' text-dark'} w-100 text-start rounded-0 ps-3"
							onclick={async () => changeTheme('dark', false)}
						>
							Тёмная тема
						</button>
						<button
							class="btn {SETTINGS.theme.isSystem
								? 'fg-danger'
								: ' text-dark'} w-100 text-start rounded-0 ps-3"
							onclick={async () => changeTheme('', true)}
						>
							Как в системе
						</button>
					</ul>
				</div>
			</div>
			<!-- svelte-ignore a11y_consider_explicit_label -->
			<button
				class="btn text-dark bg-transparent border-0 text-uppercase"
				data-bs-toggle="dropdown"
			>
				<i class="fa-solid fa-bars"></i>
			</button>

			<div
				class="dropdown-menu border-0 rounded-0 w-100 bg-light text-dark shadow-sm"
				style="margin:2em;"
			>
				{#each routesLeft as item}
					<div class="bg-light text-dark">
						<a
							class="btn text-dark w-100 text-start rounded-0 ps-3 {decodeURI(
								page.url.pathname
							).indexOf(item.url) >= 0
								? 'fw-bold'
								: ''}"
							href={item.url}
						>
							{item.title}
						</a>
					</div>
				{/each}
				<IsAuth>
					{#each routesRight as item}
						<div class="bg-light text-dark">
							<button
								class="btn bg-transparent text-dark w-100 text-start rounded-0 ps-3"
								onclick={async () => {
									goto(item.url);
								}}
							>
								<b class="text-uppercase">
									{item.title}
								</b>
							</button>
						</div>
					{/each}
				</IsAuth>
			</div>
		</div>
	</Smalle>
	<Large>
		<div class="d-flex flex-column">
			<div class="container-fluid d-flex justify-content-between align-items-center">
				<div class="flex-grow-1 d-flex flex-wrap justify-content-between align-items-center">
					<button
						class="btn text-dark border-0 text-start me-3 rounded-3"
						style="background-color: {color}"
						onclick={() => goto(routesLeft[0].url)}
					>
						<div class="text-nowrap">{@html title}</div>
					</button>
					<div>
						{#each routesLeft as item}
							<a
								class="btn btn-sm rounded-3 text-uppercase bg-body border-0 {decodeURI(
									page.url.pathname
								).indexOf(item.url) >= 0
									? 'fw-bold'
									: ''}"
								href={item.url}
							>
								{item.title}
							</a>
						{/each}
					</div>
				</div>
				<IsAuth>
					<div>
						{#each routesRight as item}
							<a class="btn btn-sm rounded-3 border-0 me-1 text-uppercase" href={item.url}>
								{item.title}
							</a>
						{/each}
					</div>
				</IsAuth>

				<button
					class="btn btn-sm bg-1 rounded-3 border-0"
					title="тема оформления"
					data-bs-toggle="menu"
				>
					<i class="fa-regular fa-sun"></i>
				</button>
				<div class="menu border-0 shadow-sm rounded-3">
					<button
						class="menu-item rounded-3 {!SETTINGS.theme.isSystem && SETTINGS.theme.theme == 'light'
							? 'fg-danger'
							: ' text-dark'} w-100 text-start rounded-0 ps-3"
						onclick={async () => changeTheme('light', false)}
					>
						Светлая тема
					</button>
					<button
						class="menu-item rounded-3 {!SETTINGS.theme.isSystem && SETTINGS.theme.theme == 'dark'
							? 'fg-danger'
							: ' text-dark'} w-100 text-start rounded-0 ps-3"
						onclick={async () => changeTheme('dark', false)}
					>
						Тёмная тема
					</button>
					<button
						class="menu-item rounded-3 {SETTINGS.theme.isSystem
							? 'fg-danger'
							: ' text-dark'} w-100 text-start rounded-0 ps-3"
						onclick={async () => changeTheme('', true)}
					>
						Как в системе
					</button>
				</div>
			</div>
		</div>
	</Large>
</nav>
