import type { GameMap, Item, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// The Cassalanter Crypt, in the City of the Dead: a small mausoleum behind the front door (south, back to the park),
// and beyond its inner door, behind a wall of its own, a crypt far bigger than the mausoleum could hold, folded
// into a space of its own: a long stone hall of burial niches and sarcophagi, the family shrine at its north end

const wall = (x1: number, y1: number, x2: number, y2: number, description: string): Wall => ({
	from: { x: x1, y: y1 },
	to: { x: x2, y: y2 },
	description
});

const gold = (quantity: number): Item => ({ id: 'gold-coin', name: 'Gold Coin', type: 'miscellanea', quantity, weight: 0.02 });

// What the floor of each room is, for its sketch (scripts/waterdeep/places/draw-southern.mjs)
export type Floor = Rect & { floor: 'boards' | 'flagstones' | 'marble' | 'tiles' };
export const floors: Floor[] = [
	{ x: 100, y: 100, width: 800, height: 460, floor: 'flagstones' },
	{ x: 350, y: 600, width: 300, height: 250, floor: 'marble' },
	{ x: 460, y: 560, width: 80, height: 40, floor: 'flagstones' }
];
export const outside = 'grass';

// A burial niche in the north wall of the crypt, its slab carved with a name
const niche = (n: number, x: number, name: string) => ({
	id: `cassalanter-crypt-niche-${n}`,
	center: { x, y: 114 },
	width: 50,
	height: 24,
	cover: 0 as const,
	description: `a burial niche sealed with a slab: "${name} Cassalanter"`
});

const sarcophagus = (id: string, x: number, y: number, description: string) => ({
	id: `cassalanter-crypt-sarcophagus-${id}`,
	center: { x, y },
	width: 60,
	height: 120,
	cover: 3 as const,
	description
});

export const map: GameMap = {
	width: 1000,
	height: 950,
	walls: [
		// The crypt beyond the inner door
		wall(100, 100, 900, 100, 'a wall of grey stone set with burial niches'),
		wall(100, 100, 100, 560, 'a grey stone wall: it gives off no echo at all'),
		wall(900, 100, 900, 560, 'a grey stone wall: it gives off no echo at all'),
		wall(100, 560, 460, 560, 'a grey stone wall carved with the Cassalanter arms, a winged horse'),
		wall(540, 560, 900, 560, 'a grey stone wall carved with the Cassalanter arms, a winged horse'),
		wall(460, 560, 460, 600, 'the jamb of the inner door, where the stone seems to shimmer'),
		wall(540, 560, 540, 600, 'the jamb of the inner door, where the stone seems to shimmer'),

		// The mausoleum
		wall(350, 600, 460, 600, 'a white marble wall'),
		wall(540, 600, 650, 600, 'a white marble wall'),
		wall(350, 600, 350, 850, 'a white marble wall, a stained-glass window of a winged horse'),
		wall(650, 600, 650, 850, 'a white marble wall, a stained-glass window of a winged horse'),
		wall(350, 850, 460, 850, 'a white marble wall'),
		wall(540, 850, 650, 850, 'a white marble wall')
	],
	doors: [
		{
			id: 'cassalanter-crypt-exit',
			from: { x: 460, y: 850 },
			to: { x: 540, y: 850 },
			description: 'the marble front door of the mausoleum, out to the park',
			state: 'closed',
			leadsTo: streetOf('cassalanter-crypt')
		},
		{
			id: 'cassalanter-crypt-inner-door',
			from: { x: 460, y: 600 },
			to: { x: 540, y: 600 },
			description: 'the inner door, open on a hall that is far too big for the mausoleum',
			state: 'open'
		}
	],
	backgrounds: [{ src: '/maps/waterdeep/places/cassalanter-crypt.svg', area: { x: 0, y: 0, width: 1000, height: 950 } }],
	objects: [
		// The mausoleum
		{ id: 'cassalanter-crypt-urn-1', center: { x: 385, y: 640 }, radius: 14, cover: 1, description: 'a marble urn of white lilies, fresh' },
		{ id: 'cassalanter-crypt-urn-2', center: { x: 615, y: 640 }, radius: 14, cover: 1, description: 'a marble urn of white lilies, fresh' },
		{
			id: 'cassalanter-crypt-bench',
			center: { x: 380, y: 760 },
			width: 30,
			height: 100,
			cover: 1,
			description: 'a marble bench for mourners'
		},

		// The crypt
		niche(1, 180, 'Aldon'),
		niche(2, 280, 'Thessaly'),
		niche(3, 380, 'Mirion'),
		niche(4, 620, 'Corwin'),
		niche(5, 720, 'Ysolde'),
		niche(6, 820, 'Bram'),
		{
			id: 'cassalanter-crypt-shrine',
			center: { x: 500, y: 200 },
			width: 120,
			height: 50,
			cover: 3,
			description: 'the family shrine, a marble table with a gilded winged horse and a ledger of the dead',
			secret: {
				dc: 15,
				description:
					'under the shrine, scratched small into the stone, a three-pointed sigil, and in a hollow behind it a folded parchment signed in red',
				items: [{ id: 'infernal-contract', name: 'Parchment Signed in Red', type: 'miscellanea', quantity: 1, weight: 0, price: 5 }]
			}
		},
		sarcophagus('1', 220, 320, 'a sarcophagus of grey stone, a knight carved on the lid'),
		sarcophagus('2', 380, 320, 'a sarcophagus of grey stone, a lady with a book carved on the lid'),
		sarcophagus('3', 620, 320, 'a sarcophagus of grey stone, a child with a dove carved on the lid'),
		{
			...sarcophagus('4', 780, 320, 'the sarcophagus of the founder of the house, banded with gilded iron and locked'),
			openable: true,
			locked: true,
			contents: [gold(15), { id: 'silver-ring', name: 'Signet of the Winged Horse', type: 'ring', quantity: 1, weight: 0, price: 40 }]
		},
		{
			id: 'cassalanter-crypt-lamp',
			center: { x: 500, y: 460 },
			radius: 16,
			cover: 1,
			description: 'a bronze lamp on a stand that burns with no oil, a cold blue flame'
		}
	]
};
