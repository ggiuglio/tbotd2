import type { Character, Item, Point } from '$lib/engine/types';

const club: Item = { id: 'club', name: 'Club', type: 'weapon', quantity: 1, weight: 2, damage: { count: 1, sides: 4 }, strike: 'smash' };
const dagger: Item = { id: 'dagger', name: 'Dagger', type: 'weapon', quantity: 1, weight: 1, damage: { count: 1, sides: 4 }, strike: 'slash' };

const townsfolk = { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 };

// The keeper, who sells drink and food; the cook; and an old sailor in the snug
export const npcs: Character[] = [
	{
		id: 'grey-serpent-keeper',
		token: '/tokens/innkeeper.svg',
		name: 'Tamsin Greywater',
		description: 'a weathered woman with a sailor\'s tattoos up both arms and a voice that carries over any storm',
		type: 'PNG',
		size: 'medium',
		gender: 'female',
		position: { x: 320, y: 142 },
		level: 1,
		abilities: { ...townsfolk, str: 12, con: 12 },
		hp: { current: 6, max: 6 },
		baseMovement: 9,
		inventory: {
			equipped: {},
			carried: [
				club,
				{ id: 'ale', name: 'Mug of Ale', type: 'miscellanea', quantity: 10, weight: 1, forSale: true, price: 1 },
				{ id: 'rum', name: 'Tot of Rum', type: 'miscellanea', quantity: 10, weight: 0.5, forSale: true, price: 1 },
				{ id: 'chowder', name: 'Bowl of Fish Chowder', type: 'miscellanea', quantity: 6, weight: 1, forSale: true, price: 1 },
				{ id: 'rations', name: 'Rations', type: 'miscellanea', quantity: 4, weight: 2, forSale: true, price: 2 },
				{ id: 'rope', name: 'Rope, 15 m', type: 'miscellanea', quantity: 2, weight: 10, forSale: true, price: 2 }
			]
		},
		gold: 50,
		mood: 'friendly',
		topics: [
			{
				id: 'serpent',
				question: 'Why the Grey Serpent?',
				answer:
					'My father sailed the Sea of Swords for thirty years and swore he saw a grey serpent as long as his ship off the Mintarn coast. Nobody believed him, so he carved it on his bar where they would have to look at it.'
			},
			{
				id: 'ward',
				question: 'Sailors, this far from the docks?',
				answer:
					'Sailors who swallowed the anchor and went into trade. The Trades Ward is where you end up once you have money and a bad back. We still drink like sailors, mind.'
			},
			{
				id: 'directions',
				question: 'What else is around here?',
				answer:
					"West, toward the High Road, is the Plinth, the temple of every god: tall enough to see from the sea. The Unicorn's Horn by it, for the rich. The Bowels of the Earth, under the street there, if you are looking for hired blades."
			}
		]
	},
	{
		id: 'grey-serpent-cook',
		name: 'Brask',
		description: 'a silent dwarf in a fish-scaled apron, gutting herring faster than the eye can follow',
		type: 'PNG',
		size: 'medium',
		gender: 'male',
		race: 'dwarf',
		position: { x: 880, y: 300 },
		level: 1,
		abilities: { ...townsfolk, str: 12, con: 13, cha: 8 },
		hp: { current: 7, max: 7 },
		baseMovement: 7,
		inventory: { equipped: { rightHand: { ...dagger, id: 'gutting-knife', name: 'Gutting Knife' } }, carried: [] },
		gold: 2,
		mood: 'neutral',
		topics: [
			{ id: 'chowder', question: 'Is the chowder good?', answer: 'Yes.' },
			{
				id: 'herring',
				question: 'Where does the fish come from?',
				answer: 'Docks, before dawn. I walk. Through the Field Ward is quicker, but you come back with fewer fish and fewer teeth.'
			}
		]
	},
	{
		id: 'grey-serpent-sailor',
		name: 'One-Eye Morl',
		description: 'an old sailor with a patch over one eye and a clay pipe, telling the snug wall a story',
		type: 'PNG',
		size: 'medium',
		gender: 'male',
		position: { x: 895, y: 535 },
		level: 1,
		abilities: { ...townsfolk, str: 9, wis: 12, cha: 12 },
		hp: { current: 5, max: 5 },
		baseMovement: 9,
		inventory: { equipped: {}, carried: [{ id: 'pipe', name: 'Clay Pipe', type: 'miscellanea', quantity: 1, weight: 0.1 }] },
		gold: 3,
		mood: 'friendly',
		topics: [
			{
				id: 'eye',
				question: 'How did you lose the eye?',
				answer: 'Which time I tell it? A kraken, a pirate queen, or a cork from a bottle of Tethyrian bubbly. Buy me a rum and you can pick.'
			},
			{
				id: 'chest',
				question: 'Is that your sea chest?',
				answer: 'It is, and nothing in it worth more than the spyglass. Take a look through it if you like, but put it back: it was my captain\'s.'
			},
			{
				id: 'serpent',
				question: 'Is the grey serpent real?',
				friendlyOnly: true,
				answer:
					'I was on that ship. I saw it. Long as the ship and grey as a winter sea, and it looked at us like we were not worth the bother. I have never told Tamsin. Let her think her father mad: it is kinder than the truth.'
			}
		]
	}
];

// Just inside the front door, south
export const partyStart: Point[] = [
	{ x: 360, y: 560 },
	{ x: 410, y: 560 },
	{ x: 460, y: 560 },
	{ x: 510, y: 560 }
];
