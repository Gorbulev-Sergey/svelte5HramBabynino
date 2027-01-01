<script lang="ts">
	import { goto } from '$app/navigation';
	import { db } from '#lib/settings/firebase';
	import { onValue, ref } from 'firebase/database';
	import { onMount } from 'svelte';
	import { Contacts } from '#lib/models/Contacts';
	import MaketAdmin from '#lib/components/Maket/MaketAdmin.svelte';
	import BreadCrumb from '#lib/components/BreadCrumb.svelte';

	let contacts = $state(Contacts());
	onMount(() => {
		onValue(ref(db, '/contacts'), s => {
			if (s.exists()) {
				contacts = s.val();
			}
		});
	});
	let { data } = $props();
</script>

<MaketAdmin {data}>
	{#snippet breadCrumb()}
		<BreadCrumb routes={[{ title: 'Контакты', url: 'admin/contacts' }]} hasStartArrow={false} />
	{/snippet}
	{#snippet medium()}
		<div class="d-flex align-items-center justify-content-end">
			<button
				class="btn btn-sm rounded-3 btn-solid theme-inverse"
				onclick={() => goto('/admin/contacts/edit')}>
				Редактировать
			</button>
		</div>
	{/snippet}
	{#if contacts}
		<div class="row row-cols-1 md:row-cols-4 g-4">
			<div class="md:col-5">
				<div class="text-dark rounded-3 p-3 w-100 h-100">
					<h5>Расписание работы храма:</h5>
					{#each contacts.scheduleOfWork as item}
						<div class="d-flex justify-content-between align-items-center mb-1">
							{item.day}
							<div class="badge bg-dark text-light">{item.time}</div>
						</div>
					{/each}
				</div>
			</div>
			<div class="md:col-5">
				<div class="text-dark rounded-3 p-3 w-100 h-100">
					<h5>Контактные телефоны:</h5>
					{#each contacts.phones as item}
						<div class="d-flex justify-content-between align-items-center mb-1">
							{item.title}
							<a
								class="badge bg-dark text-light"
								style="text-decoration: none;"
								href="tel:{item.phone}">
								{item.phone}
							</a>
						</div>
					{/each}
				</div>
			</div>
			<div class="md:col-2">
				<div class="text-dark rounded-3 p-3 w-100 h-100">
					<h5>Соцсети:</h5>
					{#each contacts.socialNetworks as item}
						<a
							class="btn btn-dark rounded-circle me-1 px-1"
							style="width: 2.5em; height:2.5em"
							href={item.url}
							target="_blank"
							title={item.title}
							alt={item.title}>
							{@html item.icon}
						</a>
					{/each}
				</div>
			</div>
		</div>
		<div class="row mt-3">
			<div class="col">
				<div class="text-dark rounded-3 p-3">
					<h5>Адрес храма:</h5>
					<p>{contacts.address.title}</p>
					<div class="rounded-3 w-100" style="overflow:hidden; height:400px">
						<iframe
							title=""
							src={contacts.address.yandexMapsUrl.replace(
								'https://yandex.ru/maps/',
								'https://yandex.ru/map-widget/v1/'
							)}
							width="100%"
							height="100%"
							frameborder="1"></iframe>
					</div>
				</div>
			</div>
		</div>
	{/if}
</MaketAdmin>
