import type { GameMap, Wall } from '$lib/engine/types';
import { streetOf } from '../waterdeep/places/place';

// Temporary hardcoded map, to be replaced by a real map source.
// An empty street between two rows of houses, shut at both ends. Two of the houses have a door that leads to another
// level: the inn (north) out to Waterdeep, by the Drunken Calf, the old manor (south) to the experiment.
// The other houses and the alleys between them are only walls: there is nothing behind them

const wall = (x1: number, y1: number, x2: number, y2: number, description: string): Wall => ({
	from: { x: x1, y: y1 },
	to: { x: x2, y: y2 },
	description
});

// The street runs west to east, 8 meters wide
const NORTH = 350;
const SOUTH = 550;

const alley = (x1: number, x2: number, y: number) =>
	wall(x1, y, x2, y, 'the mouth of a narrow alley, choked with broken crates and rubbish');

export const map: GameMap = {
	width: 1600,
	height: 900,
	walls: [
		// The ends of the street
		wall(100, NORTH, 100, SOUTH, 'the town gate, shut and barred for the night'),
		wall(1500, NORTH, 1500, SOUTH, 'a cart overturned across the street, its load of barrels spilled'),

		// The north side: the inn, a cobbler, a narrow house and a chandler
		alley(100, 150, NORTH),
		wall(150, NORTH, 300, NORTH, "the timbered front of the Stag's Rest inn, its sign creaking on a chain"),
		wall(380, NORTH, 500, NORTH, 'a window of the inn, warm light behind thick glass'),
		alley(500, 560, NORTH),
		wall(560, NORTH, 840, NORTH, "the shuttered front of a cobbler's shop, a wooden boot hanging over its door"),
		alley(840, 900, NORTH),
		wall(900, NORTH, 1140, NORTH, 'a tall, narrow house, every shutter closed'),
		alley(1140, 1200, NORTH),
		wall(1200, NORTH, 1450, NORTH, "a chandler's shop, its door bolted and the candles in the window grey with dust"),
		alley(1450, 1500, NORTH),

		// The south side: a bakery, the old manor and a smithy
		alley(100, 150, SOUTH),
		wall(150, SOUTH, 430, SOUTH, 'a bakery, its ovens cold and its window empty'),
		alley(430, 500, SOUTH),
		wall(500, SOUTH, 710, SOUTH, 'the grey stone front of an old manor, ivy grown over its windows'),
		wall(790, SOUTH, 1000, SOUTH, 'the grey stone front of an old manor, a worn coat of arms above a barred window'),
		alley(1000, 1060, SOUTH),
		wall(1060, SOUTH, 1450, SOUTH, 'a smithy, the forge dark and the anvil chained to its block'),
		alley(1450, 1500, SOUTH)
	],
	// Both lead to another level, see Door.leadsTo
	doors: [
		{
			id: 'inn-door',
			from: { x: 300, y: NORTH },
			to: { x: 380, y: NORTH },
			description: "a door through the Stag's Rest inn, out to the Southern Ward of Waterdeep",
			state: 'closed',
			// The tile of the city the Drunken Calf is on: the party comes out in front of it
			leadsTo: streetOf('drunken-calf')
		},
		{
			id: 'manor-door',
			from: { x: 710, y: SOUTH },
			to: { x: 790, y: SOUTH },
			description: 'the iron-bound door of the old manor',
			state: 'closed',
			leadsTo: 'experiment'
		}
	],
	// Drawn by scripts/draw-street.mjs to match the walls, doors and objects
	backgrounds: [{ src: '/maps/street.svg', area: { x: 0, y: 0, width: 1600, height: 900 } }],
	objects: [
		{
			id: 'street-well',
			center: { x: 850, y: 450 },
			radius: 32,
			cover: 4,
			description: 'a stone well with a bucket on a frayed rope',
			actions: [{ id: 'drink', label: 'Draw some water', result: 'hauls up the bucket and drinks: cold, with a taste of iron' }]
		},
		{
			id: 'street-barrel-1',
			center: { x: 430, y: 372 },
			radius: 16,
			cover: 2,
			description: 'an empty ale barrel left outside the inn'
		},
		{
			id: 'street-barrel-2',
			center: { x: 466, y: 370 },
			radius: 16,
			cover: 2,
			description: 'an ale barrel, rainwater pooled on its lid'
		},
		{
			id: 'street-trough',
			center: { x: 1280, y: 530 },
			width: 110,
			height: 28,
			cover: 1,
			description: "the smithy's quenching trough, the water black with scale"
		},
		{
			id: 'street-crate',
			center: { x: 1110, y: 528 },
			width: 34,
			height: 34,
			cover: 2,
			description: 'a crate of rusty horseshoes'
		}
	]
};
