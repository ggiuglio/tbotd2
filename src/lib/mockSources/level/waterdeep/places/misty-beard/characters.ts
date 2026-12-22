import type { Character, Item, Point } from '$lib/engine/types';

const ID = 'misty-beard';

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
		name: 'Hulda Mistbeard',
		description: 'a dwarf woman with a braided red beard, flecked white with foam, and forearms like hams',
		race: 'dwarf',
		gender: 'female',
		position: { x: 420, y: 125 },
		abilities: { str: 13, dex: 9, con: 14, int: 10, wis: 11, cha: 10 },
		hp: { current: 7, max: 7 },
		baseMovement: 7,
		gold: 70,
		mood: 'friendly',
		inventory: {
			equipped: {},
			carried: [
				forSale('stout', 'Tankard of Misty Beard Stout', 12, 1, 1),
				forSale('mead', 'Horn of Mead', 6, 1, 2),
				forSale('rations', 'Rations', 5, 2, 2),
				forSale('stout-keg', 'Small Keg of Stout', 2, 20, 8)
			]
		},
		topics: [
			{
				id: 'name',
				question: 'Why the Misty Beard?',
				answer:
					'Drink my stout and you will see. It leaves a beard of foam on anyone, man, elf or dwarf. Mine was here before the stout, mind.'
			},
			{
				id: 'brew',
				question: 'You brew it yourself?',
				answer:
					'In the back, in copper my grandmother brought from the Mines of Mirabar. Barley from past the North Gate, water from the Mirror Pool well. No magic in it. Well. Not much.'
			},
			{
				id: 'trollskull',
				question: 'What do you know of Trollskull Tavern?',
				answer:
					"Down the alley, shut for years and haunted, they say, by its old owner's lass. Someone is fixing it up. Competition! Good. Keeps me honest."
			},
			{
				id: 'ward',
				question: 'Where else should we go in the North Ward?',
				answer:
					"Steam and Steel for a blade, Book Wyrm's Treasure if you can read, the Grinning Lion if you cannot. And keep off the lawns of the noble villas, the Watch is quick here."
			}
		]
	}),

	person({
		id: 'bard',
		name: 'Sorrel Finch',
		description: 'a lean half-elf with a lute across his back and a feather in his cap that has seen better days',
		race: 'half-elf',
		class: 'bard',
		gender: 'male',
		position: { x: 560, y: 420 },
		abilities: { str: 8, dex: 13, con: 10, int: 11, wis: 9, cha: 14 },
		gold: 4,
		topics: [
			{
				id: 'song',
				question: 'Play us something.',
				answer:
					'Gladly, for a copper. "The Troll of Trollskull Alley"? No? "The Maiden\'s Tears", then: but go hear it at the tavern of that name, they sing it sadder there.'
			},
			{
				id: 'news',
				question: 'Any news?',
				answer:
					"A noble's masked ball next tenday, a duel in the Sea Ward last night, and Lady Monster has a new owlbear cub in her shop. I would not stand too near its cage."
			}
		]
	})
];

// Just inside the front door
export const partyStart: Point[] = [
	{ x: 260, y: 455 },
	{ x: 305, y: 455 },
	{ x: 350, y: 455 },
	{ x: 395, y: 455 }
];
