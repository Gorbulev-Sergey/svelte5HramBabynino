<script lang="ts">
	import { SETTINGS } from '#lib/settings/settings.svelte';

	$effect.pre(() => {
		SETTINGS.theme.theme = localStorage.getItem('theme') ?? 'light';
		SETTINGS.theme.theme ? localStorage.getItem('theme') : localStorage.setItem('theme', 'light');

		let theme = document.querySelector('[data-bs-theme]');
		theme?.setAttribute('data-bs-theme', SETTINGS.theme.theme);
	});
</script>
