import type { Character, Point } from '$lib/engine/types';

const townsfolk = { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 };

// The guildmaster in the meeting hall; a journeyman in the workshop, who sells the guild's carvings;
// and an apprentice dusting the statues
export const npcs: Character[] = [
	{
		id: 'house-of-fine-carvers-guildmaster',
		name: 'Master Orlen Vask',
		description: 'an old gnome with spectacles on a chain and sawdust in his white beard',
		type: 'PNG',
		size: 'medium',
		gender: 'male',
		race: 'gnome',
		position: { x: 545, y: 250 },
		level: 1,
		abilities: { ...townsfolk, str: 8, dex: 13, int: 14, wis: 12 },
		hp: { current: 4, max: 4 },
		baseMovement: 7,
		inventory: { equipped: {}, carried: [{ id: 'spectacles', name: 'Spectacles', type: 'miscellanea', quantity: 1, weight: 0.1 }] },
		gold: 30,
		mood: 'friendly',
		topics: [
			{
				id: 'guild',
				question: 'What is this guild?',
				answer:
					'The Guild of Fine Carvers: woodcarvers, ivory carvers, the makers of every carved door, banister and bedpost from the Castle to the Trollwall. We train the apprentices, set the prices, and make sure no hack sells a chair as a masterwork.'
			},
			{
				id: 'walkways',
				question: 'Did your guild build the walkways?',
				answer:
					'The carved railings, yes. The walkways themselves, the carpenters, who did not ask our advice and should have. One fell on Tuesday. Not one of our railings broke.'
			},
			{
				id: 'griffon',
				question: 'Who is the griffon in the workshop for?',
				answer:
					'A commission for the Plinth, to stand by the doors. The priests could not agree on which god it should honour, so it will honour all of them, and none will be pleased.'
			}
		]
	},
	{
		id: 'house-of-fine-carvers-journeyman',
		name: 'Saffi Dunmere',
		description: 'a young woman in a leather apron, a chisel in one hand and a curl of walnut in her hair',
		type: 'PNG',
		size: 'medium',
		gender: 'female',
		position: { x: 820, y: 310 },
		level: 1,
		abilities: { ...townsfolk, dex: 14, wis: 11 },
		hp: { current: 5, max: 5 },
		baseMovement: 9,
		inventory: {
			equipped: {},
			carried: [
				{ id: 'carved-holy-symbol', name: 'Carved Holy Symbol', type: 'amulet', quantity: 4, weight: 0.2, forSale: true, price: 5 },
				{ id: 'carved-figurine', name: 'Carved Figurine', type: 'miscellanea', quantity: 5, weight: 0.5, forSale: true, price: 3 },
				{
					id: 'quarterstaff',
					name: 'Carved Quarterstaff',
					type: 'twoHandedWeapon',
					quantity: 2,
					weight: 4,
					damage: { count: 1, sides: 6 },
					strike: 'smash',
					forSale: true,
					price: 4
				},
				{ id: 'club', name: 'Club', type: 'weapon', quantity: 2, weight: 2, damage: { count: 1, sides: 4 }, strike: 'smash', forSale: true, price: 1 },
				{ id: 'shield', name: 'Oak Shield', type: 'shield', quantity: 1, weight: 6, armorClassBonus: 2, forSale: true, price: 12 }
			]
		},
		gold: 25,
		mood: 'friendly',
		topics: [
			{
				id: 'work',
				question: 'What are you working on?',
				answer: 'A door for a merchant on the Street of Silks: his whole family, carved as a hunting party. He wants his wife to look younger and himself to look taller.'
			},
			{
				id: 'sell',
				question: 'Do you sell anything?',
				answer: 'Whatever is finished and paid for by the guild. Holy symbols for the Plinth\'s pilgrims, staves, figurines. The guild takes its share; you get the best wood in the city.'
			},
			{
				id: 'butchers',
				question: 'Any news from the street?',
				answer:
					'The Guild of Butchers out in the Field Ward ordered a new sign from us and then sent a man to say never mind. He looked scared out of his apron. Something going on out there.'
			}
		]
	},
	{
		id: 'house-of-fine-carvers-apprentice',
		name: 'Tibbet',
		description: 'a skinny boy with a feather duster, dusting the same statue for the fifth time',
		type: 'PNG',
		size: 'medium',
		gender: 'male',
		position: { x: 350, y: 600 },
		level: 1,
		abilities: { ...townsfolk, str: 8, dex: 12, wis: 9 },
		hp: { current: 3, max: 3 },
		baseMovement: 9,
		inventory: { equipped: {}, carried: [{ id: 'duster', name: 'Feather Duster', type: 'miscellanea', quantity: 1, weight: 0.5 }] },
		gold: 0,
		mood: 'friendly',
		topics: [
			{
				id: 'apprentice',
				question: 'How long have you been an apprentice?',
				answer: 'Two years. I have been let near a chisel twice. Mostly I dust. Master Vask says dusting teaches you to see the grain.'
			},
			{
				id: 'secret',
				question: 'Know any secrets about this place?',
				friendlyOnly: true,
				answer: 'The carved chest of drawers in here has a drawer nobody is supposed to know about, under the bottom one. Master Vask keeps money in it. I did not tell you.'
			}
		]
	}
];

// Just inside the great doors, south
export const partyStart: Point[] = [
	{ x: 275, y: 860 },
	{ x: 325, y: 860 },
	{ x: 375, y: 860 },
	{ x: 425, y: 860 }
];
