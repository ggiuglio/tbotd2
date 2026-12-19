import type { Character } from '$lib/engine/types';
import { DAGGER, guard, spots, townsfolk } from '../castle-waterdeep/kit';

const ID = 'blackstaff-tower';

// The warden at the tower door, and the apprentice who receives visitors at the desk inside
export const npcs: Character[] = [
	guard({
		id: `${ID}-warden`,
		name: 'The Warden',
		description: 'a tall figure in a black cloak with a grey hand stitched on the shoulder, watching the tower door without blinking',
		race: 'human',
		gender: 'female',
		position: { x: 690, y: 690 },
		topics: [
			{
				id: 'enter',
				question: 'May we go into the tower?',
				answer: 'The door is open, so you may. Into the hall, and no further. The tower decides the rest.'
			},
			{
				id: 'who',
				question: 'Who are you?',
				answer: 'One of the Gray Hands. We guard the city when the guard is not enough. Today, I guard this door.'
			}
		]
	}),
	townsfolk(
		{
			id: `${ID}-apprentice`,
			name: 'Apprentice Tarlen Mournbrook',
			description: 'a young wizard in black robes a size too large, ink on his nose, very anxious to be polite',
			race: 'human',
			gender: 'male',
			class: 'wizard',
			position: { x: 600, y: 295 },
			mood: 'friendly',
			inventory: { equipped: { rightHand: DAGGER }, carried: [] },
			topics: [
				{
					id: 'blackstaff',
					question: 'Can we see the Blackstaff?',
					answer: 'The Blackstaff is Vajra Safahr, Archmage of Waterdeep, and she is extremely busy. You may leave a message in the book. It writes itself, so speak clearly.'
				},
				{
					id: 'tower',
					question: 'What is this tower?',
					answer: 'The home of the Blackstaff since Khelben built it. It has no doors for the uninvited, and more rooms inside than outside. I got lost for two days my first month.'
				},
				{
					id: 'magic',
					question: 'Do you sell spells or potions?',
					answer: 'Oh, no, we do not sell anything. For potions, try the Spires of the Morning. For learning, the Font of Knowledge has a library almost as good as ours.'
				},
				{
					id: 'statue',
					question: 'Anything we should know about the tower?',
					answer: 'They say it answers those who ask by name. Look at old Khelben\'s statue in the courtyard, if you are curious. I did not tell you that.',
					friendlyOnly: true
				}
			]
		},
		{ int: 15, wis: 12 }
	)
];

// Just inside the courtyard gate
export const partyStart = spots(532, 855, 4, 45, 0);
