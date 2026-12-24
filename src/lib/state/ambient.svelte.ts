import { isMoveFinished, startMove, walkAhead, type MoveAnimation } from '$lib/engine/animation';
import { characterRadius } from '$lib/engine/characters';
import { distance, pointSegmentDistance } from '$lib/engine/geometry';
import { fits, isPathClear } from '$lib/engine/movement';
import type { Character, Point } from '$lib/engine/types';
import { logStore } from '$lib/controls/gameControls/log/store.svelte';
import { inReachOfDoor } from '$lib/rules/doors';
import { animationStore } from './animation.svelte';
import { charactersStore } from './characters.svelte';
import { mapStore } from './map.svelte';
import { tradeStore } from './trade.svelte';
import { turnsStore } from './turns.svelte';

// How often the NPCs take a step, in milliseconds: see tick()
export const AMBIENT_TICK_MS = 250;

// A stroll, in pixels per second: slower than the walks of the party, which are only shown fast. Taken in short
// steps, one each tick, so that an NPC sees who is in its way as it goes rather than only when it sets off
const STROLL_SPEED = 60;
const STRIDE = (STROLL_SPEED * AMBIENT_TICK_MS) / 1000;

// Closer than this to the point of a step, in pixels, the NPC is there
const ARRIVED = 2;

// Room left between an NPC and someone else's way, in pixels
const ROOM = 4;

// An NPC kept from walking on this many ticks in a row, e.g. by another coming the other way, steps aside:
// this many pixels across its way, to one side or the other
const BLOCKED_TICKS = 4;
const SIDESTEP = 45;
// Kept from a step this many ticks in all, stepping aside or not, e.g. with the party standing on its point,
// the NPC gives it up and goes on to the next
const GIVE_UP_TICKS = 24;

// Someone of the party walking: where they are shown now and the rest of their way
type Walker = { id: string; radius: number; ahead: Point[] };

// Outside combat the NPCs with a routine go about it at the same time as the party moves, without turns: see tick().
// Their steps are shown on the map like the party's walks, but do not hold up the player's clicks. An NPC that has
// gone inside somewhere is off the map, kept here until it comes back out
class AmbientStore {
	walks = $state.raw<MoveAnimation[]>([]);
	// Gone through a door, by id: as it will come back out, and when
	private away = new Map<string, { character: Character; until: number }>();
	// Standing still until then, by id
	private waiting = new Map<string, number>();
	// Ticks in a row each has been kept from walking on, by id: since it last stepped aside, and in all
	private blocked = new Map<string, number>();
	private stuck = new Map<string, number>();
	// Where each is stepping aside to, by id, before it goes on to the point of its step
	private detours = new Map<string, Point>();

	// Takes every NPC with a routine a step on, unless it is waiting; the page calls it every AMBIENT_TICK_MS while
	// outside combat. A walk goes a stride a tick, and only where nobody is: neither where the others are shown now
	// nor on the rest of the way of someone of the party walking. A step it cannot take yet is tried again the next
	// tick. The NPC acting, if any, does not go inside: the turns would be left without it. One being talked or traded
	// with stands still and waits, its routine taken up again where it left off when the party is done with it
	tick(now: number) {
		const map = mapStore.current;
		let characters = charactersStore.current;
		let changed = false;
		const started: MoveAnimation[] = [];

		const walkers = this.walkers(characters, now);
		// Everyone where they are shown: the party walking is not yet where it is going
		const shown = () =>
			characters.map((c) => {
				const walker = walkers.find((w) => w.id === c.id);
				return walker ? { ...c, position: walker.ahead[0] } : c;
			});

		for (const [id, { character, until }] of this.away) {
			const position = character.position;
			if (until > now || !fits(map, shown(), character, position) || inWay(character, position, walkers)) continue;
			this.away.delete(id);
			characters = [...characters, character];
			changed = true;
		}

		const busy = new Set([logStore.conversation?.npcId, tradeStore.npcId]);
		for (const npc of characters) {
			const routine = npc.routine;
			if (!routine?.length || npc.type !== 'PNG' || npc.dead || busy.has(npc.id)) continue;
			if ((this.waiting.get(npc.id) ?? 0) > now) continue;
			this.waiting.delete(npc.id);
			const index = (npc.routineStep ?? 0) % routine.length;
			const step = routine[index];
			const done = (index + 1) % routine.length;
			let next: Character = npc;
			if ('to' in step) {
				const detour = this.detours.get(npc.id);
				const goal = detour ?? step.to;
				const left = distance(npc.position, goal);
				const stride = left <= STRIDE ? goal : along(npc.position, goal, STRIDE);
				if (left <= ARRIVED) {
					if (detour) this.detours.delete(npc.id);
					else next = { ...npc, routineStep: done };
				} else if (this.canStep(npc, stride, shown(), walkers)) {
					this.blocked.delete(npc.id);
					this.stuck.delete(npc.id);
					started.push(startMove(npc, [stride], now, { speed: STROLL_SPEED, linear: true }));
					next = { ...npc, position: stride };
					// There, it goes on to the next step at once, without a tick standing still
					if (stride === goal) {
						if (detour) this.detours.delete(npc.id);
						else next = { ...next, routineStep: done };
					}
				} else {
					const stuck = (this.stuck.get(npc.id) ?? 0) + 1;
					this.stuck.set(npc.id, stuck);
					if (stuck >= GIVE_UP_TICKS) {
						this.stuck.delete(npc.id);
						this.blocked.delete(npc.id);
						this.detours.delete(npc.id);
						next = { ...npc, routineStep: done };
					} else {
						const aside = this.stepAside(npc, step.to, shown(), walkers);
						if (aside) this.detours.set(npc.id, aside);
						continue;
					}
				}
			} else if ('inside' in step) {
				const door = map.doors.find((d) => d.id === step.inside);
				if (npc.id === turnsStore.activeId) continue;
				next = { ...npc, routineStep: done };
				// Not at the door: the step is skipped
				if (door && inReachOfDoor(npc, door)) {
					characters = characters.filter((c) => c.id !== npc.id);
					this.away.set(npc.id, { character: next, until: now + step.wait * 1000 });
					changed = true;
					continue;
				}
			} else {
				this.waiting.set(npc.id, now + step.wait * 1000);
				next = { ...npc, routineStep: done };
			}
			if (next === npc) continue;
			characters = characters.map((c) => (c.id === npc.id ? next : c));
			changed = true;
		}

		if (changed) charactersStore.current = characters;
		if (started.length > 0) {
			const stepping = new Set(started.map((w) => w.id));
			this.walks = [...this.walks.filter((w) => !stepping.has(w.id)), ...started];
		}
	}

	// The party walking now, with the rest of each one's way
	private walkers(characters: Character[], now: number): Walker[] {
		const leader = animationStore.current;
		const walks = leader ? [leader, ...animationStore.followers] : [];
		return walks
			.filter((walk) => !isMoveFinished(walk, now))
			.flatMap((walk) => {
				const character = characters.find((c) => c.id === walk.id);
				return character ? [{ id: walk.id, radius: characterRadius(character), ahead: walkAhead(walk, now) }] : [];
			});
	}

	// Whether the NPC can walk straight to the point: clear of the walls and of everyone as shown, and off the way
	// of the party walking
	private canStep(npc: Character, to: Point, shown: Character[], walkers: Walker[]): boolean {
		const map = mapStore.current;
		return fits(map, shown, npc, to) && isPathClear(map, shown, npc, npc.position, to) && !inWay(npc, to, walkers);
	}

	// Where the NPC steps aside to, when it has been kept from walking to the point long enough: across its way,
	// on the side it can walk to, best one from which the point can be reached. Undefined while it waits on
	private stepAside(npc: Character, to: Point, shown: Character[], walkers: Walker[]): Point | undefined {
		const ticks = (this.blocked.get(npc.id) ?? 0) + 1;
		this.blocked.set(npc.id, ticks);
		if (ticks < BLOCKED_TICKS) return undefined;
		const map = mapStore.current;
		const length = distance(npc.position, to) || 1;
		const across = { x: (-(to.y - npc.position.y) / length) * SIDESTEP, y: ((to.x - npc.position.x) / length) * SIDESTEP };
		// Not always the same side first, so two in each other's way do not step the same way for ever
		const sides = Math.random() < 0.5 ? [1, -1] : [-1, 1];
		const spots = sides
			.map((side) => ({ x: npc.position.x + across.x * side, y: npc.position.y + across.y * side }))
			.filter((spot) => isPathClear(map, shown, npc, npc.position, spot) && !inWay(npc, spot, walkers));
		const spot = spots.find((s) => isPathClear(map, shown, npc, s, to)) ?? spots[0];
		if (spot) this.blocked.delete(npc.id);
		return spot;
	}

	// Lets go of the steps shown to the end
	prune(now: number) {
		if (this.walks.some((w) => isMoveFinished(w, now))) {
			this.walks = this.walks.filter((w) => !isMoveFinished(w, now));
		}
	}

	// The NPCs inside somewhere, as they will come back out: they belong to the level all the same,
	// to keep when the party leaves it or the game is saved
	awayCharacters(): Character[] {
		return [...this.away.values()].map((a) => a.character);
	}

	// Another level, or another game: nothing walks, waits or is away any more
	clear() {
		this.walks = [];
		this.away.clear();
		this.waiting.clear();
		this.blocked.clear();
		this.stuck.clear();
		this.detours.clear();
	}
}

// The point this many pixels from one point towards another
function along(from: Point, to: Point, pixels: number): Point {
	const length = distance(from, to);
	return { x: from.x + ((to.x - from.x) / length) * pixels, y: from.y + ((to.y - from.y) / length) * pixels };
}

// Whether the character standing at the point would be in the way of someone of the party walking
function inWay(character: Character, at: Point, walkers: Walker[]): boolean {
	const room = characterRadius(character) + ROOM;
	return walkers.some((walker) => {
		if (walker.id === character.id) return false;
		const reach = room + walker.radius;
		if (walker.ahead.length === 1) return distance(at, walker.ahead[0]) < reach;
		return walker.ahead.some((p, i) => i > 0 && pointSegmentDistance(at, walker.ahead[i - 1], p) < reach);
	});
}

export const ambientStore = new AmbientStore();
