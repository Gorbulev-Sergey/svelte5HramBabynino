<script lang="ts">
	import BreadCrumb from '#lib/components/BreadCrumb.svelte';
	import MaketAdmin from '#lib/components/Maket/MaketAdmin.svelte';
	import Modal from '#lib/components/Modal.svelte';
	import PageTitle from '#lib/components/admin/PageTitle.svelte';
	import { Tag, type ITag } from '#lib/models/Tag';
	import { db } from '#lib/settings/firebase';
	import { SETTINGS } from '#lib/settings/settings.svelte';
	import { onValue, ref, set, update } from 'firebase/database';
	import { onMount } from 'svelte';

	let tags: ITag[] = $state([]);
	let tag = $state(Tag());
	let indexEditedTag = $state(-1);
	let isTagEdited = $state(false);
	let modalTitle = $derived(isTagEdited ? 'Редактировать тег' : 'Создать тег');
	let isModalShow = $state(false);
	function saveToDb(ts: ITag[]) {
		set(ref(db, `/tags`), ts);
	}
	function saveOneToDb(t: ITag) {
		set(ref(db, `/tags/${tags.length}`), t);
	}

	onMount(async () => {
		onValue(ref(db, '/tags'), (s) => {
			if (s.exists()) {
				tags = Object.values(s.val());
			}
		});
	});

	let { data } = $props();
</script>

<MaketAdmin {data}>
	{#snippet breadCrumb()}
		<BreadCrumb routes={[{ title: 'Теги', url: '/admin/tags' }]} hasStartArrow={false} />
	{/snippet}
	{#snippet medium()}
		<div class="d-flex align-items-center justify-content-end">
			<button
				class="btn btn-sm btn-solid theme-inverse rounded-3"
				onclick={() => (isModalShow = true)}
			>
				Создать
			</button>
		</div>
	{/snippet}
	<div class="d-flex flex-column align-items-start flex-wrap gap-1 text-dark">
		{#each tags as item, i}
			<div class="d-flex">
				<div class="btn btn-sm p-1 rounded-3 rounded-end-0 border-0" style="cursor:default;">
					<div class="d-flex align-items-center gap-2">
						<small class="badge badge-sm px-1 bg-4 rounded-3">{i + 1}</small>
						<div>{item.name}</div>
					</div>
				</div>
				<button
					title="Переместить наверх"
					class="btn btn-sm rounded-0 border-0"
					onclick={async () => {
						tags.splice(i - 1, 0, tags.splice(i, 1)[0]);
						saveToDb(tags);
					}}
				>
					<i class="bi bi-chevron-up"></i>
				</button>
				<button
					title="Переместить вниз"
					class="btn btn-sm rounded-0 border-0"
					onclick={async () => {
						tags.splice(i + 1, 0, tags.splice(i, 1)[0]);
						saveToDb(tags);
					}}
				>
					<i class="bi bi-chevron-down"></i>
				</button>
				<button
					title="Редактировать"
					class="btn btn-sm rounded-0 border-0"
					onclick={() => {
						tag = item;
						indexEditedTag = i;
						isTagEdited = true;
						isModalShow = true;
					}}
				>
					<i class="bi bi-pencil-fill"></i>
				</button>
				<button
					title="Удалить"
					class="btn btn-sm rounded-3 border-0 rounded-start-0"
					onclick={async () => {
						saveToDb(tags.filter((t: ITag) => t != item));
					}}
				>
					<i class="bi bi-trash2-fill fg-danger"></i>
				</button>
			</div>
		{/each}
	</div>
</MaketAdmin>

<Modal bind:isModalShow onClose={() => (tag = Tag())}>
	<h5 class="text-dark">{modalTitle}</h5>
	<div class="d-flex flex-column gap-1">
		<input class="form-control text-dark" bind:value={tag.name} placeholder="название" />
		<input class="form-control text-dark" bind:value={tag.description} placeholder="описание" />
		<div class="d-flex align-items-center justify-content-end gap-1">
			<button
				class="btn text-dark"
				onclick={() => {
					tag = Tag();
					indexEditedTag = -1;
					isModalShow = false;
				}}
			>
				Отмена
			</button>
			<button
				class="btn btn-dark text-light"
				onclick={() => {
					if (tag.name.trim() != '') {
						{
							tag.name = tag.name.toLocaleLowerCase();
							if (!tag.description)
								tag.description = tag?.name[0].toLocaleUpperCase() + tag?.name.slice(1);
							else
								tag.description =
									tag?.description[0].toLocaleUpperCase() + tag?.description.slice(1);
						}
						if (isTagEdited) {
							// Перезаписываем тег
							update(ref(db, `tags/${indexEditedTag}`), tag);
						} else {
							// Создаём новый тег
							saveOneToDb(tag);
						}
					}
					tag = Tag();
					indexEditedTag = -1;
					isTagEdited = false;
					isModalShow = false;
				}}
			>
				Сохранить
			</button>
		</div>
	</div>
</Modal>
