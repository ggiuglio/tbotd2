import type { Character, Item, Point } from '$lib/engine/types';

const club: Item = { id: 'club', name: 'Club', type: 'weapon', quantity: 1, weight: 2, damage: { count: 1, sides: 4 }, strike: 'smash' };
const dagger: Item = { id: 'dagger', name: 'Dagger', type: 'weapon', quantity: 1, weight: 1, damage: { count: 1, sides: 4 }, strike: 'slash' };

const townsfolk = { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 };

// The owner, who sells the drinks; the dealer of the card room, who has the key of the strongbox; and a bard
export const npcs: Character[] = [
	{
		id: 'felzouns-folly-keeper',
		token: '/tokens/innkeeper.svg',
		name: 'Marga Felzoun',
		description: "a small, sharp-eyed woman in a lace collar, the builder's widow",
		type: 'PNG',
		size: 'medium',
		gender: 'female',
		position: { x: 450, y: 142 },
		level: 1,
		abilities: { ...townsfolk, int: 12, cha: 12 },
		hp: { current: 4, max: 4 },
		baseMovement: 9,
		inventory: {
			equipped: {},
			carried: [
				club,
				{ id: 'ale', name: 'Mug of Ale', type: 'miscellanea', quantity: 10, weight: 1, forSale: true, price: 1 },
				{ id: 'wine', name: 'Bottle of Wine', type: 'miscellanea', quantity: 5, weight: 2, forSale: true, price: 3 },
				{ id: 'zzar', name: 'Glass of Zzar', type: 'miscellanea', quantity: 5, weight: 0.5, forSale: true, price: 2 },
				{ id: 'rations', name: 'Rations', type: 'miscellanea', quantity: 4, weight: 2, forSale: true, price: 2 }
			]
		},
		gold: 70,
		mood: 'friendly',
		topics: [
			{
				id: 'folly',
				question: 'Why is it called a folly?',
				answer:
					'My husband meant to build a tower: a taproom on every floor, he said. He built the stair first, ran out of coin, and the guild of masons would not lend him another copper. So we have a stair to the ceiling and a name the whole ward laughs at.'
			},
			{
				id: 'felzoun',
				question: 'Where is Felzoun now?',
				answer: 'Under a stone in the City of the Dead, and still owing the masons. I paid them. I kept the name: it brings in the curious.'
			},
			{
				id: 'directions',
				question: 'What else is there around here?',
				answer:
					"Aurora's shop is just along the High Road: anything you need for the road, if you can wait for it to be fetched. The Dripping Dagger, north, is a decent inn. The Unicorn's Horn, south, is a better one, if you have the purse."
			},
			{
				id: 'cards',
				question: 'Who plays in the back room?',
				answer: 'Merchants losing what they made today. Dace runs the table. Keep your hands above the cloth and you will be welcome.'
			}
		]
	},
	{
		id: 'felzouns-folly-dealer',
		name: 'Dace the Dealer',
		description: 'a lean half-elf in a velvet waistcoat, shuffling cards without looking at them',
		type: 'PNG',
		size: 'medium',
		gender: 'male',
		race: 'half-elf',
		position: { x: 1000, y: 325 },
		level: 1,
		abilities: { ...townsfolk, dex: 14, cha: 13 },
		hp: { current: 5, max: 5 },
		baseMovement: 9,
		inventory: {
			equipped: { rightHand: dagger },
			carried: [{ id: 'strongbox-key', name: 'Small Brass Key', type: 'miscellanea', quantity: 1, weight: 0.1, unlocks: ['felzouns-folly-strongbox'] }]
		},
		gold: 15,
		mood: 'neutral',
		topics: [
			{
				id: 'game',
				question: 'What is the game?',
				answer: 'Three Dragon Ante. A gold to sit down. The house takes a tenth, and the house always takes its tenth.'
			},
			{
				id: 'rumour',
				question: 'Heard anything interesting at the table?',
				answer:
					'A gem cutter lost his shop last night and said the Guild of Jewellers would not lift a finger for him. Guilds are only friends to those who pay their dues on time.'
			},
			{
				id: 'cheats',
				question: 'Does anyone cheat here?',
				friendlyOnly: true,
				answer: 'Everyone. The trick is to cheat less than me. Between us, the cider barrel in the store is not cider: that is where Marga keeps the good brandy.'
			}
		]
	},
	{
		id: 'felzouns-folly-bard',
		name: 'Pip Larkwhistle',
		description: 'a halfling with a battered lute, tuning it badly and humming well',
		type: 'PNG',
		size: 'medium',
		gender: 'male',
		race: 'halfling',
		position: { x: 690, y: 250 },
		level: 1,
		abilities: { ...townsfolk, str: 8, dex: 13, cha: 14 },
		hp: { current: 4, max: 4 },
		baseMovement: 7,
		inventory: { equipped: {}, carried: [{ id: 'lute', name: 'Lute', type: 'miscellanea', quantity: 1, weight: 2, price: 35 }] },
		gold: 2,
		mood: 'friendly',
		topics: [
			{
				id: 'song',
				question: 'Play us something.',
				answer: 'One about Felzoun, then: "He built a stair to the stars, my friends, and the stars sent him the bill..." Marga hates that one. Everyone else loves it.'
			},
			{
				id: 'walkways',
				question: 'What is new in the ward?',
				answer:
					'A walkway between two shops on the Street of Silks fell down on Tuesday, with a fishmonger on it. Fish everywhere. The guilds are arguing about who pays. Nobody asked the fishmonger.'
			}
		]
	}
];

// Just inside the front door, south-west
export const partyStart: Point[] = [
	{ x: 160, y: 610 },
	{ x: 210, y: 610 },
	{ x: 260, y: 610 },
	{ x: 310, y: 610 }
];
