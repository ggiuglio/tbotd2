import type { Character, Point } from '$lib/engine/types';

// The keeper behind the bar, a dancer in the dressing room and a caravan master taking his ease in the parlour
export const npcs: Character[] = [
	{
		id: 'jade-dancer-keeper',
		token: '/tokens/innkeeper.svg',
		name: 'Orvan Tull',
		description: 'a plump man in a green waistcoat, polishing cups and humming along with no music',
		type: 'PNG',
		size: 'medium',
		position: { x: 800, y: 155 },
		level: 1,
		race: 'human',
		gender: 'male',
		abilities: { str: 10, dex: 10, con: 10, int: 11, wis: 10, cha: 12 },
		hp: { current: 4, max: 4 },
		baseMovement: 9,
		inventory: {
			equipped: {},
			carried: [
				{ id: 'club', name: 'Club', type: 'weapon', quantity: 1, weight: 2, damage: { count: 1, sides: 4 }, strike: 'smash' },
				{ id: 'ale', name: 'Mug of Ale', type: 'miscellanea', quantity: 8, weight: 1, forSale: true, price: 1 },
				{ id: 'wine', name: 'Cup of Amnian Wine', type: 'miscellanea', quantity: 6, weight: 1, forSale: true, price: 2 },
				{ id: 'rations', name: 'Rations', type: 'miscellanea', quantity: 4, weight: 2, forSale: true, price: 2 }
			]
		},
		gold: 60,
		mood: 'neutral',
		topics: [
			{
				id: 'statue',
				question: 'Does that statue really dance?',
				answer:
					'Every night, and twice when the lute is good. Elf-work, they say, older than the city wall. Look all you like, but hands off: she is the house.'
			},
			{
				id: 'place',
				question: 'What sort of place is this?',
				answer:
					'A festhall for folk off the road: caravan guards, drovers, merchants with dust still on them. Dancing, wine, a soft seat. No brawling: for that, go to the Full Cup.'
			},
			{
				id: 'ward',
				question: 'Where else is there to go around here?',
				answer:
					'South, towards the Gate, the Full Cup for haulers, the Spouting Fish, and the Sword\'s Rest if you want a bed. West, Bellister\'s Hand sells everything a caravan needs.'
			}
		]
	},
	{
		id: 'jade-dancer-dancer',
		name: 'Sefla Mirrin',
		description: 'a slender dancer in green silks, tying ribbons on her ankles',
		type: 'PNG',
		size: 'medium',
		position: { x: 1080, y: 380 },
		level: 1,
		race: 'half-elf',
		gender: 'female',
		abilities: { str: 8, dex: 14, con: 10, int: 10, wis: 11, cha: 14 },
		hp: { current: 4, max: 4 },
		baseMovement: 9,
		inventory: {
			equipped: {},
			carried: [
				{ id: 'brass-key', name: 'Little Brass Key', type: 'miscellanea', quantity: 1, weight: 0, unlocks: ['jade-dancer-chest'] }
			]
		},
		gold: 5,
		mood: 'friendly',
		topics: [
			{
				id: 'dance',
				question: 'Do you dance with the statue?',
				answer:
					'Around her. She leads, though. When she turns, we turn: the crowd thinks we practised it for months.'
			},
			{
				id: 'collector',
				question: 'Anything strange going on lately?',
				friendlyOnly: true,
				answer:
					'A man in a grey cloak has come three nights running, asking what the statue weighs and when we close. Orvan laughs at it. I don\'t.'
			},
			{
				id: 'gate',
				question: 'What is this ward like?',
				answer:
					'Dust and wagons. Everyone coming up from the south comes through the South Gate, so you hear every tongue there is on these streets.'
			}
		]
	},
	{
		id: 'jade-dancer-caravan-master',
		name: 'Haddo Breem',
		description: 'a sunburnt caravan master with his boots off, a cup of wine in his fist',
		type: 'PNG',
		size: 'medium',
		position: { x: 1180, y: 620 },
		level: 1,
		race: 'human',
		gender: 'male',
		abilities: { str: 11, dex: 10, con: 12, int: 11, wis: 12, cha: 10 },
		hp: { current: 5, max: 5 },
		baseMovement: 9,
		inventory: {
			equipped: {},
			carried: [{ id: 'dagger', name: 'Dagger', type: 'weapon', quantity: 1, weight: 1, damage: { count: 1, sides: 4 }, strike: 'slash' }]
		},
		gold: 35,
		mood: 'neutral',
		topics: [
			{
				id: 'road',
				question: 'Where are you headed?',
				answer:
					'Back down the Trade Way to Amn, in ten days, with wool and Waterdeep glass. I could use more guards: the road past Daggerford has had bandits this spring.'
			},
			{
				id: 'outfit',
				question: 'Where would we get gear for the road?',
				answer:
					'Bellister\'s Hand. Old Bellister has rope, packs and blades, and he does not cheat you more than is decent.'
			}
		]
	}
];

// Just inside the front door
export const partyStart: Point[] = [
	{ x: 440, y: 850 },
	{ x: 500, y: 850 },
	{ x: 560, y: 850 },
	{ x: 470, y: 795 },
	{ x: 530, y: 795 }
];
