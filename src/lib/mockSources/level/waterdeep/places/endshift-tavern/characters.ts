import type { Character, Item, Point } from '$lib/engine/types';

const club: Item = { id: 'club', name: 'Cudgel', type: 'weapon', quantity: 1, weight: 2, damage: { count: 1, sides: 4 }, strike: 'smash' };
const longsword: Item = { id: 'longsword', name: 'Longsword', type: 'weapon', quantity: 1, weight: 3, damage: { count: 1, sides: 8 }, strike: 'slash' };
const leather: Item = { id: 'leather-armor', name: 'Leather Armor', type: 'armor', quantity: 1, weight: 10, armor: 'leather' };

// The keeper, who sells cheap ale; and two members of the City Guard come off their shift on the Trollwall
export const npcs: Character[] = [
	{
		id: 'endshift-tavern-keeper',
		token: '/tokens/innkeeper.svg',
		name: 'Hobb Ferrin',
		description: 'a bald, surly man with a broken nose and a rag over one shoulder, watching the door',
		type: 'PNG',
		size: 'medium',
		gender: 'male',
		position: { x: 500, y: 142 },
		level: 1,
		abilities: { str: 13, dex: 10, con: 12, int: 9, wis: 11, cha: 8 },
		hp: { current: 7, max: 7 },
		baseMovement: 9,
		inventory: {
			equipped: { rightHand: club },
			carried: [
				{ id: 'ale', name: 'Mug of Cheap Ale', type: 'miscellanea', quantity: 15, weight: 1, forSale: true, price: 1 },
				{ id: 'bread', name: 'Heel of Bread', type: 'miscellanea', quantity: 5, weight: 0.5, forSale: true, price: 1 },
				{ id: 'torch', name: 'Torch', type: 'miscellanea', quantity: 4, weight: 1, forSale: true, price: 1 }
			]
		},
		gold: 15,
		mood: 'neutral',
		topics: [
			{
				id: 'tavern',
				question: 'Why "Endshift"?',
				answer: 'Because that is when they come in. The Guard walk the Trollwall all night and come down here when the shift ends. Cheapest ale in Waterdeep. Also the worst. Nobody complains twice.'
			},
			{
				id: 'ward',
				question: 'What is the Field Ward like?',
				answer:
					'Poor, and nobody minds it. The Watch stops at the inner wall; past it you are on your own. The Guard up on the Trollwall look outward, not down at us. That is why I keep a cudgel and a bell on the door.'
			},
			{
				id: 'directions',
				question: 'Anything else worth seeing around here?',
				answer:
					'The Guild of Butchers\' slaughterhouse, if you like the smell of blood. Follow your nose east. Anything worth seeing is back through the inner wall, in the city proper.'
			}
		]
	},
	{
		id: 'endshift-tavern-sergeant',
		name: 'Sergeant Daera Holt',
		description: 'a lean, tired woman of the City Guard, her helmet on the table and her boots up on the bench',
		type: 'PNG',
		size: 'medium',
		gender: 'female',
		class: 'soldier',
		position: { x: 280, y: 245 },
		level: 3,
		abilities: { str: 14, dex: 12, con: 13, int: 11, wis: 13, cha: 11 },
		hp: { current: 20, max: 20 },
		baseMovement: 9,
		inventory: { equipped: { rightHand: longsword, body: leather }, carried: [] },
		gold: 8,
		mood: 'neutral',
		topics: [
			{
				id: 'guard',
				question: 'You are with the Watch?',
				answer: 'The Guard. The Watch keeps the peace in the city. The Guard keeps the walls. Do not confuse the two, or the Watch will be very offended.'
			},
			{
				id: 'gutter-knives',
				question: 'Who are the Gutter Knives?',
				answer:
					'A gang that has grown fat out here because nobody patrols. Cutpurses mostly, until this season. Now they rob carts and hold things for ransom: a company banner, a merchant\'s son. They meet somewhere near the slaughterhouse, I would bet my pay on it.'
			},
			{
				id: 'help',
				question: 'Why does the Guard not deal with them?',
				friendlyOnly: true,
				answer:
					'Not our ward, says the captain. Off my shift, though, I am just a woman with a sword who would pay well for someone to find their den. Bring me proof and I will bring twenty friends.'
			}
		]
	},
	{
		id: 'endshift-tavern-guard',
		name: 'Marten',
		description: 'a young, sunburnt guardsman, well into his fourth ale, singing under his breath',
		type: 'PNG',
		size: 'medium',
		gender: 'male',
		position: { x: 600, y: 460 },
		level: 2,
		abilities: { str: 13, dex: 11, con: 13, int: 9, wis: 8, cha: 10 },
		hp: { current: 13, max: 13 },
		baseMovement: 9,
		inventory: { equipped: { rightHand: longsword, body: leather }, carried: [] },
		gold: 3,
		mood: 'friendly',
		topics: [
			{
				id: 'wall',
				question: 'What is it like on the Trollwall?',
				answer: 'Cold. Boring. Then once a year a troll climbs it and it is not boring at all. That is why they call it the Trollwall, see. I worked that out myself.'
			},
			{
				id: 'slaughterhouse',
				question: 'Seen anything strange lately?',
				answer:
					'From the wall at night you can see the slaughterhouse yard. Lanterns moving there, after the butchers have gone home. And once, someone carried something long out to the river. Sergeant says it was a side of beef.'
			}
		]
	}
];

// Just inside the front door, south-west
export const partyStart: Point[] = [
	{ x: 170, y: 555 },
	{ x: 220, y: 555 },
	{ x: 270, y: 555 },
	{ x: 320, y: 555 }
];
