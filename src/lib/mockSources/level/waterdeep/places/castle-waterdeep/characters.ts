import type { Character } from '$lib/engine/types';
import { guard, spots, townsfolk } from './kit';

const ID = 'castle-waterdeep';

// The sergeant of the gate, a guard off duty in the guard room, the clerk of petitions and a petitioner waiting
export const npcs: Character[] = [
	guard({
		id: `${ID}-sergeant`,
		name: 'Sergeant Brannoc',
		description: 'a grizzled sergeant of the city guard in a green and gold tabard, a ledger of visitors under one arm',
		race: 'human',
		gender: 'male',
		position: { x: 800, y: 700 },
		topics: [
			{
				id: 'business',
				question: 'We would like to look around.',
				answer: 'This is the Castle, not a market. You may go as far as the petition hall and the guard room, and no further. Past that, it is the barracks and the armouries, and you are not the guard.'
			},
			{
				id: 'castle',
				question: 'What is done here?',
				answer: 'The city guard lives and trains here, the armouries are here, and the magistrate hears complaints against the guard in the hall. The Watch you will find in the streets, not here.'
			},
			{
				id: 'trouble',
				question: 'Any trouble in the city lately?',
				answer: 'There is always trouble. Smugglers at the docks, cults in the sewers, adventurers drunk in the Yawning Portal. Do not be the third kind.'
			}
		]
	}),
	guard({
		id: `${ID}-guard`,
		name: 'Guardsman Tibbit',
		description: 'a young guard with his helmet off, losing at cards to nobody',
		race: 'human',
		gender: 'male',
		position: { x: 330, y: 900 },
		mood: 'friendly',
		topics: [
			{
				id: 'life',
				question: 'How is life in the guard?',
				answer: 'Boring, mostly. Drills, watches on the walls, drills. Once a griffon landed on the barracks roof. That was a good day.'
			},
			{
				id: 'griffons',
				question: 'Griffons?',
				answer: 'The Griffon Cavalry, up on the mountain. Best fliers on the coast. You can see them at dawn, circling the Spires of the Morning.',
				friendlyOnly: true
			}
		]
	}),
	townsfolk(
		{
			id: `${ID}-clerk`,
			name: 'Clerk Amalra Fenn',
			description: 'a thin clerk in grey with a quill behind each ear, sorting petitions into piles nobody else understands',
			race: 'human',
			gender: 'female',
			position: { x: 800, y: 130 },
			topics: [
				{
					id: 'petition',
					question: 'How do we bring a petition?',
					answer: 'Write it on the roll at the lectern. The magistrate hears complaints against the guard; for anything else, the Palace below, where the Lords\' magisters sit.'
				},
				{
					id: 'palace',
					question: 'Where is the Palace?',
					answer: 'Downhill, a few streets east. Piergeiron\'s Palace, they still call it, though he is long dead. You cannot miss it: it is the biggest thing that is not a mountain.'
				}
			]
		},
		{ int: 13 }
	),
	townsfolk({
		id: `${ID}-petitioner`,
		name: 'Goodwife Marla Thane',
		description: 'a baker\'s wife clutching a written petition, flour still on her sleeves',
		race: 'human',
		gender: 'female',
		position: { x: 980, y: 380 },
		topics: [
			{
				id: 'why',
				question: 'What brings you here?',
				answer: 'A guard broke my cart and laughed about it. I will have my two gold from the city, if I have to wait here till midsummer.'
			}
		]
	})
];

// Just inside the castle door
export const partyStart = spots(732, 955, 4, 45, 0);
