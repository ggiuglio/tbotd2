import type { Point } from '$lib/engine/types';
import type { LogEvent } from './events';
import { formatCheck, itemLabel } from './format';
import { logStore } from './store.svelte';
import type { LogEntry } from './types';

// Writes what happened to the log. Talking to someone opens the conversation with them,
// looking at an object offers what can be done with it
export function log(event: LogEvent) {
	logStore.add(describe(event));
	if (event.type === 'talkedTo') logStore.startConversation(event.actor.id, event.npc.id);
	const obj = event.type === 'saw' ? event.sighting.object : undefined;
	if (obj) logStore.startExamination(event.actor.id, obj.id);
}

// The entry for an event: who did it, and the text
export function describe(event: LogEvent): LogEntry {
	const entry = (action: string) => ({ character: event.actor.name, action });

	switch (event.type) {
		case 'turnEnded':
			return entry('ends turn');
		case 'noTime':
			return entry(`has no time left to ${event.action}`);
		case 'died':
			return entry('dies');

		case 'sawNothing':
			return entry('sees nothing of note');
		case 'cannotSeeThere':
			return entry('cannot see there');
		case 'saw':
			return entry(`sees ${event.sighting.description}`);
		case 'cannotSee':
			return entry(`cannot see ${event.target.name}`);

		case 'noOneToTalkTo':
			return entry('finds no one to talk to there');
		case 'talkedTo':
			return entry(`Hi ${event.npc.name}!`);
		case 'said':
			return entry(`"${event.text}"`);
		case 'refusedToAnswer':
			return entry('glares and refuses to answer');
		case 'alreadyFriendly':
			return entry(`speaks with ${event.npc.name}, who is already friendly`);
		case 'taunted':
			return entry(`taunts ${event.npc.name}, who ${moodChange(event.before, event.after)}`);
		case 'diplomacy':
			return entry(
				`tries diplomacy with ${event.npc.name}: ${formatCheck(event.check)}; ` +
					`${event.npc.name} ${moodChange(event.before, event.after)}`
			);

		case 'noOneToAttack':
			return entry('finds no one to attack there');
		case 'targetDead':
			return entry(
				event.action === 'attack'
					? `leaves ${event.target.name} alone, already dead`
					: `cannot talk to ${event.target.name}, who is dead`
			);
		case 'noWeapon':
			return entry('has no weapon to attack with');
		case 'cannotReach':
			return entry(`cannot reach ${event.target.name}`);
		case 'attackRolled': {
			const { attack, check } = event;
			const verb = event.opportunity ? 'makes an opportunity attack on' : 'attacks';
			const penalties = [
				attack.rangePenalty ? `${attack.rangePenalty} range` : '',
				attack.cover ? `${attack.coverPenalty} for ${attack.cover}/4 cover` : ''
			].filter(Boolean);
			const notes = penalties.length ? ` (${penalties.join(', ')})` : '';
			return entry(
				`${verb} ${event.target.name} with ${attack.weapon.name}${notes}: ${formatCheck(check)}`
			);
		}
		case 'damaged':
			return entry(
				`deals ${event.damage} damage to ${event.target.name}, ${event.hp.current}/${event.hp.max} HP left`
			);

		case 'outOfReach':
			return entry(`is too far away to reach ${event.object.description}`);
		case 'searched': {
			const what = event.kind === 'trap' ? 'for traps' : 'closely';
			const verb = event.kind === 'trap' ? 'searches' : 'inspects';
			const outcome = event.found ? `finds ${event.found.description}` : 'finds nothing';
			return entry(`${verb} ${event.object.description} ${what} and ${outcome}`);
		}
		case 'opened':
			return entry(`opens ${event.object.description}`);
		case 'objectAction':
			return entry(event.action.result);
		case 'itemGone':
			return entry('finds it is no longer there');
		case 'took':
			return entry(`takes ${itemLabel(event.item)} from ${event.object.description}`);
		case 'stored':
			return entry(`puts ${itemLabel(event.item)} in ${event.object.description}`);

		case 'alreadyNextTo':
			return entry(`is already next to ${event.name}`);
		case 'cannotGetThere':
			return entry(event.name ? `cannot get next to ${event.name}` : 'cannot go there');
		case 'tooFar':
			return entry(`cannot move that far (${event.meters.toFixed(1)} m)`);
		case 'moved': {
			const where = event.stopped
				? `towards ${event.name ?? point(event.target)}`
				: event.name
					? `next to ${event.name}`
					: `to ${point(event.destination)}`;
			return entry(`moves ${where}, ${event.meters.toFixed(1)} m`);
		}

		case 'notOwnTurn':
			return entry('can only equip a weapon on their own turn');
		case 'equipped':
			return entry(`equips ${event.item.name}`);
	}
}

function moodChange(before: string, after: string): string {
	return before === after ? `stays ${after}` : `becomes ${after}`;
}

function point({ x, y }: Point): string {
	return `(${Math.round(x)}, ${Math.round(y)})`;
}
