import type { Character } from '$lib/engine/types';
import { inventories } from './inventories';

// Temporary hardcoded characters, to be replaced by a real source
export const characters: Character[] = [
	{
		id: 'aria',
		token: '/tokens/aria.svg',
		name: 'Aria',
		description: 'a lithe elf in a travel-stained green cloak, a bow slung across her back',
		type: 'PG',
		size: 'medium',
		position: { x: 150, y: 450 },
		level: 3,
		abilities: { str: 8, dex: 16, con: 12, int: 14, wis: 12, cha: 10 },
		hp: { current: 20, max: 20 },
		baseMovement: 9,
		inventory: inventories.aria,
		gold: 25
	},
	{
		id: 'borin',
		token: '/tokens/borin.svg',
		name: 'Borin',
		description: 'a stocky dwarf in dented chainmail, his beard braided with iron rings',
		type: 'PG',
		size: 'medium',
		position: { x: 250, y: 470 },
		level: 3,
		abilities: { str: 16, dex: 10, con: 16, int: 8, wis: 13, cha: 10 },
		hp: { current: 31, max: 31 },
		baseMovement: 9,
		inventory: inventories.borin,
		gold: 40
	},
	{
		id: 'goblin',
		token: '/tokens/goblin.svg',
		name: 'Goblin',
		description: 'a scrawny goblin with yellow eyes and a notched blade',
		type: 'PNG',
		size: 'medium',
		position: { x: 500, y: 330 },
		level: 1,
		abilities: { str: 8, dex: 14, con: 10, int: 10, wis: 8, cha: 8 },
		hp: { current: 7, max: 7 },
		baseMovement: 6,
		inventory: inventories.goblin,
		gold: 3,
		mood: 'hostile',
		attitude: 'aggressive',
		topics: [
			{
				id: 'why-here',
				question: 'What are you doing down here?',
				answer: 'Shiny things in the crypt. Mine! Go away!'
			},
			{
				id: 'boss',
				question: 'Who do you work for?',
				answer: 'Big boss Grukk. He eats talky ones like you.'
			}
		]
	},
	{
		id: 'goblin-pike',
		token: '/tokens/goblin-pike.svg',
		name: 'Pike Goblin',
		description: 'a wiry goblin gripping a pike twice its own height',
		type: 'PNG',
		size: 'medium',
		position: { x: 400, y: 200 },
		level: 1,
		abilities: { str: 10, dex: 12, con: 10, int: 8, wis: 8, cha: 8 },
		hp: { current: 7, max: 7 },
		baseMovement: 6,
		inventory: inventories['goblin-pike'],
		gold: 1,
		mood: 'hostile',
		attitude: 'defensive',
		topics: [
			{
				id: 'pike',
				question: 'That pike is far too big for you.',
				answer: 'Big pike, long poke! You stay over there.'
			}
		]
	},
	{
		id: 'innkeeper',
		token: '/tokens/innkeeper.svg',
		name: 'Innkeeper',
		description: 'a nervous, round-faced man wiping his hands on a stained apron',
		type: 'PNG',
		size: 'medium',
		position: { x: 1420, y: 520 },
		level: 1,
		abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
		hp: { current: 4, max: 4 },
		baseMovement: 9,
		inventory: inventories.innkeeper,
		gold: 60,
		mood: 'neutral',
		topics: [
			{
				id: 'goblins',
				question: 'Where did these goblins come from?',
				answer: 'Up from the crypt, a week past. Nobody goes down there anymore.'
			},
			{
				id: 'crypt',
				question: 'What is in the crypt?',
				answer: 'The old lords of this house, and whatever they were buried with.'
			},
			{
				id: 'room',
				question: 'Do you have a room for the night?',
				answer: 'Rooms, aye, but no guests. Not with those things about.'
			}
		]
	}
];
