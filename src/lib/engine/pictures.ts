import { characterRadius } from './characters';
import type { Background, Character } from './types';

// The pictures ready to draw on the map, by source and size. Each is drawn once at the size it is shown at
// and kept, so a frame only copies pixels: redrawing a vector picture every frame is slow
const pictures = new Map<string, HTMLCanvasElement>();
const loading = new Map<string, Promise<void>>();

type Picture = { src: string; width: number; height: number };

function key({ src, width, height }: Picture): string {
	return `${src}@${width}x${height}`;
}

function backgroundPicture({ src, area }: Background): Picture {
	return { src, width: area.width, height: area.height };
}

// A token fills the character's circle
function tokenPicture(character: Character): Picture | undefined {
	if (!character.token) return undefined;
	const size = Math.round(2 * characterRadius(character));
	return { src: character.token, width: size, height: size };
}

// The picture of the background, or undefined until it is loaded, see loadPictures()
export function background(background: Background): HTMLCanvasElement | undefined {
	return pictures.get(key(backgroundPicture(background)));
}

// The picture of the character's token, or undefined without one or until it is loaded, see loadPictures()
export function token(character: Character): HTMLCanvasElement | undefined {
	const picture = tokenPicture(character);
	return picture && pictures.get(key(picture));
}

// Fetches the backgrounds and tokens not loaded yet, and calls back as each becomes ready to draw.
// A picture that fails to load is left out
export function loadPictures(backgrounds: Background[], characters: Character[], onLoad: () => void) {
	const wanted = [...backgrounds.map(backgroundPicture), ...characters.map(tokenPicture)];
	for (const picture of wanted) {
		if (!picture || pictures.has(key(picture)) || loading.has(key(picture))) continue;
		load(picture).then(onLoad, (error) => console.error(error));
	}
}

function load(picture: Picture): Promise<void> {
	const id = key(picture);
	const promise = new Promise<void>((resolve, reject) => {
		const image = new Image();
		image.onload = () => {
			const canvas = document.createElement('canvas');
			canvas.width = picture.width;
			canvas.height = picture.height;
			canvas.getContext('2d')?.drawImage(image, 0, 0, picture.width, picture.height);
			pictures.set(id, canvas);
			resolve();
		};
		image.onerror = () => reject(new Error(`Cannot load the picture ${picture.src}`));
		image.src = picture.src;
	});
	loading.set(id, promise);
	return promise;
}
