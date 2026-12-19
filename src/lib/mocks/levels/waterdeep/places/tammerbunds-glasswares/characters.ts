import type { Character, Item, Point, Topic } from '$lib/engine/types';

const ID = 'tammerbunds-glasswares';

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

export const npcs: Character[] = [
	npc(
		'apprentice',
		'Wenna Coldwater',
		'a freckled apprentice in a leather apron, wrapping a decanter in straw',
		{ x: 495, y: 270 },
		[
			{
				id: 'shop',
				question: 'What do you sell?',
				answer: 'Bottles, flasks and vials for the alchemists; lenses and spectacles; goblets for the nobles. Master Tammerbund\'s glass rings like a bell. Tap one!'
			},
			{
				id: 'master',
				question: 'Where is Master Tammerbund?',
				answer: 'At the furnace, through the back. He does not like to be disturbed mid-gather, so wait till the glass is on the pipe.'
			}
		],
		{
			gender: 'female',
			race: 'human',
			mood: 'friendly',
			gold: 40,
			inventory: {
				equipped: {},
				carried: [
					forSale('empty-vial', 'Empty Vial', 10, 0.1, 1),
					forSale('glass-flask', 'Glass Flask', 6, 1, 1),
					forSale('lens', 'Magnifying Lens', 1, 0.2, 50),
					forSale('spectacles', 'Spectacles', 2, 0.1, 10),
					forSale('crystal-goblet', 'Crystal Goblet', 4, 0.5, 5),
					forSale('lantern', 'Glass Lantern', 2, 2, 6)
				]
			}
		}
	),
	npc(
		'tammerbund',
		'Master Tammerbund',
		'an old glassblower with singed eyebrows and forearms like a smith\'s, turning a blowpipe',
		{ x: 680, y: 270 },
		[
			{
				id: 'glass',
				question: 'How is glass made?',
				answer: 'Sand, potash, lime and fire, and fifty years of practice. The colour is the secret: gold for ruby, cobalt for blue. Mine is the best in the city, and I will not say why.'
			},
			{
				id: 'rubies',
				question: 'Do you make glass rubies?',
				answer: 'For the theatres, for costumes. Not to cheat anyone with!'
			},
			{
				id: 'buyer',
				question: 'Who ordered red glass cut like stones?',
				friendlyOnly: true,
				answer: 'A smooth fellow from Baldur\'s Gate, staying at the Golden Harp. Said it was for a masque at Gounar\'s. A masque! I should have known. Tell Halazar, with my apologies.'
			}
		],
		{ gender: 'male', race: 'human', abilities: { str: 13, dex: 12, con: 12, int: 12, wis: 11, cha: 9 }, hp: { current: 6, max: 6 }, gold: 55 }
	)
];

// Just inside the shop door
export const partyStart: Point[] = [
	{ x: 160, y: 395 },
	{ x: 210, y: 395 },
	{ x: 260, y: 395 },
	{ x: 310, y: 395 },
	{ x: 360, y: 395 }
];
