import type { Character, Point } from '$lib/engine/types';

// The guildmistress in her office, a journeyman at work on the longboat and the clerk of the drafting room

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

export const npcs: Character[] = [
	npc({
		id: 'shipwrights-house-guildmistress',
		name: 'Varra Oakhull',
		gender: 'female',
		race: 'human',
		description: 'a tall grey-haired woman in a blue coat with brass buttons, a pair of dividers in her hand',
		position: { x: 1120, y: 580 },
		level: 2,
		abilities: { str: 11, dex: 10, con: 11, int: 15, wis: 13, cha: 13 },
		hp: { current: 8, max: 8 },
		gold: 80,
		inventory: {
			equipped: {},
			carried: [
				{ id: 'shipwrights-house-strongbox-key', name: 'Brass Key', type: 'miscellanea', quantity: 1, weight: 0.1, unlocks: ['shipwrights-house-strongbox'] }
			]
		},
		topics: [
			{
				id: 'guild',
				question: 'What is this place?',
				answer:
					'The Shipwrights\' House, hall of the Guild of Shipwrights, Fair and Free. Every hull that leaves Waterdeep was laid down by one of ours. You are standing in four hundred years of sawdust.'
			},
			{
				id: 'ship',
				question: 'Who is the ship with no name for?',
				answer: 'A private client. The guild does not discuss its clients. Good day.'
			},
			{
				id: 'client',
				question: 'Please, who ordered the ship with no name?',
				friendlyOnly: true,
				answer:
					'Between us: a Calishite paid in gold bars, through a factor at the Shippers\' Hall. The plans have holds hidden in the bilge. I do not like it, but the guild needs the gold.'
			}
		]
	}),
	npc({
		id: 'shipwrights-house-tobin',
		name: 'Tobin Adze',
		gender: 'male',
		race: 'human',
		description: 'a sunburnt journeyman with sawdust in his beard, fitting a plank to the longboat',
		position: { x: 500, y: 700 },
		abilities: { str: 14, dex: 12, con: 12, int: 10, wis: 10, cha: 11 },
		hp: { current: 6, max: 6 },
		mood: 'friendly',
		gold: 3,
		topics: [
			{ id: 'boat', question: 'What are you building?', answer: 'A longboat for the apprentices to learn on. Then we take it apart and they build it again. Twelve times, this one.' },
			{
				id: 'drink',
				question: 'Where do shipwrights drink?',
				answer: 'The Skewered Serpent, right next door, or the Hanged Man if we are feeling sorry for ourselves. Never the Bloody Fist: we need our hands.'
			},
			{
				id: 'nights',
				question: 'Anything odd going on?',
				friendlyOnly: true,
				answer: 'Master Varra keeps a ship\'s plan locked away, and works on it at night. A big ship, with holds where holds should not be.'
			}
		]
	}),
	npc({
		id: 'shipwrights-house-ebbet',
		name: 'Ebbet Quill',
		gender: 'male',
		race: 'gnome',
		description: 'a fussy gnome clerk with ink on his fingers and spectacles on his forehead',
		position: { x: 380, y: 200 },
		baseMovement: 7,
		abilities: { str: 7, dex: 11, con: 10, int: 15, wis: 11, cha: 9 },
		gold: 6,
		topics: [
			{ id: 'who', question: 'Who are you?', answer: 'Ebbet Quill, clerk of plans. Please do not touch the plans. Please do not breathe on the plans.' },
			{
				id: 'shippers',
				question: 'Who are the Shippers?',
				answer: 'The Shippers\' Hall, east of here. They move cargo, we build what carries it. They pay late, and they ask strange things lately.'
			}
		]
	})
];

// Just inside the great doors, south
export const partyStart: Point[] = [
	{ x: 440, y: 960 },
	{ x: 500, y: 960 },
	{ x: 560, y: 960 },
	{ x: 470, y: 910 },
	{ x: 530, y: 910 }
];
