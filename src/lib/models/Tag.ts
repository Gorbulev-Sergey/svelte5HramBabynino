export interface ITag {
	name: string;
	description: string;
	image?: string | null;
	content?: string | null;
	postUID?: string | null;
}

export function Tag(
	name = '',
	description = '',
	image = null,
	content = null,
	postUID = null
): ITag {
	return {
		name,
		description,
		image,
		content,
		postUID
	};
}
