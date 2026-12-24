import { NPC_TEAM, PARTY_TEAM, teamOf } from '$lib/engine/characters';
import type { Character } from '$lib/engine/types';

// Who is in which team is in the engine, as moving needs it too: see teamOf()
export { NPC_TEAM, PARTY_TEAM, teamOf };

// Two NPC teams are at war when either names the other among its foes (Character.foes)
function atWar(a: Character, b: Character): boolean {
	return (a.foes?.includes(teamOf(b)) || b.foes?.includes(teamOf(a))) === true;
}

// Those of one team are friends. With the party, it is each NPC's own mood that counts: the friendly ones
export function areFriends(a: Character, b: Character): boolean {
	if (teamOf(a) === teamOf(b)) return true;
	if (a.type === 'PG') return b.mood === 'friendly';
	if (b.type === 'PG') return a.mood === 'friendly';
	return false;
}

// The party's enemies are the NPCs hostile to it, whatever their team. Two NPCs are enemies when their teams
// are at war; within a team nobody is
export function areEnemies(a: Character, b: Character): boolean {
	if (teamOf(a) === teamOf(b)) return false;
	if (a.type === 'PG') return b.mood === 'hostile';
	if (b.type === 'PG') return a.mood === 'hostile';
	return atWar(a, b);
}

// Whether the NPC has someone to fight among those in play: the party when it is hostile to it,
// or a living NPC of a team at war with its own
export function hasEnemies(npc: Character, inPlay: Character[]): boolean {
	if (npc.mood === 'hostile') return true;
	if (!npc.foes?.length) return false;
	return inPlay.some((c) => c.type === 'PNG' && !c.dead && areEnemies(npc, c));
}
