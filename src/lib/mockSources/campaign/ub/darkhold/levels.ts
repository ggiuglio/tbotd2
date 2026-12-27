import type { SourceLevel } from '$lib/mockSources/types';
import { alchemistShop } from './alchemist-shop';
import { coachOffice } from './coach-office';
import { hall, HALL_ID } from './hall-of-justice';
import { tower } from './tower';
import { garden, GARDEN_ID, TOWER_ID } from './tower-garden';
import { OFFICE_ID, SHOP_ID, town, TOWN_ID } from './town';

// The levels of Darkhold, one per scene, by these ids
export const TOWER_LEVEL = 'darkhold-alchemist';
export const TZEL_LEVEL = 'darkhold-tzel';
export const GATE_LEVEL = 'darkhold-gate';

export const darkholdLevels: SourceLevel[] = [
	// Scene 1: the garden of the alchemist's tower, with the orc in it, and the tower as the place to go into
	{
		id: TOWER_LEVEL,
		name: "The alchemist's tower",
		start: GARDEN_ID,
		main: {
			maps: [{ id: GARDEN_ID, name: garden.name, map: garden.map, partyStart: garden.partyStart, arrivals: garden.arrivals }],
			npcs: garden.npcs.map((npc) => ({ ...npc, tile: GARDEN_ID }))
		},
		places: [
			{
				id: TOWER_ID,
				description: 'The tower of a rival alchemist: his laboratory on the ground floor, his study above.',
				...tower
			}
		]
	},
	// Scene 2: the Hall of Justice, Tzel's office and the prison under it, all on one map
	{
		id: TZEL_LEVEL,
		name: 'The Hall of Justice',
		start: HALL_ID,
		main: {
			maps: [{ id: HALL_ID, name: hall.name, map: hall.map, partyStart: hall.partyStart }],
			npcs: hall.npcs.map((npc) => ({ ...npc, tile: HALL_ID }))
		},
		places: []
	},
	// Scene 3: the market square of Darkhold and the streets round it, with the coach office and Rondel's shop as the
	// places to go into
	{
		id: GATE_LEVEL,
		name: 'Darkhold',
		start: TOWN_ID,
		main: {
			maps: [{ id: TOWN_ID, name: town.name, map: town.map, partyStart: town.partyStart, arrivals: town.arrivals }],
			npcs: town.npcs.map((npc) => ({ ...npc, tile: TOWN_ID }))
		},
		places: [
			{
				id: OFFICE_ID,
				description: 'Where the tickets for the coach to Waterdeep are sold: a counter, a clerk, and no questions.',
				...coachOffice
			},
			{
				id: SHOP_ID,
				description: "Rondel's alchemist shop: remedies in front, and in the laboratory behind, the forgery kit. The castle's men are searching it.",
				...alchemistShop
			}
		]
	}
];
