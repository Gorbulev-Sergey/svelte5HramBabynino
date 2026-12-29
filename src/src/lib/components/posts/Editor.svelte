<script lang="ts">
	import { Post, type IPost } from '#lib/models/Post.ts';
	import EditorControls from './EditorControls.svelte';

	interface IProps {
		post: IPost;
	}

	let { post = $bindable(Post()) }: IProps = $props();
	let showCode = $state(false);
</script>

<EditorControls
	_class="mb-1"
	codeOnClick={() => {
		showCode = !showCode;
	}}
	code={post.content ?? ''}
	onCodeFormated={(v) => (post.content = v)}
/>

{#if !showCode}
	<div
		class="p-2 rounded-3 border border-secondary mb-3 overflow-hidden"
		style="min-height: 20em;"
		contenteditable="true"
		bind:innerHTML={post.content}
	></div>
{:else}
	<textarea
		class="form-control rounded-3 border-secondary mb-3"
		style="min-height: 20em;"
		bind:value={post.content}></textarea>
{/if}
