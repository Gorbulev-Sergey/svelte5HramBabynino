<script lang="ts">
	import { goto } from '$app/navigation';
	import PageTitle from '#lib/components/admin/PageTitle.svelte';
	import { Contacts, type IContacts } from '#lib/models/Contacts';
	import { db } from '#lib/settings/firebase';
	import { SETTINGS } from '#lib/settings/settings.svelte';
	import { onValue, ref, set } from 'firebase/database';
	import { onMount, tick } from 'svelte';
	import MaketAdmin from '#lib/components/Maket/MaketAdmin.svelte';
	import BreadCrumb from '#lib/components/BreadCrumb.svelte';
	import FieldForm from '#lib/components/FieldForm.svelte';
	import { title } from 'valibot';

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
		<BreadCrumb
			routes={[{ title: 'Редактировать контакты', url: 'admin/contacts' }]}
			hasStartArrow={false} />
	{/snippet}
	{#snippet medium()}
		<div class="d-flex align-items-center justify-content-end gap-1">
			<button
				class="btn btn-sm rounded-4"
				onclick={async () => {
					goto('/admin/contacts');
				}}>
				Отмена
			</button>
			<button
				class="btn btn-sm btn-solid theme-inverse rounded-4"
				onclick={async () => {
					set(ref(db, '/contacts'), contacts);
					goto('/admin/contacts');
				}}>
				Сохранить
			</button>
		</div>
	{/snippet}
	{#if contacts}
		<div class="row row-cols-1 md:row-cols-3 g-2">
			<div class="md:col-8 g-2">
				<div class="d-flex flex-column gap-4">
					<!-- Расписание работы храма -->
					<div class="col">
						<div class="d-flex flex-column gap-1 bg-1 p-3 rounded-3">
							<div class="d-flex justify-content-between align-items-center">
								<h5 class="mb-0">Расписание работы храма:</h5>
								<button
									class="btn btn-sm rounded-3 btn-solid theme-inverse"
									onclick={async () => {
										contacts.scheduleOfWork = [...contacts.scheduleOfWork, { day: '', time: '' }];
									}}>
									Добавить
								</button>
							</div>
							{#each contacts.scheduleOfWork as item}
								<div class="d-flex align-items-end gap-2">
									<FieldForm title="день недели:" bind:value={item.day} />
									<FieldForm title="время:" bind:value={item.time} />
									<button
										title="Удалить"
										class="btn-icon rounded-3"
										onclick={async () => {
											contacts.scheduleOfWork = contacts.scheduleOfWork.filter(i => i != item);
										}}>
										<i class="bi bi-trash3"></i>
									</button>
								</div>
							{/each}
						</div>
					</div>
					<!-- Контактные телефоны -->
					<div class="col">
						<div class="d-flex flex-column gap-1 bg-1 p-3 rounded-3">
							<div class="d-flex justify-content-between align-items-center">
								<h5 class="mb-0">Контактные телефоны:</h5>
								<button
									class="btn btn-sm rounded-3 btn-solid theme-inverse"
									onclick={async () => {
										contacts.phones = [...contacts.phones, { title: '', phone: '' }];
									}}>
									Добавить
								</button>
							</div>
							{#each contacts.phones as item}
								<div class="d-flex align-items-end gap-2">
									<FieldForm title="контакт:" bind:value={item.title} />
									<FieldForm title="телефон:" bind:value={item.phone} />

									<button
										title="Удалить"
										class="btn-icon rounded-3"
										onclick={async () => {
											contacts.phones = contacts.phones.filter(i => i != item);
										}}>
										<i class="bi bi-trash3"></i>
									</button>
								</div>
							{/each}
						</div>
					</div>
					<!-- Социальные сети -->
					<div class="col">
						<div class="d-flex flex-column gap-1 bg-1 p-3 rounded-3">
							<div class="d-flex justify-content-between align-items-start">
								<h5 class="mb-0">Социальные сети:</h5>
								<button
									class="btn btn-sm rounded-3 btn-solid theme-inverse"
									onclick={async () => {
										contacts.socialNetworks = [
											...contacts.socialNetworks,
											{ title: '', url: '', icon: '' }
										];
									}}>
									Добавить
								</button>
							</div>
							{#each contacts.socialNetworks as item}
								<div class="d-flex align-items-end gap-2">
									<FieldForm title="название:" bind:value={item.title} />
									<FieldForm title="url:" bind:value={item.url} />
									<FieldForm title="иконка:" bind:value={item.icon} />
									<button
										title="Удалить"
										class="btn-icon rounded-3"
										onclick={async () => {
											contacts.socialNetworks = contacts.socialNetworks.filter(i => i != item);
										}}>
										<i class="bi bi-trash3"></i>
									</button>
								</div>
							{/each}
						</div>
					</div>
				</div>
			</div>
			<div class="md:col-4">
				<!-- Адрес -->
				<div class="col">
					<div class="d-flex flex-column gap-1 bg-1 p-3 rounded-3">
						<div class="d-flex justify-content-between align-items-start">
							<h5 class="mb-0 py-2">Адрес:</h5>
						</div>
						<FieldForm title="адрес:" bind:value={contacts.address.title} />
						<FieldForm title="url яндекс карт:" bind:value={contacts.address.yandexMapsUrl} />
						{#if contacts.address.yandexMapsUrl}
							<div class="row mt-3">
								<div class="col">
									<div class="rounded">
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
					</div>
				</div>
			</div>
		</div>
	{/if}
</MaketAdmin>
