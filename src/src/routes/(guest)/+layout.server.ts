import type { IPost } from '#lib/models/Post.js';
import type { ITag } from '#lib/models/Tag.js';
import { db } from '#lib/settings/firebase.js';
import { get, ref } from 'firebase/database';

export async function load() {
	let posts: { [key: string]: IPost } = await (await get(ref(db, '/posts'))).val();
	let tags: ITag[] = await (await get(ref(db, '/tags'))).val();
	let banners: string[] = await (await get(ref(db, '/banners'))).val();
	return {
		posts: Object.entries(posts),
		tags: tags,
		banners: banners
	};
}
