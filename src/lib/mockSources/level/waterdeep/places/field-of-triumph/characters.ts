import type { Character, Item, Point, Topic } from '$lib/engine/types';

const ID = 'field-of-triumph';

function npc(id: string, name: string, description: string, position: Point, topics: Topic[], more: Partial<Character> = {}): Character {
	return {
		id: `${ID}-${id}`,
		name,
		description,
		type: 'PNG',
		size: 'medium',
		position,
		level: 1,
		abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
		hp: { current: 4, max: 4 },
		baseMovement: 9,
		inventory: { equipped: {}, carried: [] },
		gold: 10,
		mood: 'neutral',
		topics,
		...more
	};
}

const forSale = (id: string, name: string, quantity: number, weight: number, price: number): Item => ({
	id,
	name,
	type: 'miscellanea',
	quantity,
	weight,
	forSale: true,
	price
});

const longsword: Item = { id: 'longsword', name: 'Longsword', type: 'weapon', quantity: 1, weight: 3, damage: { count: 1, sides: 8 }, strike: 'slash' };

export const npcs: Character[] = [
	npc(
		'warden',
		'Gate Warden Hulda',
		'a square-built gate warden in the blue and gold of the Field, a ring of keys and a cudgel at her belt',
		{ x: 1100, y: 1180 },
		[
			{
				id: 'field',
				question: 'What is on today?',
				answer: 'Nothing but practice; the sand is open to anyone who wants a go. Tomorrow it is the gladiators, and at the end of the tenday the tourney of lances.'
			},
			{
				id: 'history',
				question: 'How old is the Field?',
				answer: 'Older than the walls. The Lords rebuilt it after the Time of Troubles, bigger than before. Thirty thousand seats, and on a tourney day every one of them full.'
			},
			{
				id: 'lance',
				question: 'Where do the fighters drink?',
				answer: 'The Broken Lance, just across the street. If Krenna the Red is there, do not arm-wrestle her.'
			}
		],
		{
			gender: 'female',
			race: 'dwarf',
			class: 'guard',
			level: 2,
			abilities: { str: 14, dex: 10, con: 14, int: 10, wis: 12, cha: 9 },
			hp: { current: 14, max: 14 },
			inventory: {
				equipped: {
					rightHand: { id: 'club', name: 'Cudgel', type: 'weapon', quantity: 1, weight: 2, damage: { count: 1, sides: 6 }, strike: 'smash' },
					body: { id: 'leather-armor', name: 'Leather Armor', type: 'armor', quantity: 1, weight: 10, armor: 'leather' }
				},
				carried: []
			}
		}
	),
	npc(
		'vendor',
		'Pip Sausageman',
		'a cheerful vendor with a tray of sausages on a strap round his neck, ribbons in house colours pinned to his hat',
		{ x: 1060, y: 906 },
		[
			{ id: 'sell', question: 'What are you selling?', answer: 'Sausages, hot! Ale, cold! Favours in your champion\'s colours, to wave and to throw!' },
			{
				id: 'nobles',
				question: 'Who sits in the noble boxes?',
				answer: 'Every house in the Sea Ward. They come to be seen as much as to watch; Gounar\'s Tavern empties on a tourney day.'
			}
		],
		{
			gender: 'male',
			race: 'halfling',
			mood: 'friendly',
			gold: 25,
			inventory: {
				equipped: {},
				carried: [
					forSale('sausage', 'Hot Sausage', 12, 0.5, 1),
					forSale('ale', 'Mug of Ale', 8, 1, 1),
					forSale('favour', 'Favour Ribbon', 10, 0, 1),
					forSale('cushion', 'Stand Cushion', 4, 1, 1)
				]
			}
		}
	),
	npc(
		'marshal',
		'Marshal Corwin Deepwater',
		'a tall arena marshal with a herald\'s staff and a voice that carries over thirty thousand people',
		{ x: 950, y: 420 },
		[
			{
				id: 'fight',
				question: 'Can we fight in the arena?',
				answer: 'Put your names down with me. Bouts to first blood or surrender, no killing unless the crowd and the Lords agree, and they almost never do.'
			},
			{
				id: 'prize',
				question: 'What does a winner get?',
				answer: 'A purse, a wreath, and the crowd\'s love, which is worth more. Three wins and the noble houses start sending invitations.'
			},
			{
				id: 'fixing',
				question: 'Are the bouts fixed?',
				friendlyOnly: true,
				answer: 'Someone is paying fighters to lose against Krenna the Red and then betting against her. I cannot prove it. Ask the bookmaker at the Broken Lance who pays him in rubies.'
			}
		],
		{
			gender: 'male',
			race: 'human',
			level: 2,
			abilities: { str: 12, dex: 10, con: 11, int: 12, wis: 13, cha: 14 },
			hp: { current: 9, max: 9 },
			inventory: { equipped: {}, carried: [{ id: 'herald-staff', name: 'Herald\'s Staff', type: 'weapon', quantity: 1, weight: 4, damage: { count: 1, sides: 6 }, strike: 'smash' }] }
		}
	),
	npc(
		'gladiator',
		'Tarkus of Tethyr',
		'a scarred gladiator in a bronze half-helm, practising cuts on a straw dummy',
		{ x: 570, y: 310 },
		[
			{ id: 'who', question: 'You fight here?', answer: 'Every tenday. I fought in Calimport\'s pits before this; here they let you live, which takes some getting used to.' },
			{ id: 'spar', question: 'Fancy a bout?', answer: 'Not today. Save it for the sand, when the crowd is watching and it is worth something.' }
		],
		{
			gender: 'male',
			race: 'human',
			class: 'gladiator',
			level: 3,
			abilities: { str: 16, dex: 12, con: 15, int: 9, wis: 10, cha: 10 },
			hp: { current: 22, max: 22 },
			inventory: { equipped: { rightHand: longsword }, carried: [] }
		}
	)
];

// Just inside the great gates
export const partyStart: Point[] = [
	{ x: 850, y: 1195 },
	{ x: 900, y: 1195 },
	{ x: 950, y: 1195 },
	{ x: 1000, y: 1195 },
	{ x: 1050, y: 1195 }
];
