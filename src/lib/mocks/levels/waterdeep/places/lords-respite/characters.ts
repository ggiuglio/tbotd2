import type { Character, Point } from '$lib/engine/types';

// Only a warden of the City of the Dead, sweeping between the tombs
export const npcs: Character[] = [
	{
		id: 'lords-respite-warden',
		name: 'Warden Iliss Morn',
		description: 'a grey-haired woman in the black-and-silver tabard of the wardens of the City of the Dead, a broom in hand',
		type: 'PNG',
		size: 'medium',
		position: { x: 640, y: 580 },
		level: 1,
		race: 'human',
		gender: 'female',
		abilities: { str: 10, dex: 10, con: 11, int: 12, wis: 14, cha: 10 },
		hp: { current: 5, max: 5 },
		baseMovement: 9,
		inventory: {
			equipped: {},
			carried: [{ id: 'club', name: 'Warden\'s Staff', type: 'weapon', quantity: 1, weight: 2, damage: { count: 1, sides: 4 }, strike: 'smash' }]
		},
		gold: 4,
		mood: 'neutral',
		topics: [
			{
				id: 'tomb',
				question: 'Whose tomb is this?',
				answer:
					'The Lords of Waterdeep: the masked ones, who rule and are never named. When one dies in office they lie here, still masked. No one comes to mourn them. No one knows who to mourn.'
			},
			{
				id: 'rules',
				question: 'Are we allowed in here?',
				answer:
					'By day, quietly. The gates of the City of the Dead shut at dusk and no living soul stays after. Touch nothing: the Lords\' tombs are watched by more than me.'
			},
			{
				id: 'crypts',
				question: 'What else is there to see?',
				answer:
					'The great families have their mausoleums here. The Cassalanters, west of here, and the Brandaths south. Their doors open on more room than the stone holds: wizard-work, every crypt in this park.'
			},
			{
				id: 'great-tomb',
				question: 'What is in the great tomb?',
				friendlyOnly: true,
				answer:
					'A Lord\'s silver mask, they say, from the days of Ahghairon. Its key was hidden by the masons "with one of the Lords who watches the east". I have never looked. I sweep.'
			}
		]
	}
];

// In the vestibule, just inside the front door
export const partyStart: Point[] = [
	{ x: 490, y: 850 },
	{ x: 550, y: 850 },
	{ x: 610, y: 850 },
	{ x: 520, y: 795 },
	{ x: 580, y: 795 }
];
