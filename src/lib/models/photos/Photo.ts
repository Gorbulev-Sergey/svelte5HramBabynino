export interface IPhoto {
	title?: string;
	url?: string;
}

export function Photo(title = '', url = ''): IPhoto {
	return {
		title,
		url
	};
}
export interface IEXIF {
	CreateDate?: Date;
	Model?: string;
	LensModel?: string;
	ImageWidth?: number;
	ImageHeight?: number;
	FocalLength?: number;
	ISO?: number;
	ExposureTime?: number;
	WhiteBalance?: string;
}
