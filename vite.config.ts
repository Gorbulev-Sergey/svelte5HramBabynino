import adapter from '@sveltejs/adapter-node';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			preprocess: vitePreprocess(),
			compilerOptions: {
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true,
				experimental: { async: true }
			},
			adapter: adapter(),
			experimental: { remoteFunctions: true }
		})
	],
	server: {
		allowedHosts: [
			'hram-babynino.ru',
			'www.hram-babynino.ru',
			'babynino-hram.ru',
			'www.babynino-hram.ru',
			'hram.babynino.seric.ru',
			'www.hram.babynino.seric.ru'
		],
		port: 3000
	}
});
