import type { GameMap, Point } from '$lib/engine/types';
import type { SourceLevel } from '$lib/mockSources/types';
import { map as streetMap } from '$lib/mockSources/level/street/map';
import { hall, HALL_ID } from './hall-of-justice';
import { tower } from './tower';
import { garden, GARDEN_ID, TOWER_ID } from './tower-garden';

// The levels of Darkhold, one per scene, by these ids
export const TOWER_LEVEL = 'darkhold-alchemist';
export const TZEL_LEVEL = 'darkhold-tzel';
export const GATE_LEVEL = 'darkhold-gate';

// The levels still without maps of their own borrow the maps of others, empty and with every door that led
// somewhere else now leading nowhere, so the party stays in the scene: one map, with no places
function placeholder(id: string, name: string, map: GameMap, partyStart: Point[]): SourceLevel {
	return {
		id,
		name,
		start: id,
		main: {
			maps: [{ id, name, map: { ...map, doors: map.doors.map(({ leadsTo: _, ...door }) => door) }, partyStart }],
			npcs: []
		},
		places: []
	};
}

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
	// For now the street in front of the old manor
	placeholder(GATE_LEVEL, 'The gate of Darkhold', streetMap, [
		{ x: 180, y: 400 },
		{ x: 180, y: 450 },
		{ x: 180, y: 500 },
		{ x: 180, y: 550 },
		{ x: 240, y: 475 }
	])
];
