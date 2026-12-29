<script lang="ts">
	import type { ITag } from '#lib/models/Tag.ts';
	import { db } from '#lib/settings/firebase.js';
	import { SETTINGS } from '#lib/settings/settings.svelte.ts';
	import { onValue, ref } from 'firebase/database';
	import { onMount } from 'svelte';

	let { children } = $props();

	onMount(async () => {
		onValue(ref(db, '/tags'), (s) =>
			(s.val() as ITag[]).forEach((t) => (SETTINGS.posts.showedPosts[t.name] = SETTINGS.posts.step))
		);
	});
</script>

{@render children?.()}
