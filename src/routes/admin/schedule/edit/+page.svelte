<script lang="ts">
	import PageTitle from '#lib/components/admin/PageTitle.svelte';
	import BreadCrumb from '#lib/components/BreadCrumb.svelte';
	import MaketAdmin from '#lib/components/Maket/MaketAdmin.svelte';
	import MonthPicker from '#lib/components/schedule/MonthPicker.svelte';
	import { Field, type IField } from '#lib/models/schedule/Field';
	import { db } from '#lib/settings/firebase';
	import { SETTINGS } from '#lib/settings/settings.svelte';
	import { get, ref, set } from 'firebase/database';

	// Выбранная дата, год, месяц
	let year = $derived(SETTINGS.ADMIN.schedule.date.slice(0, 4));
	let month = $derived(SETTINGS.ADMIN.schedule.date.slice(5, 7));
	//Количество дней в выбранном месяце
	let daysInMonth = $derived(new Date(Number(year), Number(month), 0).getDate());
	// Названия месяцев в именительном падеже
	let monthToSring = $derived(
		new Date(SETTINGS.ADMIN.schedule.date).toLocaleString('Ru-ru', { month: 'long' })
	);
	// Названия месяцев с буквой "я" или "а" на конце (в родительном падеже)
	let monthToStringWithEnd = $derived(
		Number(month) == 3 || Number(month) == 8
			? monthToSring.replace('т', 'та')
			: monthToSring.replace('ь', 'я')
	);

	// Объект для хранения расписания за выбранный месяц
	let dataMonth = $state<{ [date: string]: IField[] }>(
		[] as unknown as { [date: string]: IField[] }
	);

	$effect(() => {
		let a: { [date: string]: IField[] } = {};
		for (let i = 0; i < daysInMonth; i++) {
			a[`${year}-${month}-${i < 9 ? '0' : ''}${i + 1}`] = [Field()];
		}
		dataMonth = a;
		get(ref(db, `/schedule/${year}/${Number(month)}`)).then((r) => {
			if (r.exists()) {
				let result = r.val() as { [date: string]: IField[] };
				Object.keys(result).forEach((k) => {
					dataMonth[k] = result[k];
				});
			}
		});
	});

	// Функция для настройки оформления наших элементов
	function getInputColors(date: string) {
		return new Date(date).getDay() == 0 ? 'fg-danger' : '';
	}

	let { data } = $props();
</script>

<MaketAdmin {data}>
	{#snippet breadCrumb()}
		<BreadCrumb
			routes={[{ title: 'Редактировать расписание богослужений', url: '/admin/shedule/edit' }]}
			hasStartArrow={false}
		/>
	{/snippet}
	{#snippet medium()}
		<div class="d-flex align-items-center justify-content-between gap-1">
			<MonthPicker title="на дату:" bind:date={SETTINGS.ADMIN.schedule.date} bind:month bind:year />
			<div class="d-flex align-content-center gap-1">
				<a href="/admin/schedule" aria-label="Отмена" class="btn btn-sm rounded-3"> Отмена </a>
				<a
					href="/admin/schedule"
					aria-label="Сохранить"
					class="btn btn-sm btn-solid theme-inverse rounded-3"
					onclick={() => {
						let result: { [date: string]: IField[] } = {};
						for (let i = 0; i < daysInMonth; i++) {
							dataMonth[`${year}-${month}-${i < 9 ? '0' : ''}${i + 1}`].forEach(() => {
								result[`${year}-${month}-${i < 9 ? '0' : ''}${i + 1}`] = dataMonth[
									`${year}-${month}-${i < 9 ? '0' : ''}${i + 1}`
								].filter((v) => v.event.trim() != '' || v.pray.trim() != '');
							});
						}

						set(ref(db, `/schedule/${year}/${Number(month)}`), result);
					}}
				>
					Сохранить
				</a>
			</div>
		</div>
	{/snippet}
	<div class="d-flex flex-column rounded-3">
		<div class="d-flex align-items-center no-print mb-1 w-100">
			<div class="text-center py-2 px-2" style="min-width: 9em;">
				<span class="badge bg-dark text-light">Дата</span>
			</div>
			<div class="flex-grow-1 d-flex">
				<div class="py-2 text-start ps-5 pe-2 ms-3 flex-grow-1 w-75" style="min-width: 13em;">
					<span class="badge bg-dark text-light">Праздник</span>
				</div>
				<div class="py-2 text-start pe-2" style="width: 8em;">
					<span class="badge bg-dark text-light">Время</span>
				</div>
				<div class="py-2 text-start ps-3 pe-2" style="width: 24em;">
					<span class="badge bg-dark text-light">Богослужение</span>
				</div>
			</div>
		</div>
		{#each Object.entries(dataMonth) as [date, item], i}
			<div
				class={`d-flex
						${new Date(date).getDay() == 0 ? 'fg-danger' : ''}  
						${i == 0 ? 'rounded-top-3' : ''} 
						${i == daysInMonth - 1 ? 'rounded-bottom-3' : ''}`}
			>
				<div class={`px-2 py-1 text-nowrap text-center`} style="min-width: 9em;">
					<div class="d-flex flex-column">
						<b>{Number(date.slice(8, 10))} {monthToStringWithEnd}</b>
						<div>
							{new Date(date).toLocaleDateString('Ru-ru', {
								weekday: 'long'
							})}
						</div>
					</div>
				</div>
				<button
					class={`btn btn-sm  my-1 ${new Date(date).getDay() == 0 ? 'fg-danger' : ''} fw-bold rounded-3 px-2`}
					onclick={() => {
						item.push(Field());
					}}
				>
					+
				</button>
				<div class="flex-grow-1 d-flex flex-column">
					{#each item as field, j}
						<div class="d-flex h-100">
							<div class="d-flex justify-content-end w-75 ms-1 {j == 0 ? '' : ''} pb-1">
								{#if item.length > 1}
									<button
										class={`btn btn-sm ${new Date(date).getDay() == 0 ? 'fg-danger' : ''} ${j === 0 ? 'mt-1' : ''} fw-bold rounded-3 px-2`}
										onclick={() => item.splice(j, 1)}
									>
										-
									</button>
								{/if}
								<input
									class={`form-control border-0 shadow-none rounded-3 ${getInputColors(date)} my-1 ms-1`}
									bind:value={dataMonth[date][j].event}
									placeholder=""
									title="Праздник"
								/>
							</div>
							<input
								type="time"
								class={`form-control border-0 shadow-none rounded-3 ${getInputColors(date)} ${field.time != '00:00' ? 'fw-bold' : 'fg-opacity-20'}  my-1 ms-1 px-2`}
								style="width: 8em;"
								bind:value={dataMonth[date][j].time}
								title="Время"
							/>
							<input
								multiple
								class={`form-control border-0 shadow-none rounded-3 ${getInputColors(date)} my-1 mx-1 px-2`}
								style="width: 24em;"
								bind:value={dataMonth[date][j].pray}
								title="Богослужение"
							/>
						</div>
					{/each}
				</div>
			</div>
		{/each}
	</div>
</MaketAdmin>
