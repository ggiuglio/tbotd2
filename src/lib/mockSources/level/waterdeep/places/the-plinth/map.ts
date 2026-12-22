import type { GameMap, MapObject, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// The Plinth, the towering temple of all the faiths in the Trades Ward: a vestibule with the front door south onto
// the street, and through an archway north, behind its own wall, the great nave. The Plinth itself, the pillar
// the tower stands on, rises in its middle; round the walls are the shrines of eight gods

const wall = (x1: number, y1: number, x2: number, y2: number, description: string): Wall => ({
	from: { x: x1, y: y1 },
	to: { x: x2, y: y2 },
	description
});

// A shrine against a wall: west and east ones stand upright, north ones lie along the wall
function shrine(id: string, x: number, y: number, along: 'ns' | 'ew', description: string, prayer: string): MapObject {
	return {
		id: `the-plinth-shrine-${id}`,
		center: { x, y },
		width: along === 'ns' ? 34 : 70,
		height: along === 'ns' ? 70 : 34,
		cover: 2,
		description,
		actions: [{ id: 'pray', label: 'Pray', result: prayer }]
	};
}

// The rooms and their floors, for the pencil background: scripts/waterdeep/places/draw-trades.mjs
export const rooms: (Rect & { floor: string })[] = [
	{ x: 300, y: 100, width: 1000, height: 900, floor: 'marble' },
	{ x: 700, y: 1000, width: 200, height: 40, floor: 'flagstones' },
	{ x: 600, y: 1040, width: 400, height: 260, floor: 'flagstones' }
];

export const marks = [
	{ kind: 'circle', x: 800, y: 500, r: 150 },
	{ kind: 'circle', x: 800, y: 500, r: 125 },
	{ kind: 'rug', x: 770, y: 620, width: 60, height: 360 }
];

export const map: GameMap = {
	width: 1600,
	height: 1400,
	walls: [
		// The nave
		wall(300, 100, 1300, 100, 'a wall of pale stone rising out of sight, stained glass of every faith high above'),
		wall(300, 100, 300, 1000, 'a wall of pale stone, banners of the gods hanging the height of ten men'),
		wall(1300, 100, 1300, 1000, 'a wall of pale stone, banners of the gods hanging the height of ten men'),
		wall(300, 1000, 700, 1000, 'a wall of pale stone carved with the names of donors'),
		wall(900, 1000, 1300, 1000, 'a wall of pale stone carved with the names of donors'),
		// The archway between the nave and the vestibule
		wall(700, 1000, 700, 1040, 'the side of a tall archway'),
		wall(900, 1000, 900, 1040, 'the side of a tall archway'),

		// The vestibule
		wall(600, 1040, 700, 1040, 'a wall of plain stone'),
		wall(900, 1040, 1000, 1040, 'a wall of plain stone'),
		wall(600, 1040, 600, 1300, 'a wall of plain stone hung with votive tablets'),
		wall(1000, 1040, 1000, 1300, 'a wall of plain stone hung with votive tablets'),
		wall(600, 1300, 760, 1300, 'the temple front, a carved relief of many hands raised together'),
		wall(840, 1300, 1000, 1300, 'the temple front, a carved relief of many hands raised together')
	],
	doors: [
		{
			id: 'the-plinth-exit',
			from: { x: 760, y: 1300 },
			to: { x: 840, y: 1300 },
			description: 'the bronze doors of the temple, never locked',
			state: 'closed',
			leadsTo: streetOf('the-plinth')
		}
	],
	backgrounds: [{ src: '/maps/waterdeep/places/the-plinth.svg', area: { x: 0, y: 0, width: 1600, height: 1400 } }],
	objects: [
		// The nave
		{
			id: 'the-plinth-great-plinth',
			center: { x: 800, y: 500 },
			radius: 90,
			cover: 4,
			description: 'the Plinth: a vast pillar of white stone, the whole tower of the temple resting on it',
			actions: [
				{
					id: 'look',
					label: 'Look up',
					result:
						'looks up along the pillar into the dark of the tower, where lamps hang at every floor, and far above a single window lets in a coin of daylight'
				}
			]
		},
		{ id: 'the-plinth-pillar-1', center: { x: 520, y: 260 }, radius: 25, cover: 4, description: 'a slender pillar holding up the gallery' },
		{ id: 'the-plinth-pillar-2', center: { x: 1080, y: 260 }, radius: 25, cover: 4, description: 'a slender pillar holding up the gallery' },
		{ id: 'the-plinth-pillar-3', center: { x: 520, y: 500 }, radius: 25, cover: 4, description: 'a slender pillar holding up the gallery' },
		{ id: 'the-plinth-pillar-4', center: { x: 1080, y: 500 }, radius: 25, cover: 4, description: 'a slender pillar holding up the gallery' },
		{ id: 'the-plinth-pillar-5', center: { x: 520, y: 740 }, radius: 25, cover: 4, description: 'a slender pillar holding up the gallery' },
		{ id: 'the-plinth-pillar-6', center: { x: 1080, y: 740 }, radius: 25, cover: 4, description: 'a slender pillar holding up the gallery' },
		{ id: 'the-plinth-pew-1', center: { x: 670, y: 720 }, width: 130, height: 24, cover: 1, description: 'a pew of plain wood' },
		{ id: 'the-plinth-pew-2', center: { x: 930, y: 720 }, width: 130, height: 24, cover: 1, description: 'a pew of plain wood' },
		{ id: 'the-plinth-pew-3', center: { x: 670, y: 820 }, width: 130, height: 24, cover: 1, description: 'a pew of plain wood' },
		{ id: 'the-plinth-pew-4', center: { x: 930, y: 820 }, width: 130, height: 24, cover: 1, description: 'a pew of plain wood' },

		// The shrines: west, east and north walls
		shrine(
			'lathander',
			320,
			260,
			'ns',
			'the shrine of Lathander, the Morninglord: a rose-gold sunburst over a bowl of fresh flowers',
			'feels warmth on their face, as of a sunrise'
		),
		shrine(
			'tymora',
			320,
			500,
			'ns',
			'the shrine of Tymora, Lady Luck: a silver coin as big as a shield, worn bright by touching hands',
			'touches the coin for luck. It is warm'
		),
		shrine(
			'tyr',
			320,
			740,
			'ns',
			'the shrine of Tyr, the Even-Handed: a warhammer laid across a scale, a blindfold over it',
			'kneels before the scale; the priests say Tyr hears every honest oath'
		),
		shrine(
			'selune',
			1280,
			260,
			'ns',
			'the shrine of Selûne, the Moonmaiden: a pale disc of moonstone ringed by seven stars',
			'feels calm settle over them like moonlight'
		),
		shrine(
			'oghma',
			1280,
			500,
			'ns',
			'the shrine of Oghma, the Lord of Knowledge: an open book of blank pages, a quill beside it',
			'writes a question in the blank book. When they look again, the page is blank'
		),
		shrine(
			'chauntea',
			1280,
			740,
			'ns',
			'the shrine of Chauntea, the Great Mother: a sheaf of wheat and a loaf of bread, fresh every morning',
			'smells bread and turned earth, and is no longer hungry'
		),
		shrine(
			'gond',
			620,
			120,
			'ew',
			'the shrine of Gond, the Wonderbringer: a great cogwheel of brass that turns by itself, slowly',
			'watches the cogwheel turn and suddenly understands how a lock works, for a moment'
		),
		shrine(
			'waukeen',
			980,
			120,
			'ew',
			'the shrine of Waukeen, the Merchant\'s Friend: a golden coin on a pillar of stacked ledgers, much visited in this ward',
			'leaves a copper on the ledgers, as every merchant of the Trades Ward does before a deal'
		),

		// The vestibule
		{
			id: 'the-plinth-font',
			center: { x: 800, y: 1140 },
			radius: 32,
			cover: 2,
			description: 'a font of holy water, blessed by every priest of the temple in turn',
			actions: [{ id: 'bless', label: 'Wet your brow', result: 'wets their brow. The water is cold, and smells faintly of every incense in the temple at once' }]
		},
		{
			id: 'the-plinth-offering-box',
			center: { x: 650, y: 1100 },
			width: 34,
			height: 28,
			cover: 1,
			description: 'an offering box of iron, its slot polished by coins',
			openable: true,
			locked: true,
			contents: [{ id: 'gold-coin', name: 'Gold Coin', type: 'miscellanea', quantity: 18, weight: 0.02 }]
		},
		{
			id: 'the-plinth-candle-rack',
			center: { x: 950, y: 1100 },
			width: 60,
			height: 24,
			cover: 1,
			description: 'a rack of votive candles, dozens of them burning'
		}
	]
};
