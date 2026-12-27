import type { Point } from '$lib/engine/types';
import type { LogEvent } from './events';
import { formatCheck, healthCondition, itemLabel } from './format';
import { effectsStore } from '$lib/state/effects.svelte';
import { logStore } from './store.svelte';
import type { LogEntry } from './types';

// Writes what happened to the log. Talking to someone opens the conversation with them,
// looking at an object, a door or a body offers what can be done with it, and an attack shows
// the weapon's animation over the target, if it has one, as does a spell with an animation
export function log(event: LogEvent) {
	logStore.add(describe(event));
	if (event.type === 'attackRolled' && event.attack.weapon.strike) {
		effectsStore.strike(event.attack.weapon.strike, event.actor, event.target, event.check.success);
	}
	if (event.type === 'spellCast') {
		const { animation, area, target } = event;
		if (animation === 'missile' && target) effectsStore.missile(event.actor, target);
		if (animation && animation !== 'missile') {
			if (area) effectsStore.element(animation, area);
			else if (target) effectsStore.elementOn(animation, target);
		}
	}
	if (event.type === 'talkedTo') logStore.startConversation(event.actor.id, event.npc.id);
	if (event.type === 'saw') {
		const { object, door, character } = event.sighting;
		if (object) logStore.startExamination(event.actor.id, 'object', object.id);
		if (door) logStore.startExamination(event.actor.id, 'door', door.id);
		if (character?.dead) logStore.startExamination(event.actor.id, 'body', character.id);
		else if (character?.asleep) logStore.startExamination(event.actor.id, 'sleeper', character.id);
	}
}

// The entry for an event: who did it, and the text
export function describe(event: LogEvent): LogEntry {
	const entry = (action: string) => ({ character: event.actor.name, action });

	switch (event.type) {
		case 'turnEnded':
			return entry('ends turn');
		case 'asleep':
			return entry('is asleep');
		case 'fellAsleep':
			return entry('falls asleep');
		case 'wokeUp':
			return entry(event.by ? `is woken up by ${event.by.name}` : 'wakes up');
		case 'noTime':
			return entry(`has no time left to ${event.action}`);
		case 'died':
			return entry('dies');

		case 'sawNothing':
			return entry('sees nothing of note');
		case 'cannotSeeThere':
			return entry('cannot see there');
		case 'saw': {
			// A living character looked at also shows how hurt it is
			const seen = event.sighting.character;
			const health = seen && !seen.dead ? `, and ${healthCondition(seen.hp)}` : '';
			return entry(`sees ${event.sighting.description}${health}`);
		}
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
		case 'keptSecret':
			return entry('looks away: "I don\'t trust you enough for that."');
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
				event.action === 'talk'
					? `cannot talk to ${event.target.name}, who is dead`
					: `leaves ${event.target.name} alone, already dead`
			);
		case 'noOneToCastAt':
			return entry(`finds no one to cast ${event.spell} at there`);
		case 'spellUsedUp':
			return entry(`has already cast ${event.spell}`);
		case 'outOfSpellRange':
			return entry(`is too far from ${event.target.name} to cast ${event.spell}`);
		case 'cannotBurstThere':
			return entry(`cannot cast ${event.spell} there: too far, or out of sight`);
		case 'pushed':
			return entry(event.meters > 0 ? `is pushed back ${event.meters} m` : 'is pushed against something and stays put');
		case 'spellSave':
			return entry(`rolls a ${event.ability} save against ${event.spell}: ${formatCheck(event.check)}`);
		case 'spellCast':
			if (event.target) return entry(`casts ${event.spell} at ${event.target.name}`);
			return entry(`casts ${event.spell}${event.caught ? '' : ', catching no one'}`);
		case 'noWeapon':
			return entry('has no weapon to attack with');
		case 'cannotReach':
			return entry(`cannot reach ${event.target.name}`);
		case 'attackRolled': {
			const { attack, check } = event;
			const verb = event.opportunity ? 'makes an opportunity attack on' : 'attacks';
			const penalties = [
				attack.rangePenalty ? `${attack.rangePenalty} range` : '',
				attack.cover ? `${attack.coverPenalty} for ${attack.cover}/4 cover` : '',
				event.unawareBonus ? `+${event.unawareBonus} caught unaware` : ''
			].filter(Boolean);
			const notes = penalties.length ? ` (${penalties.join(', ')})` : '';
			return entry(
				`${verb} ${event.target.name} with ${attack.weapon.name}${notes}: ${formatCheck(check)}`
			);
		}
		case 'damaged':
			return entry(
				`deals ${event.damage} damage${event.doubled ? ' (doubled, caught unaware)' : ''} to ${event.target.name}, ` +
					`${event.hp.current}/${event.hp.max} HP left`
			);
		case 'stealthCheck': {
			const notes = [
				event.inView ? 'in its view' : 'out of its view',
				event.distanceBonus ? `+${event.distanceBonus} for the distance` : '',
				event.kept ? 'same roll' : ''
			].filter(Boolean);
			return entry(`sneaks past ${event.npc.name} (${notes.join(', ')}): ${formatCheck(event.check)}`);
		}
		case 'noticed':
			return entry(event.seen ? `notices ${event.seen.name}!` : 'is caught unaware no longer');
		case 'sawLeaving':
			return entry(`sees ${event.runaway.name} trying to leave!`);
		case 'alarmRaised':
			return entry(`raises the alarm: ${event.others === 1 ? '1 more turns' : `${event.others} more turn`} hostile`);

		case 'outOfReach':
			return entry(`is too far away to reach ${event.name}`);
		case 'searched': {
			const what = event.kind === 'trap' ? 'for traps' : 'closely';
			const verb = event.kind === 'trap' ? 'searches' : 'inspects';
			const outcome = event.found ? `finds ${event.found.description}` : 'finds nothing';
			return entry(`${verb} ${event.object.description} ${what} and ${outcome}`);
		}
		case 'objectLocked':
			return entry(`finds ${event.object.description} locked, and has no key that fits`);
		case 'objectUnlocked':
			return entry(`unlocks ${event.object.description} with ${event.key.name}`);
		case 'revealed':
			return entry(`finds ${event.items.map(itemLabel).join(', ')} hidden there`);
		case 'opened':
			return entry(`opens ${event.object.description}`);
		case 'objectAction':
			return entry(event.action.result);
		case 'objectActionRefused':
			return entry(event.refusal);
		case 'joinedParty':
			return entry('joins the party');
		case 'itemGone':
			return entry('finds it is no longer there');
		case 'took':
			return entry(`takes ${itemLabel(event.item)} from ${event.object.description}`);
		case 'stored':
			return entry(`puts ${itemLabel(event.item)} in ${event.object.description}`);

		case 'notDead':
			return entry(`cannot search ${event.target.name}, who is still alive`);
		case 'searchedBody':
			return entry(`searches ${event.body.name}'s body`);
		case 'handedOver':
			return entry(`hands ${itemLabel(event.item)} to ${event.to.name}`);
		case 'gaveGold':
			return entry(`gives ${coins(event.gold)} to ${event.to.name}`);
		case 'tookFromBody':
			return entry(`takes ${itemLabel(event.item)} from ${event.body.name}'s body`);
		case 'tookGold':
			return entry(`takes ${coins(event.gold)} from ${event.body.name}'s body`);

		case 'doorOpened':
			return entry(`opens ${event.door.description}`);
		case 'doorClosed':
			return entry(`closes ${event.door.description}`);
		case 'cannotLeave':
			return entry(`cannot leave through ${event.door.description} with enemies about`);
		case 'refusedToLeave':
			return entry(event.refusal);
		case 'doorBlocked':
			return entry(`cannot close ${event.door.description}: ${event.blocker.name} is in the way`);
		case 'keyTried':
			return entry(
				event.fits
					? `unlocks ${event.door.description} with ${event.key.name} and opens it`
					: `tries ${event.key.name} on ${event.door.description}, but it does not fit`
			);
		case 'lockPicked':
			return entry(
				`${event.check.success ? 'picks the lock and opens' : 'fails to pick the lock of'} ` +
					`${event.door.description}: ${formatCheck(event.check)}`
			);
		case 'doorBroken':
			return entry(
				`${event.check.success ? 'breaks down' : 'throws a shoulder against'} ` +
					`${event.door.description}${event.check.success ? '' : ', but it holds'}: ${formatCheck(event.check)}`
			);

		case 'askedToTrade':
			return entry(`asks ${event.npc.name} what is for sale`);
		case 'refusedToTrade':
			return entry('has no wish to trade');
		case 'cannotAfford':
			return entry(`cannot afford ${event.item.name} (${coins(event.price)})`);
		case 'bought':
			return entry(`buys ${itemLabel(event.item)} from ${event.seller.name} for ${coins(event.price)}`);
		case 'offered':
			return entry(`"I'll give you ${coins(event.gold)} for ${itemLabel(event.item)}."`);
		case 'cannotPay':
			return entry(`cannot pay for ${event.item.name}, out of gold`);
		case 'sold':
			return entry(`sells ${itemLabel(event.item)} to ${event.buyer.name} for ${coins(event.price)}`);
		case 'offerDeclined':
			return entry(`turns down ${coins(event.gold)} for ${event.item.name}`);

		case 'sectionRevealed':
			return entry(`opens the way into ${event.section.name}`);
		case 'rolledInitiative':
			return entry(`appears, and rolls ${event.roll} for initiative`);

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
		case 'tooWeakToEquip':
			return entry(`is not strong enough for ${event.item.name}: it needs Strength ${event.strength}`);
	}
}

function moodChange(before: string, after: string): string {
	return before === after ? `stays ${after}` : `becomes ${after}`;
}

function coins(gold: number): string {
	return gold === 1 ? '1 gold coin' : `${gold} gold coins`;
}

function point({ x, y }: Point): string {
	return `(${Math.round(x)}, ${Math.round(y)})`;
}
