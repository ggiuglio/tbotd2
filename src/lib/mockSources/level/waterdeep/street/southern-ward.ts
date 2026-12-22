import type { Character } from '$lib/engine/types';
import { townsfolk } from '../places/castle-waterdeep/kit';

// Folk going about their business on the street of the Drunken Calf, where a new game starts (waterdeep-d13):
// a porter carrying casks between the Drunken Calf and the Sword's Rest, going into each, and a lamplighter walking
// up and down the street. Their routes are in straight lines along the street, clear of the walls, each keeping
// to its own side so they pass each other
export const npcs: Character[] = [
	townsfolk({
		id: 'southern-ward-porter',
		name: 'Dunn the Porter',
		description: 'a broad-backed man with a cask on his shoulder and sawdust in his beard',
		race: 'human',
		gender: 'male',
		token: '/tokens/innkeeper.svg',
		position: { x: 2140, y: 3345 },
		gold: 3,
		topics: [
			{
				id: 'casks',
				question: 'What are you carrying?',
				answer: "Ale for the Calf, empties back to the Sword's Rest. They share a brewer and neither will admit it."
			}
		],
		routine: [
			{ inside: 'swords-rest-door', wait: 6 },
			{ to: { x: 1990, y: 3200 } },
			{ to: { x: 1930, y: 2980 } },
			{ to: { x: 1880, y: 2830 } },
			{ inside: 'drunken-calf-door', wait: 8 },
			{ to: { x: 1930, y: 2980 } },
			{ to: { x: 1990, y: 3200 } },
			{ to: { x: 2140, y: 3345 } }
		]
	}),
	townsfolk({
		id: 'southern-ward-lamplighter',
		name: 'Old Wenna',
		description: 'a stooped woman with a long brass pole, a lantern at its tip',
		race: 'human',
		gender: 'female',
		token: '/tokens/hermit.svg',
		position: { x: 1880, y: 2400 },
		gold: 1,
		topics: [
			{
				id: 'street',
				question: 'Is this street safe at night?',
				answer: 'Safer with the lamps lit, dearie. Mind the cellar of the Calf: the old crypt under it makes noises I do not like.'
			}
		],
		routine: [
			{ wait: 2 },
			{ to: { x: 2020, y: 2650 } },
			{ to: { x: 2030, y: 2950 } },
			{ to: { x: 2040, y: 3150 } },
			{ wait: 3 },
			{ to: { x: 2030, y: 2950 } },
			{ to: { x: 2020, y: 2650 } },
			{ to: { x: 1880, y: 2400 } }
		]
	})
];
