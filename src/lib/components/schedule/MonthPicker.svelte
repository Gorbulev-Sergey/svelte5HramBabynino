<script lang="ts">
	interface IProps {
		title: string;
		date: string;
		year: string;
		month: string;
	}
	let {
		title = '',
		date = $bindable(new Date().toISOString().slice(0, 7)),
		year = $bindable(date.slice(0, 4)),
		month = $bindable(date.slice(5, 7))
	}: IProps = $props();
</script>

<div class="d-flex align-items-center">
	<small class="px-2 py-1 text-nowrap bg-transparent">{title}</small>
	<div class="d-flex align-items-center rounded-3">
		<button
			title="предыдущий месяц"
			class="btn btn-sm border-0 rounded-3 rounded-end-0 px-2"
			onclick={() =>
				(date = new Date(Number(year), Number(month) - 1, 1).toISOString().slice(0, 7))}
		>
			<i class="bi bi-chevron-left"></i>
		</button>
		<input
			class="form-control form-control-sm rounded-0 border-1 border-muted border-opacity-20 justify-content-center px-4 z-1"
			type="month"
			bind:value={date}
		/>
		<button
			title="текущий месяц"
			class="btn btn-sm border-0 rounded-0 px-2"
			onclick={() => (date = new Date().toISOString().slice(0, 7))}
		>
			<i class="bi bi-arrow-counterclockwise"></i>
		</button>
		<button
			title="следующий месяц"
			class="btn btn-sm border-0 rounded-3 px-2 rounded-start-0 justify-content-center"
			onclick={() =>
				(date = new Date(Number(year), Number(month) + 1, 1).toISOString().slice(0, 7))}
		>
			<i class="bi bi-chevron-right"></i>
		</button>
	</div>
</div>
