import type { Character, Item, Point } from '$lib/engine/types';

const club: Item = { id: 'club', name: 'Club', type: 'weapon', quantity: 1, weight: 2, damage: { count: 1, sides: 4 }, strike: 'smash' };

const townsfolk = { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 };

// The host at the desk, who sells fine things at fine prices and keeps the key of the coffer; the doorman;
// and a guest in the lounge
export const npcs: Character[] = [
	{
		id: 'unicorns-horn-host',
		token: '/tokens/innkeeper.svg',
		name: 'Orvyn Gallowglass',
		description: 'a tall, silver-haired man in a coat of midnight blue, his smile measured to the copper',
		type: 'PNG',
		size: 'medium',
		gender: 'male',
		position: { x: 650, y: 478 },
		level: 1,
		abilities: { ...townsfolk, int: 12, wis: 12, cha: 14 },
		hp: { current: 5, max: 5 },
		baseMovement: 9,
		inventory: {
			equipped: {},
			carried: [
				{ id: 'coffer-key', name: 'Silver Key', type: 'miscellanea', quantity: 1, weight: 0.1, unlocks: ['unicorns-horn-coffer'] },
				{ id: 'wine', name: 'Bottle of Tethyrian Red', type: 'miscellanea', quantity: 4, weight: 2, forSale: true, price: 12 },
				{ id: 'brandy', name: 'Glass of Elverquisst', type: 'miscellanea', quantity: 3, weight: 0.5, forSale: true, price: 20 },
				{ id: 'supper', name: 'Supper of Roast Pheasant', type: 'miscellanea', quantity: 4, weight: 1, forSale: true, price: 5 },
				{ id: 'perfume', name: 'Vial of Perfume', type: 'miscellanea', quantity: 2, weight: 0.2, forSale: true, price: 15 },
				{ id: 'healing-potion', name: 'Potion of Healing', type: 'miscellanea', quantity: 2, weight: 0.5, forSale: true, price: 40 }
			]
		},
		gold: 150,
		mood: 'neutral',
		topics: [
			{
				id: 'inn',
				question: 'What sort of place is this?',
				answer:
					"The finest inn in the Trades Ward, and the equal of any in the North Ward, whatever they say up there. Rooms are fifteen gold the night. Boots are cleaned and swords are checked at the desk."
			},
			{
				id: 'guests',
				question: 'Who stays here?',
				answer: 'Merchant princes, guildmasters in from out of town, the occasional noble who would rather not be seen at home. Their names stay in the book, and the book stays with me.'
			},
			{
				id: 'directions',
				question: 'Where else is worth going nearby?',
				answer:
					'The Plinth, for the soul, it stands just along the way. The House of the Fine Carvers, if you want a gift that will outlast you. I would not recommend our neighbours in the cellar.'
			},
			{
				id: 'smith',
				question: 'Who is "Mr Smith"?',
				friendlyOnly: true,
				answer:
					'A gentleman who pays in new-minted gold and never leaves his room before dark. Three nights ago a lady from the Guild of Jewellers asked after him, and I said I had never heard the name.'
			}
		]
	},
	{
		id: 'unicorns-horn-doorman',
		name: 'Hesk',
		description: 'a broad doorman in blue livery, gloved hands folded, watching your boots',
		type: 'PNG',
		size: 'medium',
		gender: 'male',
		position: { x: 800, y: 700 },
		level: 2,
		abilities: { str: 15, dex: 11, con: 14, int: 9, wis: 11, cha: 9 },
		hp: { current: 13, max: 13 },
		baseMovement: 9,
		inventory: { equipped: { rightHand: club }, carried: [] },
		gold: 5,
		mood: 'neutral',
		topics: [
			{ id: 'boots', question: 'Is something wrong?', answer: 'Mud. On the marble. It will be cleaned. Will you be staying, or only looking?' },
			{
				id: 'trouble',
				question: 'Do you get much trouble?',
				answer: 'Sellswords from the Bowels, up the road, who come in to see how the other half lives. They see the door from the outside soon enough.'
			}
		]
	},
	{
		id: 'unicorns-horn-guest',
		name: 'Lady Corvina Aldermoor',
		description: 'a lady in green silk and too many rings, studying a chess board with a glass of brandy',
		type: 'PNG',
		size: 'medium',
		gender: 'female',
		position: { x: 340, y: 620 },
		level: 1,
		abilities: { ...townsfolk, str: 8, int: 13, cha: 13 },
		hp: { current: 4, max: 4 },
		baseMovement: 9,
		inventory: { equipped: {}, carried: [{ id: 'fan', name: 'Painted Fan', type: 'miscellanea', quantity: 1, weight: 0.2, price: 8 }] },
		gold: 40,
		mood: 'neutral',
		topics: [
			{
				id: 'chess',
				question: 'Who is winning?',
				answer: 'White, for three moves now, though my partner has not noticed. He went to fetch more brandy an hour ago. I suspect he noticed.'
			},
			{
				id: 'ward',
				question: 'Why stay in the Trades Ward?',
				answer:
					'Because the North Ward is full of my relatives. Here nobody knows me, everything is for sale, and the walkways overhead mean one is never more than a bridge away from a better shop.'
			},
			{
				id: 'plinth',
				question: 'Have you been to the Plinth?',
				answer: 'Every tenday. Every god under one roof: one can pray to Waukeen for profit and to Tymora for luck without changing one\'s shoes.'
			}
		]
	}
];

// Just inside the front doors, south
export const partyStart: Point[] = [
	{ x: 575, y: 810 },
	{ x: 625, y: 810 },
	{ x: 675, y: 810 },
	{ x: 725, y: 810 }
];
