<script lang="ts">
	import { db } from '#lib/settings/firebase';
	import { get, ref } from 'firebase/database';
	import { onMount } from 'svelte';
	import PageTitle from '#lib/components/admin/PageTitle.svelte';
	import type { IField } from '#lib/models/schedule/Field';
	import WeekPicker from '#lib/components/schedule/WeekPicker.svelte';
	import { SETTINGS } from '#lib/settings/settings.svelte';
	import Schedule from '#lib/components/schedule/Schedule.svelte';
	import MaketAdmin from '#lib/components/Maket/MaketAdmin.svelte';
	import BreadCrumb from '#lib/components/BreadCrumb.svelte';

	let year = $state(new Date().getFullYear());

	// Объект для хранения расписания за выбранную неделю
	let schedule = $state<{ [date: string]: IField[] }>(
		[] as unknown as { [date: string]: IField[] }
	);
	let weekPicker = $state({
		min: 1,
		low: getWeek(new Date()),
		up: getWeek(new Date()),
		max: getWeeksInYear(year)
	});

	function getWeek(date: Date) {
		let week1 = new Date(date.getFullYear(), 0, 1);
		return Math.round(
			1 + ((date.getTime() - week1.getTime()) / 86400000 - 3 + ((week1.getDay() + 6) % 7)) / 7
		);
	}

	// Колличество недель в году
	function getWeeksInYear(year: number) {
		// 1 января года
		const firstDay = new Date(year, 0, 1);
		// 31 декабря года
		const lastDay = new Date(year, 11, 31);

		// Номер недели для 31 декабря
		const weeks = getWeek(lastDay);

		// Если номер недели 1, значит последний день попал в первую неделю следующего года,
		// значит в году 52 недели, иначе weeks = 52 или 53
		return weeks === 1 ? 52 : weeks;
	}

	function getDatesByWeek(year: number, week: number) {
		// Получаем первый день года
		const firstDayOfYear = new Date(year, 0, 1);

		// Находим первый понедельник года
		const firstMonday = firstDayOfYear.getDate() + ((1 - firstDayOfYear.getDay() + 7) % 7);
		const startOfWeek = new Date(year, 0, firstMonday + (week - 2) * 7);

		// Создаем массив для хранения дат
		const dates = [];

		// Заполняем массив датами с понедельника по воскресенье
		for (let i = 1; i < 8; i++) {
			const date = new Date(startOfWeek);
			date.setDate(startOfWeek.getDate() + i);
			dates.push(date.toISOString().slice(0, 10));
		}

		return dates;
	}

	async function getScheduleByWeek(dates: string[], schedule: { [date: string]: IField[] }) {
		dates.forEach((d) => {
			get(ref(db, `/schedule/${d.slice(0, 4)}/${Number(d.slice(5, 7))}/${d}`)).then((r) => {
				if (r.exists()) schedule[d] = r.val();
			});
		});
		return schedule;
	}

	function getData() {
		let dates: string[] = [];
		for (let w = weekPicker.low; w <= weekPicker.up; w++) {
			dates = [...dates, ...getDatesByWeek(year, w)];
		}
		schedule = {};
		getScheduleByWeek(dates, schedule);
	}

	onMount(async () => {
		SETTINGS.ADMIN.Header = header;
		getData();
	});

	let { data } = $props();
</script>

{#snippet header()}
	<PageTitle title="Расписание богослужений">
		<div class="flex-grow-1">
			<a class="btn btn-dark text-light text-nowrap" href="/admin/schedule">по неделям</a>
		</div>
		<div class="d-flex align-items-center gap-2">
			<div class=" bg-white text-dark px-3 py-1 rounded">
				В <span class="badge bg-light text-dark">{year}</span> году
				<span class="badge bg-light text-dark">{getWeeksInYear(year)}</span> недели
			</div>
			<div>
				<WeekPicker
					title="Год:"
					min={1900}
					max={3000}
					bind:value={year}
					onDown={() => getData()}
					onUp={() => getData()}
					style="width: 4em;"
				/>
			</div>
			<div class="d-flex align-items-center rounded-3 gap-1 mx-2">
				<WeekPicker
					title="Недели с:"
					bind:min={weekPicker.min}
					bind:max={weekPicker.up}
					bind:value={weekPicker.low}
					onDown={() => getData()}
					onUp={() => getData()}
				/>
				<WeekPicker
					title="по:"
					bind:min={weekPicker.low}
					bind:max={weekPicker.max}
					bind:value={weekPicker.up}
					onDown={() => getData()}
					onUp={() => getData()}
				/>
			</div>
			<button
				aria-label="Печать"
				class="btn btn-dark text-light text-nowrap"
				onclick={() => {
					window.print();
				}}
			>
				<i class="fa-solid fa-print"></i>
			</button>
		</div>
	</PageTitle>
{/snippet}

<MaketAdmin {data}>
	{#snippet breadCrumb()}
		<BreadCrumb
			routes={[{ title: 'Расписание богослужений', url: '/admin/schedule' }]}
			hasStartArrow={false}
		/>
	{/snippet}
	{#snippet medium()}
		<div class="d-flex align-items-center gap-1 justify-content-between">
			<div class="d-flex align-items-center">
				<div class="d-flex align-items-center rounded-3 gap-1 mx-2">
					<WeekPicker
						title="Год:"
						min={1900}
						max={3000}
						bind:value={year}
						onDown={() => getData()}
						onUp={() => getData()}
						style="width: 4em;"
					/>
					<WeekPicker
						title="Недели с:"
						bind:min={weekPicker.min}
						bind:max={weekPicker.up}
						bind:value={weekPicker.low}
						onDown={() => getData()}
						onUp={() => getData()}
					/>
					<WeekPicker
						title="по:"
						bind:min={weekPicker.low}
						bind:max={weekPicker.max}
						bind:value={weekPicker.up}
						onDown={() => getData()}
						onUp={() => getData()}
					/>
				</div>
			</div>
			<div class="d-flex align-items-center justify-content-end gap-1">
				<a class="btn btn-xs rounded-3 text-nowrap" href="/admin/schedule">по неделям</a>
				<button aria-label="Печать" class="btn btn-sm rounded-3" onclick={() => window.print()}>
					<i class="fa-solid fa-print"></i>
				</button>
				<a
					href="/admin/schedule/edit"
					aria-label="Редактировать"
					class="btn btn-sm btn-solid theme-inverse rounded-3"
				>
					Редактировать
				</a>
			</div>
		</div>
	{/snippet}
	{#snippet sub()}
		<div class="d-flex align-items-center justify-content-start">
			<div class="small">
				В <span class="badge bg-3">{year}</span> году
				<span class="badge bg-3">{getWeeksInYear(year)}</span> недели
			</div>
		</div>
	{/snippet}
	<Schedule {schedule} />
</MaketAdmin>
