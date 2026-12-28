// Writes the campaigns and the levels of src/lib/mockSources as JSON in src/lib/mocks, where the game reads them:
// run with node scripts/build-mocks.mjs, after changing anything in the sources.
// - campaign/<id>.json: a campaign
// - level/<id>/level.json: a level, without its maps and with only the name and the description of each of its places
// - level/<id>/maps/<map id>.json: a map of the main location of the level
// - level/<id>/places/<place id>.json: a place of the level
// Every map is written the same way, with its walls short: see storedMap().
// The other files a level has there (for Waterdeep the places, wards and street names of the city, written by
// scripts/waterdeep) are left alone
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import type { GameMap } from '$lib/engine/types';
import { storedMap } from '$lib/level/storedMap';
import { campaigns, levels } from '$lib/mockSources';

const OUT = 'src/lib/mocks';

// One thing per line, but a list of numbers (a line of walls) on one
function write(file: string, data: unknown) {
	const text = JSON.stringify(data, null, '\t').replace(/\[\s+(-?[\d.e+]+(?:,\s+-?[\d.e+]+)*)\s+\]/g, (_, numbers: string) =>
		`[${numbers.replace(/\s+/g, ' ')}]`
	);
	writeFileSync(`${OUT}/${file}`, text + '\n');
}

// A hidden section names the door that displays it: without one, or with one the map has not, it would stay hidden
function checkSections(where: string, map: GameMap) {
	for (const { id, view, door } of map.sections ?? []) {
		if (view === 'hide' && !map.doors.some((d) => d.id === door))
			throw new Error(`${where}: the hidden section ${id} names the door ${door}, which the map has not`);
	}
}

// The events of a map name its doors, and its objects and their actions, by id: one that names something the map
// has not would never happen, and nothing would say so
function checkEvents(where: string, map: GameMap) {
	const doors = [...map.doors, ...map.objects.flatMap((o) => (o.secret?.door ? [o.secret.door] : []))].map((d) => d.id);
	const ids = new Set<string>();
	for (const { id, trigger } of map.events ?? []) {
		const missing =
			trigger.type === 'doorOpened'
				? trigger.doors.filter((d) => !doors.includes(d)).map((d) => `door ${d}`)
				: trigger.type === 'leaving'
					? doors.includes(trigger.door) ? [] : [`door ${trigger.door}`]
					: trigger.type === 'objectAction'
						? map.objects.some((o) => o.id === trigger.object && o.actions?.some((a) => a.id === trigger.action))
							? []
							: [`action ${trigger.action} of object ${trigger.object}`]
						: [];
		if (missing.length > 0) throw new Error(`${where}: the event ${id} names ${missing.join(', ')}, which the map has not`);
		if (ids.has(id)) throw new Error(`${where}: two events are called ${id}`);
		ids.add(id);
	}
}

mkdirSync(`${OUT}/campaign`, { recursive: true });
for (const file of readdirSync(`${OUT}/campaign`)) rmSync(`${OUT}/campaign/${file}`);
for (const campaign of campaigns) write(`campaign/${campaign.id}.json`, campaign);

let maps = 0;
let places = 0;
for (const level of levels) {
	const folder = `level/${level.id}`;
	for (const kind of ['maps', 'places']) {
		rmSync(`${OUT}/${folder}/${kind}`, { recursive: true, force: true });
		mkdirSync(`${OUT}/${folder}/${kind}`, { recursive: true });
	}
	const { main, places: all, ...rest } = level;
	for (const area of [...main.maps, ...all]) {
		checkEvents(`${level.id}/${area.id}`, area.map);
		checkSections(`${level.id}/${area.id}`, area.map);
	}
	write(`${folder}/level.json`, {
		...rest,
		main: { npcs: main.npcs },
		places: all.map(({ id, name, description }) => ({ id, name, description }))
	});
	for (const map of main.maps) write(`${folder}/maps/${map.id}.json`, { ...map, map: storedMap(map.map) });
	for (const place of all) write(`${folder}/places/${place.id}.json`, { ...place, map: storedMap(place.map) });
	maps += main.maps.length;
	places += all.length;
}

console.log(`${campaigns.length} campaigns, ${levels.length} levels, ${maps} maps, ${places} places written to ${OUT}`);
