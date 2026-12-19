import type { Character, Item, Point } from '$lib/engine/types';

// The owner in her lounge, the singer by the stage, the bartender and the doorman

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

export const npcs: Character[] = [
	npc({
		id: 'three-pearls-owner',
		name: 'Oriel Ammaranth',
		gender: 'female',
		race: 'elf',
		description: 'an elegant moon elf in a gown of grey silk, three pearls at her throat, watching the room from her divan',
		position: { x: 960, y: 380 },
		abilities: { str: 9, dex: 13, con: 10, int: 14, wis: 13, cha: 16 },
		hp: { current: 5, max: 5 },
		gold: 200,
		topics: [
			{
				id: 'club',
				question: 'What is this place?',
				answer:
					'The Three Pearls. Music, wine and the best company in the Dock Ward. Nobles come down the hill to feel dangerous, and leave feeling rich. Everybody wins.'
			},
			{
				id: 'pearls',
				question: 'Why three pearls?',
				answer: 'One for each of my lovers. Two are dead and one is a Lord of Waterdeep. I will let you guess which is which.'
			},
			{
				id: 'black-pearl',
				question: 'Have you heard of a pearl that whispers?',
				friendlyOnly: true,
				answer:
					'Ah. A black pearl that whispers belongs to the sea, to the things beneath it. If one has come ashore, something will come looking for it. I would pay well to have it before they do.'
			}
		]
	}),
	npc({
		id: 'three-pearls-singer',
		name: 'Seren Silvershell',
		gender: 'female',
		race: 'human',
		description: 'a singer in a dress of sequins like fish scales, humming scales by the stage',
		position: { x: 460, y: 265 },
		abilities: { str: 8, dex: 12, con: 10, int: 11, wis: 10, cha: 16 },
		mood: 'friendly',
		gold: 15,
		topics: [
			{ id: 'song', question: 'Will you sing for us?', answer: 'At midnight, darling, in the middle shell. Stay and you will hear the Ballad of the Drowned Lord.' },
			{
				id: 'nobles',
				question: 'Who comes here?',
				answer: 'Nobles in masks, captains with fat purses, and a factor from the Shippers\' Hall who tips in Calishite gold. Generous, that one. Nervous, too.'
			}
		]
	}),
	npc({
		id: 'three-pearls-bartender',
		token: '/tokens/innkeeper.svg',
		name: 'Jesk',
		gender: 'male',
		race: 'half-elf',
		description: 'a slick half-elf in a waistcoat of green silk, shaking a cocktail',
		position: { x: 130, y: 560 },
		abilities: { str: 10, dex: 14, con: 10, int: 11, wis: 11, cha: 13 },
		gold: 30,
		inventory: {
			equipped: {},
			carried: [
				{ id: 'wine', name: 'Glass of Green Wine', type: 'miscellanea', quantity: 10, weight: 0.5, forSale: true, price: 3 },
				{ id: 'pearl-cocktail', name: 'Pearl of the Harbor', type: 'miscellanea', quantity: 6, weight: 0.5, forSale: true, price: 5 },
				{ id: 'oysters', name: 'Plate of Oysters', type: 'miscellanea', quantity: 4, weight: 1, forSale: true, price: 4 },
				{ id: 'elverquisst', name: 'Glass of Elverquisst', type: 'miscellanea', quantity: 2, weight: 0.5, forSale: true, price: 20 }
			]
		},
		topics: [
			{ id: 'drink', question: 'What is good here?', answer: 'The Pearl of the Harbor: rum, lime and a secret. Five gold. Yes, five. This is not the Bloody Fist.' },
			{
				id: 'ward',
				question: 'Where else is there to go?',
				answer: 'The Bloody Fist is a door away, if you want your teeth loosened. The Blushing Mermaid up the hill, if you want your purse lightened. Here, we do both, but politely.'
			}
		]
	}),
	npc({
		id: 'three-pearls-doorman',
		name: 'Kordo',
		gender: 'male',
		race: 'half-orc',
		class: 'warrior',
		description: 'a massive half-orc in a silk coat that is far too tight, standing by the door with folded arms',
		position: { x: 640, y: 840 },
		level: 2,
		abilities: { str: 16, dex: 10, con: 14, int: 9, wis: 11, cha: 9 },
		hp: { current: 14, max: 14 },
		gold: 6,
		inventory: { equipped: { rightHand: { ...club } }, carried: [] },
		topics: [
			{ id: 'rules', question: 'Any rules?', answer: 'Be nice. Tip the singer. Do not touch the pearls.' },
			{ id: 'lounge', question: 'Can we go into the lounge?', answer: 'If the lady invites you. Talk nice to her and she might.' }
		]
	})
];

// Just inside the front door, south
export const partyStart: Point[] = [
	{ x: 430, y: 860 },
	{ x: 490, y: 860 },
	{ x: 430, y: 810 },
	{ x: 490, y: 810 },
	{ x: 550, y: 860 }
];
