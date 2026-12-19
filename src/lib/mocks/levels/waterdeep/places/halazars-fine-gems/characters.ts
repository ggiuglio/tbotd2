import type { Character, Item, Point, Topic } from '$lib/engine/types';

const ID = 'halazars-fine-gems';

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

const forSale = (item: Omit<Item, 'forSale' | 'price'>, price: number): Item => ({ ...item, forSale: true, price });

export const npcs: Character[] = [
	npc(
		'halazar',
		'Halazar',
		'a small, sharp-eyed jeweller in black, a loupe screwed into one eye even while he talks',
		{ x: 310, y: 140 },
		[
			{
				id: 'shop',
				question: 'What do you have?',
				answer: 'Only the best: Moonshae pearls, Calishite rubies, sapphires from the Earthspur. And a few charmed pieces, for clients who need more than beauty.'
			},
			{
				id: 'paste',
				question: 'You look troubled.',
				answer: 'Someone is passing false rubies in the ward, and two came back to me with my own mark on the setting. My name, on glass! If you hear who, I will pay for it.'
			},
			{
				id: 'paste-who',
				question: 'Who might be selling them?',
				friendlyOnly: true,
				answer: 'A gem buyer from Baldur\'s Gate bought rubies here this month. The glass is fine work, Tammerbund\'s quality. Ask old Tammerbund who ordered red glass cut like stones.'
			}
		],
		{
			gender: 'male',
			race: 'gnome',
			gold: 300,
			abilities: { str: 8, dex: 13, con: 10, int: 14, wis: 12, cha: 11 },
			inventory: {
				equipped: {},
				carried: [
					{ id: 'halazars-key', name: 'Halazar\'s Key', type: 'miscellanea', quantity: 1, weight: 0, unlocks: ['halazars-fine-gems-strongbox'] },
					forSale({ id: 'pearl', name: 'Pearl', type: 'miscellanea', quantity: 4, weight: 0 }, 100),
					forSale({ id: 'silver-ring', name: 'Silver Ring', type: 'ring', quantity: 2, weight: 0 }, 25),
					forSale({ id: 'ring-of-protection', name: 'Ring of Protection', type: 'ring', quantity: 1, weight: 0, armorClassBonus: 1 }, 400),
					forSale({ id: 'sapphire-amulet', name: 'Sapphire Amulet', type: 'amulet', quantity: 1, weight: 0.2 }, 150),
					forSale({ id: 'amulet-of-warding', name: 'Amulet of Warding', type: 'amulet', quantity: 1, weight: 0.2, armorClassBonus: 1 }, 450)
				]
			}
		}
	),
	npc(
		'guard',
		'Osric Vane',
		'a grim guard in a polished breastplate, standing where he can see the door and both cases',
		{ x: 420, y: 400 },
		[
			{ id: 'job', question: 'Quiet day?', answer: 'They are all quiet days. That is what I am paid for.' },
			{
				id: 'ward',
				question: 'Is the Sea Ward safe?',
				answer: 'Safest ward in the city, if you do not count Blue Alley, the arena, and the nobles\' sons after dark.'
			}
		],
		{
			gender: 'male',
			race: 'human',
			class: 'guard',
			level: 2,
			abilities: { str: 14, dex: 11, con: 13, int: 9, wis: 11, cha: 9 },
			hp: { current: 13, max: 13 },
			inventory: {
				equipped: {
					rightHand: { id: 'longsword', name: 'Longsword', type: 'weapon', quantity: 1, weight: 3, damage: { count: 1, sides: 8 }, strike: 'slash' },
					body: { id: 'chain-mail', name: 'Chain Mail', type: 'armor', quantity: 1, weight: 55, armor: 'chainMail' }
				},
				carried: []
			}
		}
	)
];

// Just inside the shop door
export const partyStart: Point[] = [
	{ x: 210, y: 395 },
	{ x: 260, y: 395 },
	{ x: 310, y: 395 },
	{ x: 360, y: 395 },
	{ x: 310, y: 345 }
];
