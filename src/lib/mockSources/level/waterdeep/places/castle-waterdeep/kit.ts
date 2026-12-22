import type { Character, Door, GameMap, Inventory, Item, MapObject, Point, Rect, Topic, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// What the maps of the places of the Castle Ward are built from, shared by their folders: rooms drawn as boxes of
// walls with gaps for the doors, furniture that remembers how it looks, and the townsfolk and guards in them.
// Each place's map.ts exports a Plan as well as its map: scripts/waterdeep/places/draw-castle.mjs draws the pencil
// background from it, so the picture always lines up with the walls and objects

// The floor of a room, as drawn
export type Floor = 'boards' | 'flagstones' | 'marble' | 'cobbles' | 'grass' | 'tiles';

// How a piece of furniture is drawn
export type Look =
	| 'table'
	| 'roundTable'
	| 'counter'
	| 'bench'
	| 'stool'
	| 'barrel'
	| 'crate'
	| 'chest'
	| 'shelf'
	| 'bookcase'
	| 'cabinet'
	| 'desk'
	| 'altar'
	| 'column'
	| 'well'
	| 'statue'
	| 'fountain'
	| 'brazier'
	| 'hearth'
	| 'throne'
	| 'lectern'
	| 'rack'
	| 'display'
	| 'mapTable'
	| 'bed'
	| 'tree'
	| 'pew'
	| 'stairs'
	| 'oven';

// Drawn on the floor only, under everything: nothing to bump into
export type Decor = Rect & { look: 'rug' | 'sunburst' | 'mosaic' | 'runes' | 'path' };

export type Room = Rect & { floor: Floor };
export type Furnishing = MapObject & { look: Look };

export type Plan = {
	id: string;
	width: number;
	height: number;
	rooms: Room[];
	// Floors that are not boxes, drawn over the rooms: a list of points around each, e.g. a round tower
	shapes?: { floor: Floor; points: Point[] }[];
	decor?: Decor[];
	walls: Wall[];
	doors: Door[];
	objects: Furnishing[];
	seed: number;
};

export const wall = (x1: number, y1: number, x2: number, y2: number, description: string): Wall => ({
	from: { x: x1, y: y1 },
	to: { x: x2, y: y2 },
	description
});

// A gap in a side of a box, from one x (north and south sides) or y (east and west) to another
export type Gap = { side: 'n' | 's' | 'e' | 'w'; from: number; to: number };

// The four walls around a box, broken where the gaps are. The description may differ by side
export function box(
	x: number,
	y: number,
	width: number,
	height: number,
	description: string | Partial<Record<Gap['side'], string>> & { other: string },
	gaps: Gap[] = []
): Wall[] {
	const describe = (side: Gap['side']) => (typeof description === 'string' ? description : (description[side] ?? description.other));
	const sides: [Gap['side'], number, number, number, boolean][] = [
		['n', x, x + width, y, true],
		['s', x, x + width, y + height, true],
		['w', y, y + height, x, false],
		['e', y, y + height, x + width, false]
	];
	const walls: Wall[] = [];
	for (const [side, from, to, at, across] of sides) {
		const cuts = gaps.filter((g) => g.side === side).sort((a, b) => a.from - b.from);
		let start = from;
		for (const cut of [...cuts, { from: to, to }]) {
			if (cut.from > start) {
				walls.push(across ? wall(start, at, cut.from, at, describe(side)) : wall(at, start, at, cut.from, describe(side)));
			}
			start = cut.to;
		}
	}
	return walls;
}

// The door back out to the street the place stands on: closed, and entered rather than opened
export function frontDoor(placeId: string, from: Point, to: Point, description: string): Door {
	return { id: `${placeId}-exit`, from, to, description, state: 'closed', leadsTo: streetOf(placeId) };
}

type Extra = Partial<Omit<MapObject, 'id' | 'description' | 'cover'>>;

// A box of furniture centered on (x, y)
export function piece(look: Look, id: string, x: number, y: number, width: number, height: number, cover: MapObject['cover'], description: string, extra: Extra = {}): Furnishing {
	return { look, id, center: { x, y }, width, height, cover, description, ...extra } as Furnishing;
}

// A round one
export function roundPiece(look: Look, id: string, x: number, y: number, radius: number, cover: MapObject['cover'], description: string, extra: Extra = {}): Furnishing {
	return { look, id, center: { x, y }, radius, cover, description, ...extra } as Furnishing;
}

// The map the game plays on, with the picture drawn from the plan under it
export function toMap(plan: Plan): GameMap {
	return {
		width: plan.width,
		height: plan.height,
		walls: plan.walls,
		doors: plan.doors,
		objects: plan.objects.map(({ look: _look, ...object }) => object),
		backgrounds: [{ src: `/maps/waterdeep/places/${plan.id}.svg`, area: { x: 0, y: 0, width: plan.width, height: plan.height } }]
	};
}

// A row of spots for the party, 45 px apart
export function spots(x: number, y: number, count: number, dx: number, dy: number): Point[] {
	return Array.from({ length: count }, (_, i) => ({ x: x + i * dx, y: y + i * dy }));
}

// --- The people

type Person = {
	id: string;
	name: string;
	description: string;
	position: Point;
	topics: Topic[];
	gender?: Character['gender'];
	race?: string;
	class?: string;
	token?: string;
	mood?: Character['mood'];
	inventory?: Inventory;
	gold?: number;
	routine?: Character['routine'];
};

// Shopkeepers, staff, priests and patrons: not fighters
export function townsfolk(person: Person, abilities: Partial<Character['abilities']> = {}): Character {
	return {
		type: 'PNG',
		size: 'medium',
		level: 1,
		abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10, ...abilities },
		hp: { current: 4, max: 4 },
		baseMovement: 9,
		mood: 'neutral',
		gold: 10,
		inventory: { equipped: {}, carried: [] },
		...person
	};
}

// The city guard and the Watch: spear and chain mail, friendly enough to those who keep the peace
export function guard(person: Person): Character {
	return {
		type: 'PNG',
		size: 'medium',
		level: 2,
		class: 'warrior',
		abilities: { str: 14, dex: 12, con: 12, int: 10, wis: 10, cha: 10 },
		hp: { current: 12, max: 12 },
		baseMovement: 9,
		mood: 'neutral',
		gold: 5,
		inventory: { equipped: { rightHand: SPEAR, body: CHAIN_MAIL }, carried: [] },
		...person
	};
}

export const SPEAR: Item = { id: 'spear', name: 'Spear', type: 'weapon', quantity: 1, weight: 3, damage: { count: 1, sides: 6 }, strike: 'poke' };
export const CHAIN_MAIL: Item = { id: 'chain-mail', name: 'Chain Mail', type: 'armor', quantity: 1, weight: 55, armor: 'chainMail' };
export const CLUB: Item = { id: 'club', name: 'Club', type: 'weapon', quantity: 1, weight: 2, damage: { count: 1, sides: 4 }, strike: 'smash' };
export const DAGGER: Item = { id: 'dagger', name: 'Dagger', type: 'weapon', quantity: 1, weight: 1, damage: { count: 1, sides: 4 }, strike: 'slash' };

// Things to sell, at a price
export const forSale = (item: Item, price: number, quantity = item.quantity): Item => ({ ...item, quantity, forSale: true, price });
export const misc = (id: string, name: string, weight: number, quantity = 1): Item => ({ id, name, type: 'miscellanea', quantity, weight });
export const healingPotion = (quantity: number): Item => misc('healing-potion', 'Potion of Healing', 0.5, quantity);
export const goldCoins = (quantity: number): Item => misc('gold-coin', 'Gold Coin', 0.02, quantity);
