import { characterRadius } from './characters';
import type { Background, Character, GameMap } from './types';

// The most pixels the map is drawn with. Phones run out of memory with a large map at full size (a tile of Waterdeep
// is 26 million pixels, over 100 MB, and Safari refuses a canvas over 16.7 million), so on a touch screen the map is
// drawn smaller and shown stretched; elsewhere it is drawn at full size
const MAX_PIXELS_TOUCH = 4_000_000;

// How many pixels of the canvas there are for each unit of the map, at most 1, see MAX_PIXELS_TOUCH.
// The background pictures are drawn at the same resolution
export function mapResolution(map: GameMap): number {
	const touch = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
	if (!touch) return 1;
	return Math.min(1, Math.sqrt(MAX_PIXELS_TOUCH / (map.width * map.height)));
}

// The pictures ready to draw on the map, by source and size. Each is drawn once at the size it is shown at
// and kept, so a frame only copies pixels: redrawing a vector picture every frame is slow
const pictures = new Map<string, HTMLCanvasElement>();
const loading = new Map<string, Promise<void>>();
// The keys of the pictures that are backgrounds, to let them go when the map changes
const backgroundKeys = new Set<string>();

type Picture = { src: string; width: number; height: number };

function key({ src, width, height }: Picture): string {
	return `${src}@${width}x${height}`;
}

function backgroundPicture({ src, area }: Background, resolution: number): Picture {
	return { src, width: Math.round(area.width * resolution), height: Math.round(area.height * resolution) };
}

// A token fills the character's circle
function tokenPicture(character: Character): Picture | undefined {
	if (!character.token) return undefined;
	const size = Math.round(2 * characterRadius(character));
	return { src: character.token, width: size, height: size };
}

// The picture of the background at the resolution, or undefined until it is loaded, see loadPictures()
export function background(background: Background, resolution: number): HTMLCanvasElement | undefined {
	return pictures.get(key(backgroundPicture(background, resolution)));
}

// The picture of the character's token, or undefined without one or until it is loaded, see loadPictures()
export function token(character: Character): HTMLCanvasElement | undefined {
	const picture = tokenPicture(character);
	return picture && pictures.get(key(picture));
}

// Fetches the backgrounds, at the resolution, and tokens not loaded yet, and calls back as each becomes ready to draw.
// A picture that fails to load is left out. The backgrounds of other maps are let go: each is a picture as large as
// its map, and keeping those of every level visited runs a phone out of memory
export function loadPictures(backgrounds: Background[], resolution: number, characters: Character[], onLoad: () => void) {
	const wantedBackgrounds = backgrounds.map((b) => backgroundPicture(b, resolution));
	const keep = new Set(wantedBackgrounds.map(key));
	for (const id of backgroundKeys) {
		if (keep.has(id)) continue;
		// Emptied as well: Safari is slow to give back the memory of a canvas that is only dropped
		const canvas = pictures.get(id);
		if (canvas) canvas.width = canvas.height = 0;
		pictures.delete(id);
		loading.delete(id);
		backgroundKeys.delete(id);
	}
	for (const id of keep) backgroundKeys.add(id);
	const wanted = [...wantedBackgrounds, ...characters.map(tokenPicture)];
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
			// Let go while it was loading
			if (loading.get(id) !== promise) return resolve();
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
