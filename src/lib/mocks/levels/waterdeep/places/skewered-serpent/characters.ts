import type { Character, Item, Point } from '$lib/engine/types';

// The keeper behind his longboat bar, an old sailor by the fire and the woman who runs the dice in the back room

const npc = (c: Pick<Character, 'id' | 'name' | 'description' | 'position' | 'topics'> & Partial<Character>): Character => ({
	type: 'PNG',
	size: 'medium',
	level: 1,
	abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
	hp: { current: 4, max: 4 },
	baseMovement: 9,
	inventory: { equipped: {}, carried: [] },
	gold: 5,
	mood: 'neutral',
	...c
});

const club: Item = { id: 'club', name: 'Club', type: 'weapon', quantity: 1, weight: 2, damage: { count: 1, sides: 4 }, strike: 'smash' };
const dagger: Item = { id: 'dagger', name: 'Dagger', type: 'weapon', quantity: 1, weight: 1, damage: { count: 1, sides: 4 }, strike: 'slash' };

export const npcs: Character[] = [
	npc({
		id: 'skewered-serpent-keeper',
		token: '/tokens/innkeeper.svg',
		name: 'Tavish Morrow',
		gender: 'male',
		race: 'human',
		description: 'a one-eyed old whaler with a tarred pigtail, drawing ale behind the bar',
		position: { x: 770, y: 420 },
		abilities: { str: 12, dex: 9, con: 12, int: 10, wis: 12, cha: 10 },
		hp: { current: 6, max: 6 },
		gold: 60,
		inventory: {
			equipped: {},
			carried: [
				{ ...club },
				{ id: 'ale', name: 'Mug of Ale', type: 'miscellanea', quantity: 10, weight: 1, forSale: true, price: 1 },
				{ id: 'grog', name: 'Mug of Grog', type: 'miscellanea', quantity: 6, weight: 1, forSale: true, price: 1 },
				{ id: 'eel-stew', name: 'Bowl of Eel Stew', type: 'miscellanea', quantity: 5, weight: 1, forSale: true, price: 1 },
				{ id: 'rations', name: 'Ship\'s Biscuit', type: 'miscellanea', quantity: 8, weight: 1, forSale: true, price: 1 },
				{ id: 'rope', name: 'Rope, 15 m', type: 'miscellanea', quantity: 2, weight: 10, forSale: true, price: 2 }
			]
		},
		topics: [
			{
				id: 'serpent',
				question: 'Where does that skull come from?',
				answer:
					'Off the Sword Coast, forty winters back. Took three boats and a harpoon I forged myself. I lost an eye and two friends. It lost its head. Fair trade, some say.'
			},
			{
				id: 'place',
				question: 'What kind of place is this?',
				answer: 'A sailors\' house. Ale, stew and no questions. Mind the back room: what is lost there stays lost.'
			},
			{
				id: 'neighbours',
				question: 'What else is around here?',
				answer:
					'The Hanged Man is just down the lane, gloomier than me. The Shipwrights\' House is close too, and that daft purple shop, the Xoblob\'s. Fish at Felhaur\'s, south, if you must.'
			}
		]
	}),
	npc({
		id: 'skewered-serpent-wendle',
		name: 'Old Wendle',
		gender: 'male',
		race: 'human',
		description: 'a toothless old sailor nursing one mug of grog for the whole evening',
		position: { x: 300, y: 330 },
		abilities: { str: 8, dex: 8, con: 9, int: 10, wis: 13, cha: 11 },
		hp: { current: 3, max: 3 },
		mood: 'friendly',
		gold: 1,
		topics: [
			{
				id: 'tale',
				question: 'Got a story, old man?',
				answer: 'Buy me a grog and I have a hundred. The one about the mermaid of the Blushing Mermaid is true. Mostly.'
			},
			{
				id: 'harbour',
				question: 'What is going on down at the harbour?',
				answer:
					'Ships unloading at night, no lanterns. The Shippers\' Hall says they are empty when they come and full when they go. Make of it what you will.'
			},
			{
				id: 'tavish',
				question: 'Is the story of the serpent true?',
				friendlyOnly: true,
				answer: 'Ha! It washed up dead on the beach and Tavish bought the skull from a fishwife for a barrel of ale. Don\'t tell him I said.'
			}
		]
	}),
	npc({
		id: 'skewered-serpent-kell',
		name: 'Kell Two-Knives',
		gender: 'female',
		race: 'human',
		description: 'a wiry woman with two knives at her belt, shaking dice in a leather cup',
		position: { x: 900, y: 350 },
		level: 2,
		abilities: { str: 10, dex: 15, con: 11, int: 12, wis: 10, cha: 12 },
		hp: { current: 9, max: 9 },
		gold: 25,
		inventory: {
			equipped: { rightHand: { ...dagger }, leftHand: { ...dagger, id: 'dagger-2' } },
			carried: [
				{
					id: 'skewered-serpent-chest-key',
					name: 'Padlock Key',
					type: 'miscellanea',
					quantity: 1,
					weight: 0.1,
					unlocks: ['skewered-serpent-chest']
				}
			]
		},
		topics: [
			{ id: 'game', question: 'What are you playing?', answer: 'Sailor\'s Bones. Three dice, you call high or low. Gold on the table first.' },
			{
				id: 'fair',
				question: 'Is the game fair?',
				answer: 'Fair as the sea, friend. It takes from everyone sooner or later.'
			},
			{
				id: 'debts',
				question: 'Who owes you money?',
				friendlyOnly: true,
				answer:
					'Half the ward. Old Felhaur the fishmonger owes me forty gold, and he keeps saying he has something worth more under his ice. I would like to see it.'
			}
		]
	})
];

// Just inside the front door, south
export const partyStart: Point[] = [
	{ x: 370, y: 560 },
	{ x: 430, y: 560 },
	{ x: 370, y: 510 },
	{ x: 430, y: 510 },
	{ x: 490, y: 560 }
];
