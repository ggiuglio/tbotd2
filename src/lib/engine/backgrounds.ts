import type { Background } from './types';

// The pictures ready to draw, by source and size. Each is drawn once at the size of its area
// and kept, so a frame only copies pixels: redrawing a vector picture every frame is slow
const pictures = new Map<string, HTMLCanvasElement>();
const loading = new Map<string, Promise<void>>();

function key({ src, area }: Background): string {
	return `${src}@${area.width}x${area.height}`;
}

// The picture of the background, or undefined until it is loaded, see loadBackground()
export function backgroundPicture(background: Background): HTMLCanvasElement | undefined {
	return pictures.get(key(background));
}

// Fetches the picture; resolves when it is ready to draw. A picture that fails to load is left out
export function loadBackground(background: Background): Promise<void> {
	const id = key(background);
	let promise = loading.get(id);
	if (!promise) {
		promise = new Promise<void>((resolve, reject) => {
			const image = new Image();
			image.onload = () => {
				const picture = document.createElement('canvas');
				picture.width = background.area.width;
				picture.height = background.area.height;
				picture.getContext('2d')?.drawImage(image, 0, 0, picture.width, picture.height);
				pictures.set(id, picture);
				resolve();
			};
			image.onerror = () => reject(new Error(`Cannot load the background ${background.src}`));
			image.src = background.src;
		});
		loading.set(id, promise);
	}
	return promise;
}
