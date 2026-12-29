<script lang="ts">
	interface IProps {
		title?: string;
		min: number;
		max: number;
		value: number;
		onDown?: () => void;
		onUp?: () => void;
		style?: string;
	}
	let {
		title = '',
		min = $bindable(0),
		max = $bindable(50),
		value = $bindable(10),
		onDown = () => {},
		onUp = () => {},
		style = 'width: 2.5em;'
	}: IProps = $props();
</script>

<div class="d-flex align-items-center gap-0 small">
	<div class="px-2">{title}</div>
	<div class="d-flex rounded-3">
		<button
			aria-label=""
			class="btn btn-xs rounded-0 rounded-start-3"
			onclick={() => {
				value > min ? value-- : value;
				onDown();
			}}
		>
			<i class="fa-solid fa-angle-left"></i>
		</button>
		<input
			class="form-control form-control-sm rounded-0 border-0 text-center px-1 py-0 no-buttons"
			{style}
			type="number"
			bind:value
		/>
		<button
			aria-label=""
			class="btn btn-xs rounded-0 rounded-end-3"
			onclick={() => {
				value < max ? value++ : value;
				onUp();
			}}
		>
			<i class="fa-solid fa-angle-right"></i>
		</button>
	</div>
</div>

<style>
	.no-buttons::-webkit-inner-spin-button,
	.no-buttons::-webkit-outer-spin-button {
		-webkit-appearance: none;
		margin: 0;
	}
	.no-buttons {
		-moz-appearance: textfield;
	}
</style>
