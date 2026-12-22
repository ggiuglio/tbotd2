import type { Character, Item, Point } from '$lib/engine/types';

const ID = 'lady-monsters-menagerie';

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
	// Behind the counter
	person({
		id: 'lady-monster',
		token: '/tokens/innkeeper.svg',
		name: 'Lady Monster',
		description: 'a tall woman in a gown of green scales, a live snake draped around her shoulders like a stole',
		race: 'human',
		gender: 'female',
		position: { x: 370, y: 135 },
		abilities: { str: 10, dex: 12, con: 11, int: 13, wis: 12, cha: 14 },
		gold: 150,
		mood: 'neutral',
		inventory: {
			equipped: {},
			carried: [
				{
					id: 'cabinet-key',
					name: 'Small Brass Key',
					type: 'miscellanea',
					quantity: 1,
					weight: 0.1,
					unlocks: ['lady-monsters-menagerie-cabinet']
				},
				forSale('owlbear-feather', 'Owlbear Feather', 6, 0.1, 5),
				forSale('troll-fat-candle', 'Troll-Fat Candle', 4, 0.5, 3),
				forSale('wyvern-venom', 'Vial of Wyvern Venom', 1, 0.5, 60),
				forSale('basilisk-eye', 'Basilisk Eye in Brine', 1, 1, 40),
				forSale('mimic-bird', 'Caged Mimic Songbird', 1, 3, 25),
				forSale('fire-beetle', 'Jar with a Giant Fire Beetle', 2, 2, 10)
			]
		},
		topics: [
			{
				id: 'shop',
				question: 'What do you sell?',
				answer:
					'Creatures and the parts of creatures, darling. Pets for nobles who are bored of dogs, ingredients for wizards who are bored of herbs. Everything legal, mostly. Nothing that bites without being asked.'
			},
			{
				id: 'name',
				question: 'Is Lady Monster your real name?',
				answer: 'It is the one the North Ward gave me, and I liked it better than the one my mother did.'
			},
			{
				id: 'cub',
				question: 'Is the owlbear cub for sale?',
				answer:
					'Not yet. A noble house has asked for it for their garden: they will pay well, and I will make sure they have the walls for it when it grows. You would be amazed how many do not.'
			},
			{
				id: 'work',
				question: 'Any work for us?',
				answer:
					'Always. Bring me what you kill, if it is interesting: stirge, ankheg, displacer beast. Fresh, mind, and in one piece if you can manage it.'
			}
		]
	}),

	// In the pens
	person({
		id: 'handler',
		name: 'Grub',
		description: 'a hulking half-orc in a leather apron, his arms laced with old bite scars, a dead rat in one hand',
		race: 'half-orc',
		gender: 'male',
		position: { x: 770, y: 310 },
		abilities: { str: 15, dex: 10, con: 14, int: 8, wis: 12, cha: 8 },
		hp: { current: 9, max: 9 },
		gold: 2,
		mood: 'friendly',
		topics: [
			{
				id: 'beasts',
				question: 'Are they dangerous?',
				answer:
					'Only if you are stupid. The owl does not like hats. The lizard does not like being woken. The cub likes everyone. Too much.'
			},
			{
				id: 'scars',
				question: 'Where did you get those scars?',
				answer: 'Being stupid. Before I learned. That one was the pseudodragon. It is the sweetest of them now.'
			}
		]
	})
];

// Just inside the front door
export const partyStart: Point[] = [
	{ x: 300, y: 455 },
	{ x: 345, y: 455 },
	{ x: 390, y: 455 },
	{ x: 435, y: 455 }
];
