import type { Campaign } from '$lib/campaign/types';
import { WATERDEEP_ID } from '$lib/mockSources/level/waterdeep';
import { party } from '$lib/mockSources/party';

// Free play: the starting party in Waterdeep, with no story. One chapter with one scene that never ends
export const freePlay: Campaign = {
	id: 'free-play',
	name: 'Free play',
	characters: party,
	chapters: [
		{
			id: 'free-play-waterdeep',
			name: 'Waterdeep',
			intro: 'A party of adventurers in Waterdeep, with no story to follow.',
			team: party.map((member) => member.id),
			scenes: [
				{
					id: 'free-play',
					name: 'Free play',
					description: 'The city of Waterdeep lies open: its streets, its taverns, and whatever is under them.',
					characters: party.map((member) => member.id),
					level: WATERDEEP_ID
				}
			]
		}
	]
};
