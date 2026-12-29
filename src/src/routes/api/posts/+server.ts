import { get, ref } from 'firebase/database';
import { db } from '#lib/settings/firebase.js';

async function getPosts() {
	let data = await get(ref(db, '/posts'));
	return await data.val();
}

export async function GET({ request }) {
	return await getPosts();
}
