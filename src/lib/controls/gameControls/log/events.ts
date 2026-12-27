import type { AreaShape } from '$lib/engine/geometry';
import type { SpellAnimation } from '$lib/rules/spells';
import type { Sighting } from '$lib/engine/sight';
import type {
	Character,
	Discovery,
	Door,
	HitPoints,
	Item,
	Mood,
	ObjectAction,
	Point,
	MapObject,
	Section
} from '$lib/engine/types';
import type { CheckResult } from '$lib/rules/checks';
import type { AimedAttack } from '$lib/rules/combat';

// What a character did or failed to do, as raw game data: the logger decides how to write it
export type LogEvent =
	// Turns
	| { type: 'turnEnded'; actor: Character }
	// Sleep: the actor cannot act because it is asleep; the actor woke, by itself (hurt) or woken by someone
	| { type: 'asleep'; actor: Character }
	| { type: 'wokeUp'; actor: Character; by?: Character }
	| { type: 'fellAsleep'; actor: Character }
	| { type: 'noTime'; actor: Character; action:
				| 'attack'
				| 'wake someone'
				| 'cast a spell'
				| 'talk'
				| 'move'
				| 'equip a weapon'
				| 'search'
				| 'open it'
				| 'open the door'
				| 'close the door'
				| 'unlock the door'
				| 'pick the lock'
				| 'break the door'
				| 'search the body';
	  }
	| { type: 'died'; actor: Character }
	// Looking
	| { type: 'sawNothing'; actor: Character }
	| { type: 'cannotSeeThere'; actor: Character }
	| { type: 'saw'; actor: Character; sighting: Sighting }
	| { type: 'cannotSee'; actor: Character; target: Character }
	// Talking
	| { type: 'noOneToTalkTo'; actor: Character }
	// Opens the conversation in the log
	| { type: 'talkedTo'; actor: Character; npc: Character }
	| { type: 'said'; actor: Character; text: string }
	| { type: 'refusedToAnswer'; actor: Character }
	| { type: 'keptSecret'; actor: Character }
	| { type: 'alreadyFriendly'; actor: Character; npc: Character }
	| { type: 'taunted'; actor: Character; npc: Character; before: Mood; after: Mood }
	| {
			type: 'diplomacy';
			actor: Character;
			npc: Character;
			check: CheckResult;
			before: Mood;
			after: Mood;
	  }
	// Fighting
	| { type: 'noOneToAttack'; actor: Character }
	| { type: 'targetDead'; actor: Character; target: Character; action: 'attack' | 'talk' | 'cast' }
	| { type: 'noWeapon'; actor: Character }
	// Spells, by name
	| { type: 'noOneToCastAt'; actor: Character; spell: string }
	| { type: 'spellUsedUp'; actor: Character; spell: string }
	| { type: 'outOfSpellRange'; actor: Character; target: Character; spell: string }
	// A burst aimed too far away or out of sight
	| { type: 'cannotBurstThere'; actor: Character; spell: string }
	// Thrown back by a spell so many meters, 0 when something was in the way
	| { type: 'pushed'; actor: Character; meters: number }
	// Whoever was hit rolls against the spell, by the ability's name
	| { type: 'spellSave'; actor: Character; spell: string; ability: string; check: CheckResult }
	// Cast at a target, or over an area (a cone, or a circle for a burst) that caught so many characters, shown with its animation if it has one
	| {
			type: 'spellCast';
			actor: Character;
			spell: string;
			target?: Character;
			area?: AreaShape;
			animation?: SpellAnimation;
			caught?: number;
	  }
	| { type: 'cannotReach'; actor: Character; target: Character }
	| {
			type: 'attackRolled';
			actor: Character;
			target: Character;
			attack: AimedAttack;
			check: CheckResult;
			opportunity: boolean;
			// The target had not noticed the party: what that adds to the attack, already in the check
			unawareBonus?: number;
	  }
	// The target's HP after the damage, doubled when it was caught unaware
	| { type: 'damaged'; actor: Character; target: Character; damage: number; hp: HitPoints; doubled?: boolean }
	// Stealth
	// A move an unaware enemy (the npc) could see, in the cone of its view or out of it, with the bonus for the distance
	// from it, already in the check. Kept: the roll is the one already made for this action, not a new one
	| {
			type: 'stealthCheck';
			actor: Character;
			npc: Character;
			check: CheckResult;
			inView: boolean;
			distanceBonus: number;
			kept: boolean;
	  }
	// An NPC is no longer unaware: it saw the character, or was hurt
	| { type: 'noticed'; actor: Character; seen?: Character }
	// An NPC that kept the party somewhere saw the character walk out of there, see Character.keepsIn
	| { type: 'sawLeaving'; actor: Character; runaway: Character }
	// An NPC turned hostile, and so many others of its band with it
	| { type: 'alarmRaised'; actor: Character; others: number }
	// Objects
	| { type: 'outOfReach'; actor: Character; name: string }
	| {
			type: 'searched';
			actor: Character;
			object: MapObject;
			kind: 'trap' | 'secret';
			// What was found, nothing when there was nothing or the check failed
			found?: Discovery;
	  }
	| { type: 'opened'; actor: Character; object: MapObject }
	| { type: 'objectLocked'; actor: Character; object: MapObject }
	| { type: 'objectUnlocked'; actor: Character; object: MapObject; key: Item }
	// Hidden items found in an object, after the search that found them
	| { type: 'revealed'; actor: Character; object: MapObject; items: Item[] }
	| { type: 'objectAction'; actor: Character; object: MapObject; action: ObjectAction }
	| { type: 'objectActionRefused'; actor: Character; refusal: string }
	| { type: 'joinedParty'; actor: Character }
	| { type: 'itemGone'; actor: Character }
	| { type: 'took'; actor: Character; item: Item; object: MapObject }
	| { type: 'stored'; actor: Character; item: Item; object: MapObject }
	// Bodies
	| { type: 'notDead'; actor: Character; target: Character }
	| { type: 'searchedBody'; actor: Character; body: Character }
	| { type: 'tookFromBody'; actor: Character; item: Item; body: Character }
	// Between party members
	| { type: 'handedOver'; actor: Character; item: Item; to: Character }
	| { type: 'gaveGold'; actor: Character; gold: number; to: Character }
	| { type: 'tookGold'; actor: Character; gold: number; body: Character }
	// Doors
	| { type: 'doorOpened'; actor: Character; door: Door }
	| { type: 'doorClosed'; actor: Character; door: Door }
	| { type: 'doorBlocked'; actor: Character; door: Door; blocker: Character }
	| { type: 'keyTried'; actor: Character; door: Door; key: Item; fits: boolean }
	| { type: 'lockPicked'; actor: Character; door: Door; check: CheckResult }
	| { type: 'doorBroken'; actor: Character; door: Door; check: CheckResult }
	| { type: 'cannotLeave'; actor: Character; door: Door }
	| { type: 'refusedToLeave'; actor: Character; refusal: string }
	// Commerce
	| { type: 'askedToTrade'; actor: Character; npc: Character }
	| { type: 'refusedToTrade'; actor: Character }
	| { type: 'cannotAfford'; actor: Character; item: Item; price: number }
	| { type: 'bought'; actor: Character; item: Item; seller: Character; price: number }
	// The NPC's offer for one unit of the item
	| { type: 'offered'; actor: Character; item: Item; gold: number }
	| { type: 'cannotPay'; actor: Character; item: Item }
	| { type: 'sold'; actor: Character; item: Item; buyer: Character; price: number }
	| { type: 'offerDeclined'; actor: Character; item: Item; gold: number }
	// Sections
	| { type: 'sectionRevealed'; actor: Character; section: Section }
	| { type: 'rolledInitiative'; actor: Character; roll: number }
	// Moving
	| { type: 'alreadyNextTo'; actor: Character; name: string }
	| { type: 'cannotGetThere'; actor: Character; name?: string }
	| { type: 'tooFar'; actor: Character; meters: number }
	| {
			type: 'moved';
			actor: Character;
			meters: number;
			// The character or object walked to, if any
			name?: string;
			// Where it was headed, and where it ended up
			target: Point;
			destination: Point;
			// Stopped short of the target, e.g. out of movement or dropped by an opportunity attack
			stopped: boolean;
	  }
	// Equipment
	| { type: 'notOwnTurn'; actor: Character }
	| { type: 'equipped'; actor: Character; item: Item }
	// The item asks for the Strength score, more than the actor has
	| { type: 'tooWeakToEquip'; actor: Character; item: Item; strength: number };
