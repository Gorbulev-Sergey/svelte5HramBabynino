import adapter from '@sveltejs/adapter-node';
import { sveltekit } from '@sveltejs/kit/vite';
import { build, defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			compilerOptions: {
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true,
				experimental: { async: true }
			},
			adapter: adapter(),
			experimental: { remoteFunctions: true },
			outDir: 'build'
		})
	],
	server: {
		allowedHosts: [
			'hram-babynino.ru',
			'www.hram-babynino.ru',
			'babynino-hram.ru',
			'www.babynino-hram.ru',
			'hram.babynino.seric.ru',
			'www.hram.babynino.seric.ru',
			'localhost',
			'127.0.0.1'
		],
		port: 3000
	}
});
