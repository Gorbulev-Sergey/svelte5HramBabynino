<script lang="ts">
	import BreadCrumb from '#lib/components/BreadCrumb.svelte';
	import Container from '#lib/components/Container.svelte';
	import Maket from '#lib/components/Maket/Maket.svelte';
	import PageTitle from '#lib/components/PageTitle.svelte';
	import PageTitleWrap from '#lib/components/PageTitleWrap.svelte';
	import MonthPicker from '#lib/components/schedule/MonthPicker.svelte';
	import Schedule from '#lib/components/schedule/Schedule.svelte';
	import { monthToSring } from '#lib/components/schedule/scheduleAddons';
	import { type IField } from '#lib/models/schedule/Field';
	import { db } from '#lib/settings/firebase';
	import { SETTINGS } from '#lib/settings/settings.svelte';
	import { get, ref } from 'firebase/database';

	// Выбранная дата, год, месяц
	let year = $derived(SETTINGS.ADMIN.schedule.date.slice(0, 4));
	let month = $derived(SETTINGS.ADMIN.schedule.date.slice(5, 7));

	// Объект для хранения расписания за выбранный месяц
	let schedule = $state<{ [date: string]: IField[] }>(
		[] as unknown as { [date: string]: IField[] }
	);

	$effect(() => {
		schedule = {};
		get(ref(db, `/schedule/${year}/${Number(month)}`)).then((r) => {
			if (r.exists()) {
				schedule = r.val();
			}
		});
	});
	let { data } = $props();
</script>

<Maket {data}>
	{#snippet breadCrumb()}
		<BreadCrumb
			routes={[
				{
					title: `Расписание богослужений`,
					url: 'schedule'
				}
			]}
		></BreadCrumb>
	{/snippet}
	{#snippet sub()}
		<div class="d-flex align-items-center justify-content-between">
			<div class="ps-2 my-0 great-vibes-regular">
				<b>
					Расписание богослужений на
					{monthToSring(new Date(Number(year), Number(month) - 1))}
					{year}
					года
				</b>
			</div>
			<MonthPicker title="дата:" bind:date={SETTINGS.ADMIN.schedule.date} bind:month bind:year />
		</div>
	{/snippet}
	<Container>
		<!-- <PageTitle title="Расписание богослужений" /> -->
		<Schedule {schedule} />
	</Container>
</Maket>
