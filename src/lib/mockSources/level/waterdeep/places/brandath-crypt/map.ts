import type { GameMap, Item, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// The Brandath Crypt, in the City of the Dead: a small mausoleum behind the front door (south, back to the park),
// and beyond its inner door a crypt in a space of its own: a long hall north, with a chamber either side of it,
// each behind its own wall. The founder lies in the east chamber

const wall = (x1: number, y1: number, x2: number, y2: number, description: string): Wall => ({
	from: { x: x1, y: y1 },
	to: { x: x2, y: y2 },
	description
});

const gold = (quantity: number): Item => ({ id: 'gold-coin', name: 'Gold Coin', type: 'miscellanea', quantity, weight: 0.02 });

// What the floor of each room is, for its sketch (scripts/waterdeep/places/draw-southern.mjs)
export type Floor = Rect & { floor: 'boards' | 'flagstones' | 'marble' | 'tiles' };
export const floors: Floor[] = [
	{ x: 300, y: 100, width: 400, height: 510, floor: 'flagstones' },
	{ x: 100, y: 200, width: 160, height: 250, floor: 'flagstones' },
	{ x: 740, y: 200, width: 160, height: 250, floor: 'flagstones' },
	{ x: 350, y: 650, width: 300, height: 200, floor: 'marble' },
	{ x: 460, y: 610, width: 80, height: 40, floor: 'flagstones' },
	{ x: 260, y: 290, width: 40, height: 70, floor: 'flagstones' },
	{ x: 700, y: 290, width: 40, height: 70, floor: 'flagstones' }
];
export const outside = 'grass';

const sarcophagus = (id: string, x: number, y: number, description: string) => ({
	id: `brandath-crypt-sarcophagus-${id}`,
	center: { x, y },
	width: 50,
	height: 100,
	cover: 3 as const,
	description
});

export const map: GameMap = {
	width: 1000,
	height: 950,
	walls: [
		// The hall
		wall(300, 100, 700, 100, 'a wall of dark stone carved with ships under sail'),
		wall(300, 100, 300, 290, 'a dark stone wall, cold and faintly damp, smelling of the sea'),
		wall(300, 360, 300, 610, 'a dark stone wall, cold and faintly damp, smelling of the sea'),
		wall(700, 100, 700, 290, 'a dark stone wall, cold and faintly damp, smelling of the sea'),
		wall(700, 360, 700, 610, 'a dark stone wall, cold and faintly damp, smelling of the sea'),
		wall(300, 610, 460, 610, 'a dark stone wall: "The sea gave, the sea took"'),
		wall(540, 610, 700, 610, 'a dark stone wall: "The sea gave, the sea took"'),
		wall(460, 610, 460, 650, 'the jamb of the inner door'),
		wall(540, 610, 540, 650, 'the jamb of the inner door'),

		// The west chamber, and the way into it
		wall(260, 290, 300, 290, 'the jamb of a low doorway'),
		wall(260, 360, 300, 360, 'the jamb of a low doorway'),
		wall(100, 200, 260, 200, 'a dark stone wall'),
		wall(100, 200, 100, 450, 'a dark stone wall'),
		wall(100, 450, 260, 450, 'a dark stone wall'),
		wall(260, 200, 260, 290, 'a dark stone wall'),
		wall(260, 360, 260, 450, 'a dark stone wall'),

		// The east chamber, and the way into it
		wall(700, 290, 740, 290, 'the jamb of a low doorway'),
		wall(700, 360, 740, 360, 'the jamb of a low doorway'),
		wall(740, 200, 900, 200, 'a dark stone wall, a ship\'s anchor set into it'),
		wall(900, 200, 900, 450, 'a dark stone wall'),
		wall(740, 450, 900, 450, 'a dark stone wall'),
		wall(740, 200, 740, 290, 'a dark stone wall'),
		wall(740, 360, 740, 450, 'a dark stone wall'),

		// The mausoleum
		wall(350, 650, 460, 650, 'a white marble wall'),
		wall(540, 650, 650, 650, 'a white marble wall'),
		wall(350, 650, 350, 850, 'a white marble wall carved with waves'),
		wall(650, 650, 650, 850, 'a white marble wall carved with waves'),
		wall(350, 850, 460, 850, 'a white marble wall'),
		wall(540, 850, 650, 850, 'a white marble wall')
	],
	doors: [
		{
			id: 'brandath-crypt-exit',
			from: { x: 460, y: 850 },
			to: { x: 540, y: 850 },
			description: 'the front door of the mausoleum, a ship carved on it, out to the park',
			state: 'closed',
			leadsTo: streetOf('brandath-crypt')
		},
		{
			id: 'brandath-crypt-inner-door',
			from: { x: 460, y: 650 },
			to: { x: 540, y: 650 },
			description: 'the inner door, open on a hall that cannot fit inside the mausoleum',
			state: 'open'
		},
		{
			id: 'brandath-crypt-west-door',
			from: { x: 260, y: 290 },
			to: { x: 260, y: 360 },
			description: 'a low stone door, pushed open',
			state: 'open'
		},
		{
			id: 'brandath-crypt-east-door',
			from: { x: 740, y: 290 },
			to: { x: 740, y: 360 },
			description: 'a low stone door carved with an anchor, ajar',
			state: 'open'
		}
	],
	backgrounds: [{ src: '/maps/waterdeep/places/brandath-crypt.svg', area: { x: 0, y: 0, width: 1000, height: 950 } }],
	objects: [
		// The mausoleum
		{ id: 'brandath-crypt-urn-1', center: { x: 385, y: 690 }, radius: 14, cover: 1, description: 'a marble urn, its flowers dry' },
		{ id: 'brandath-crypt-urn-2', center: { x: 615, y: 690 }, radius: 14, cover: 1, description: 'a marble urn, its flowers dry' },

		// The hall
		{
			id: 'brandath-crypt-figurehead',
			center: { x: 500, y: 200 },
			radius: 30,
			cover: 4,
			description: 'a ship\'s figurehead of a woman with a lantern, set upright on a plinth like a statue',
			actions: [{ id: 'touch', label: 'Touch the lantern', result: 'touches the carved lantern: it is warm, as if it still burned' }]
		},
		sarcophagus('1', 360, 190, 'a sarcophagus of dark stone: "Halvard Brandath, lost off the Moonshaes"; it is empty, only a cloak inside'),
		sarcophagus('2', 640, 190, 'a sarcophagus of dark stone: "Merra Brandath, shipwright"'),
		sarcophagus('3', 360, 500, 'a sarcophagus of dark stone: "Osric Brandath, captain"'),
		{
			...sarcophagus('4', 640, 500, 'a sarcophagus of dark stone: "Dunstan Brandath, merchant", its lid a little askew'),
			secret: { dc: 13, description: 'a pouch of coins pushed into the gap under the lid, an offering', items: [gold(6)] }
		},

		// The west chamber
		sarcophagus('5', 160, 325, 'a small sarcophagus of dark stone, a child\'s'),
		{ id: 'brandath-crypt-urn-3', center: { x: 225, y: 420 }, radius: 12, cover: 1, description: 'a small urn of ashes' },

		// The east chamber: the founder
		{
			id: 'brandath-crypt-founder',
			center: { x: 840, y: 325 },
			width: 60,
			height: 120,
			cover: 3,
			description: 'the founder\'s sarcophagus, a ship\'s captain carved on the lid with a sextant in his hands; it is locked with a brass lock',
			openable: true,
			locked: true,
			contents: [
				gold(20),
				{ id: 'brandath-sextant', name: 'Brass Sextant', type: 'miscellanea', quantity: 1, weight: 2, price: 60 }
			]
		}
	]
};
