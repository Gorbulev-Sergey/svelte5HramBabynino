<script>
	import Theme from '#lib/components/Theme.svelte';
	import { Toaster } from '@gorbulevsv/toaster';
	import 'bootstrap/dist/css/bootstrap.min.css';
	// import '@fortawesome/fontawesome-free/css/all.min.css';

	let { children } = $props();
</script>

<Theme />

{@render children?.()}

<Toaster />

<style>
	:global(html) {
		/* Для плавного скролла к якорям */
		scroll-behavior: smooth;
	}
	:global(.great-vibes-regular) {
		font-family: 'Great Vibes', cursive;
		font-size: 1.4em;
		line-height: 1em;
	}
</style>
