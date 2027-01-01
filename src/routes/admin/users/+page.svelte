<script lang="ts">
	import BreadCrumb from '#lib/components/BreadCrumb.svelte';
	import Dialog from '#lib/components/Dialog.svelte';
	import MaketAdmin from '#lib/components/Maket/MaketAdmin.svelte';
	import { changeUserName, getUsers } from '#lib/remote/firebase-admin.remote.js';
	import { refreshAll } from '$app/navigation';
	import { toast } from '@gorbulevsv/toaster';

	let users = $derived(await getUsers());
	let userDialog = $state<{
		isShowDialogName: boolean;
		selected: { uid?: string; name: string };
	}>({
		isShowDialogName: false,
		selected: { name: '' }
	});
	let { data } = $props();
</script>

<MaketAdmin {data}>
	{#snippet breadCrumb()}
		<BreadCrumb routes={[{ title: 'Пользователи', url: 'admin/users' }]} hasStartArrow={false} />
	{/snippet}
	{#snippet medium()}
		<div class="d-flex align-items-center justify-content-end">
			<button class="btn btn-sm rounded-3 btn-solid theme-inverse">Создать</button>
		</div>
	{/snippet}
</MaketAdmin>

<Dialog
	title="Изменить имя пользователя"
	bind:isShow={userDialog.isShowDialogName}
	onCancel={() => {
		userDialog.selected = {
			name: ''
		};
	}}
	onOk={async () => {
		if (userDialog.selected.uid) {
			let { status } = await changeUserName({
				uid: userDialog.selected.uid,
				name: userDialog.selected.name
			});
			if (status === 'ok') {
				toast({
					title: 'Сообщение',
					content: 'Имя успешно изменено!',
					bg: 'success',
					opacity: '10'
				});
			} else {
				toast({
					title: 'Ошибка',
					content: 'Произошла ошибка!',
					bg: 'danger',
					opacity: '10'
				});
			}
			await refreshAll();
		}
	}}>
	<div>
		<div>Имя:</div>
		<input class="form-control form-control-sm rounded-3" bind:value={userDialog.selected.name} />
	</div>
</Dialog>
