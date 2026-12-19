import type { Character, Item, Point } from '$lib/engine/types';

const ID = 'grinning-lion';

// Townsfolk unless told otherwise: no fighters
const person = (fields: Pick<Character, 'id' | 'name' | 'description' | 'position' | 'topics'> & Partial<Character>): Character => ({
	type: 'PNG',
	size: 'medium',
	level: 1,
	abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
	hp: { current: 4, max: 4 },
	baseMovement: 9,
	inventory: { equipped: {}, carried: [] },
	gold: 5,
	mood: 'neutral',
	...fields,
	id: `${ID}-${fields.id}`
});

const forSale = (id: string, name: string, quantity: number, weight: number, price: number): Item => ({
	id,
	name,
	type: 'miscellanea',
	quantity,
	weight,
	forSale: true,
	price
});

export const npcs: Character[] = [
	// Behind the bar
	person({
		id: 'keeper',
		token: '/tokens/innkeeper.svg',
		name: 'Hesta Varr',
		description: 'a broad, grey-haired woman with a laugh that fills the room and a ledger tucked under one arm',
		race: 'human',
		gender: 'female',
		position: { x: 760, y: 300 },
		gold: 90,
		mood: 'friendly',
		inventory: {
			equipped: {},
			carried: [
				{
					id: 'club',
					name: 'Club',
					type: 'weapon',
					quantity: 1,
					weight: 2,
					damage: { count: 1, sides: 4 },
					strike: 'smash'
				},
				forSale('ale', 'Mug of Ale', 12, 1, 1),
				forSale('wine', 'Glass of Tethyrian Wine', 6, 1, 2),
				forSale('hot-meal', 'Bowl of Mutton Stew', 6, 1, 1),
				forSale('rations', 'Rations', 6, 2, 2),
				forSale('torch', 'Torch', 4, 1, 1),
				forSale('lantern', 'Hooded Lantern', 1, 2, 5)
			]
		},
		topics: [
			{
				id: 'place',
				question: 'Why the Grinning Lion?',
				answer:
					'The mason who carved the mantel was paid in ale, and by the end of the job the lion was grinning as wide as he was. We kept him. Ale, wine, a hot stew, and nobody brawls in my house.'
			},
			{
				id: 'ward',
				question: 'What is the North Ward like?',
				answer:
					'Quiet, and it likes it that way. Old families in limestone houses, merchants who would like to be old families, trees along the streets and the Watch along with them. Trouble here is whispered, not shouted.'
			},
			{
				id: 'rumour',
				question: 'Heard any news?',
				answer:
					'The Cassalanters are paying for a feast for the poor at the end of the month, the whole city is invited. Generous folk. Some say too generous, but nobody says it loudly.'
			},
			{
				id: 'temple',
				question: 'Where can we find a priest?',
				answer:
					'Holyhands House, a few streets away: every god has a shrine in there and somebody to tend it. For real hurts, the Hospice of St. Laupsenn, down at the south end of the ward.'
			}
		]
	}),

	person({
		id: 'server',
		name: 'Pell',
		description: 'a quick young halfling with a tray of tankards balanced on one hand',
		race: 'halfling',
		gender: 'male',
		position: { x: 560, y: 300 },
		abilities: { str: 8, dex: 14, con: 10, int: 10, wis: 10, cha: 12 },
		baseMovement: 7,
		gold: 6,
		topics: [
			{
				id: 'gaming',
				question: 'What goes on in the back room?',
				answer: 'Cards and dice, most nights. Three-Dragon Ante, mainly. Hesta takes a copper a hand and keeps the peace.'
			},
			{
				id: 'trollskull',
				question: 'Know anything about Trollskull Tavern?',
				answer: 'The haunted one in Trollskull Alley? Somebody is fixing it up. My cousin says the ghost there tidies. I wish ours did.'
			}
		]
	}),

	person({
		id: 'old-hand',
		name: 'Old Bram Tallow',
		description: 'a white-bearded man with a scarred face and a wooden leg, nursing a mug by the window',
		race: 'human',
		gender: 'male',
		position: { x: 360, y: 310 },
		abilities: { str: 11, dex: 8, con: 11, int: 10, wis: 12, cha: 10 },
		hp: { current: 5, max: 5 },
		baseMovement: 6,
		gold: 3,
		topics: [
			{
				id: 'who',
				question: 'Who are you?',
				answer:
					"Thirty years a caravan guard, Waterdeep to Baldur's Gate and back. The road had my leg. The Lion has the rest of me, most evenings."
			},
			{
				id: 'advice',
				question: 'Any advice for adventurers?',
				answer:
					'Never sleep in a ruin with one way out. And in this city, the dangerous ones wear silk, not mail. The North Ward is full of silk.'
			},
			{
				id: 'masks',
				question: 'Silk?',
				friendlyOnly: true,
				answer:
					'Nobles. Some of the old families keep strange company behind those limestone fronts. I drove a cart for one once, the Cassalanters. Every tenday, a closed carriage to the villa at midnight. No crest on it.'
			}
		]
	})
];

// Just inside the front door
export const partyStart: Point[] = [
	{ x: 380, y: 505 },
	{ x: 425, y: 505 },
	{ x: 470, y: 505 },
	{ x: 515, y: 505 }
];
