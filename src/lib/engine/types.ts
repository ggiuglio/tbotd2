import type { Feat } from '$lib/rules/feats';
import type { Spell } from '$lib/rules/spells';
export type Point = { x: number; y: number };

// A rectangle on the map, in pixels
export type Rect = { x: number; y: number; width: number; height: number };

// Descriptions are what a character sees when looking at the thing, e.g. "a bare stone wall"
export type Wall = { from: Point; to: Point; description: string };

// Quarters of cover an object gives to whoever is behind it: 0 for a rug, 1 for a chair, 4 (full) for a column
export type Cover = 0 | 1 | 2 | 3 | 4;

// Something found by a successful check against the DC: a trap, or a hidden detail.
// Hidden items, e.g. a key under a loose stone, are added to the object's contents when found.
// A hidden way, e.g. a shaft under a grate, is added to the doors of the map when found
export type Discovery = { dc: number; description: string; items?: Item[]; door?: Door };

// Something special a character can do with an object, e.g. sit in a chair: the log tells what happens.
// It can need things: only a character carrying every item with these ids does it, another is told the refusal.
// And it can give things, e.g. the copies made at a forger's table: they go to the character's inventory
export type ObjectAction = {
	id: string;
	label: string;
	result: string;
	needs?: { items: string[]; refusal: string };
	gives?: Item[];
};

// The footprint of a thing on the map: a circle, or a box with its sides along the axes of the map
export type Circle = { center: Point; radius: number };
export type Box = { center: Point; width: number; height: number };
export type Shape = Circle | Box;

// Round (center and radius), e.g. a table or a column, or rectangular (center, width and height), e.g. a bar counter
export type MapObject = Shape & {
	id: string;
	description: string;
	cover: Cover;
	// Containers, e.g. a cabinet or a chest, can be opened to move items in and out
	openable?: boolean;
	// A locked container opens only with a key that unlocks it, see Item.unlocks
	locked?: boolean;
	contents?: Item[];
	// Found by searching for traps (Wisdom)
	trap?: Discovery;
	// Found by inspecting the object closely (Intelligence)
	secret?: Discovery;
	actions?: ObjectAction[];
};

// A broken door stays open for good
export type DoorState = 'open' | 'closed' | 'locked' | 'broken';

// A door fills a gap in the walls: while closed or locked it blocks like a wall
export type Door = {
	id: string;
	from: Point;
	to: Point;
	description: string;
	state: DoorState;
	// DCs of the Dexterity check to pick its lock and the Strength check to break it, defaults when omitted
	lockDC?: number;
	breakDC?: number;
	// Locked doors only: there is no lock to pick or to turn a key in, e.g. a heavy grate: it can only be forced
	// open, with the Strength check
	noLock?: boolean;
	// The sections revealed the first time the door is opened, see Section
	reveals?: string[];
	// The id of the level on the other side, e.g. 'crypt': the door is not opened but entered,
	// which takes the whole party there. See leaveThrough()
	leadsTo?: string;
	// Not a door but a way on, e.g. where a street runs off the edge of the map into the next level: there is
	// nothing to open, only to go through (it has leadsTo, and stays closed). Described and drawn as such
	passage?: boolean;
	// Doors with leadsTo only: nobody goes through until someone in the party carries the item with this id. The party
	// member with the id by (the one trying, when by is missing, dead or not in the party) says so, e.g. that they
	// 'will not leave without the documents'. Without an item nobody ever goes through: the door is only there to be
	// refused, e.g. a town gate nobody is fool enough to walk out of
	requires?: { item?: string; by?: string; refusal: string };
	// Doors with leadsTo only: a way out that can be taken in the middle of a fight, e.g. a secret passage to flee through
	escape?: boolean;
};

// A part of the level, e.g. a floor of a dungeon with its rooms: until revealed it is hidden on the map,
// and the NPCs in it are out of the turn order. Revealed by opening a door that leads into it.
// Its areas must not overlap
export type Section = { id: string; name: string; areas: Rect[]; revealed?: boolean };

// A picture drawn under everything else on the map, stretched over its area, e.g. the floor of a room.
// The source is a URL, e.g. '/maps/inn.svg' for a file in static/maps
export type Background = { src: string; area: Rect };

export type GameMap = {
	width: number;
	height: number;
	walls: Wall[];
	doors: Door[];
	objects: MapObject[];
	// Hidden with the rest outside the revealed sections
	backgrounds?: Background[];
	// Without sections the whole map is revealed from the start
	sections?: Section[];
};

export type CharacterType = 'PG' | 'PNG';

// What a click on the map does. Auto picks one of the others, or what is done with the thing clicked,
// from what is under the mouse: see autoAction()
export type ActionMode = 'auto' | 'look' | 'talk' | 'move' | 'attack' | 'cast';

export type CharacterSize = 'medium' | 'large';

// Something a character can be asked about: what the speaker says, and what the character answers.
// A secret is only told by a friendly NPC. A topic with `by` is only for the party member with that id to bring up.
// One with `joins` wins the NPC over: once it has answered, it joins the party with the rest of its team (those
// who name the same Character.team), and the player plays them from then on
export type Topic = { id: string; question: string; answer: string; friendlyOnly?: boolean; by?: string; joins?: boolean };

// How an NPC feels about the PGs, from best to worst
export type Mood = 'friendly' | 'neutral' | 'hostile';

// How a hostile NPC fights: an aggressive one goes after the closest enemy wherever it is,
// a defensive one only attacks enemies it can reach with one move
export type Attitude = 'aggressive' | 'defensive';

export type Ability = 'str' | 'dex' | 'con' | 'int' | 'wis' | 'cha';

export type AbilityScores = Record<Ability, number>;

// What a character can be trained in: each skill is checked with one ability, see SKILLS in the rules
export type Skill =
	| 'diplomacy'
	| 'intimidation'
	| 'investigation'
	| 'arcana'
	| 'perception'
	| 'insight'
	| 'sleightOfHand'
	| 'stealth'
	| 'endurance'
	| 'concentration';

// The points put in each skill; the skills left out have none
export type SkillPoints = Partial<Record<Skill, number>>;

export type Gender = 'male' | 'female';

export type HitPoints = { current: number; max: number };

// e.g. { count: 2, sides: 6 } for 2d6
export type Dice = { count: number; sides: number };

// How far a melee weapon hits: medium 1.5 m, long 3 m
export type Reach = 'medium' | 'long';

// The kinds of armor worn on the body: what each protects is in ARMOR_PROTECTION, in the rules
export type Armor = 'leather' | 'hide' | 'chainMail' | 'plate';

// The animation a weapon plays when it attacks: a blade slashes down across the target, a spear pokes it
// from the attacker's side, a hammer or a club smashes down on it, an arrow flies to it from the attacker
export type Strike = 'slash' | 'poke' | 'smash' | 'arrow';

export type ItemType =
	| 'weapon'
	| 'twoHandedWeapon'
	| 'shield'
	| 'armor'
	| 'amulet'
	| 'ring'
	| 'miscellanea';

export type Item = {
	id: string;
	name: string;
	type: ItemType;
	// What kind of thing it is when its name does not say, e.g. 'Longsword' for a sword with a name of its own.
	// Only shown in its details: the rules ignore it
	kind?: string;
	quantity: number;
	// Pounds per unit
	weight: number;
	// Armor only: its kind, which sets what it adds to the armor class while worn
	armor?: Armor;
	// Added to the armor class while equipped, e.g. by shields, rings and amulets; for an armor, on top of its kind's protection
	armorClassBonus?: number;
	// Weapons only: added to the attack, and whether it attacks at range rather than in melee
	attackBonus?: number;
	ranged?: boolean;
	// Melee weapons only, medium when omitted
	reach?: Reach;
	// Ranged weapons only: meters hit without penalty, see rangePenalty()
	range?: number;
	// Weapons only: rolled on a hit
	damage?: Dice;
	// Weapons only: the animation played when it attacks, hit or miss; none when omitted
	strike?: Strike;
	// Weapons only: added to the damage rolled, e.g. by a magic blade
	damageBonus?: number;
	// Keys only: the ids of the doors and containers it unlocks, or any of them for a skeleton key
	unlocks?: string[] | 'any';
	// Tools only, e.g. thieves' tools: added to the check to pick a lock while carried
	lockpickBonus?: number;
	// In an NPC's inventory: offered in commerce, at the price
	forSale?: boolean;
	// Gold coins per unit an NPC asks for it
	price?: number;
};

export type EquipmentSlot = 'neck' | 'leftFinger' | 'rightFinger' | 'body' | 'leftHand' | 'rightHand';

// Empty slots are omitted
export type Equipment = Partial<Record<EquipmentSlot, Item>>;

export type Inventory = {
	equipped: Equipment;
	carried: Item[];
};

export type Character = {
	id: string;
	name: string;
	type: CharacterType;
	// What others see when looking at the character, e.g. "a scrawny goblin"
	description: string;
	// A round portrait shown on the map and in the turn order, e.g. '/tokens/goblin.svg' for a file
	// in static/tokens; a plain circle on the map when omitted
	token?: string;
	size: CharacterSize;
	position: Point;
	level: number;
	// Shown on the character sheet, e.g. 'dwarf', 'warrior'; the rules ignore them
	race?: string;
	class?: string;
	gender?: Gender;
	abilities: AbilityScores;
	// The points put in each skill, see skillBonus()
	skills?: SkillPoints;
	// The feats taken, see FEATS
	feats?: Feat[];
	// The spells known, see SPELLS
	spells?: Spell[];
	// Those of the spells known it can cast in this level: a party member who knows more than can be prepared
	// chooses them when the level starts, see preparedSpells(). All the spells known when omitted
	prepared?: Spell[];
	// Those already cast: each spell can be cast only once
	spellsUsed?: Spell[];
	hp: HitPoints;
	// Meters per move action before the size is added, see movement()
	baseMovement: number;
	inventory: Inventory;
	// Gold coins, apart from the inventory
	gold: number;
	// NPCs only
	mood?: Mood;
	// NPCs only: it cannot be taunted, nor won over with diplomacy: a conversation with it only offers its topics
	steadfast?: boolean;
	// NPCs only: it can be taunted and tried with diplomacy, but nothing moves it: a taunt leaves its mood as it is,
	// and the Diplomacy check cannot be made
	unmoved?: boolean;
	// NPCs only, defensive when omitted
	attitude?: Attitude;
	// Hostile NPCs only: it has not noticed the party. It lets its turns pass and shows the cone of its view,
	// until a party member fails a stealth check moving where it could see, or it is hurt: see sneak()
	unaware?: boolean;
	// NPCs only: the way it looks, in degrees clockwise from east (0 east, 90 south, 180 west, 270 north),
	// east when omitted. Where the cone of its view opens while it is unaware
	facing?: number;
	// NPCs only: how far it sees while unaware, in meters from its edge; VIEW_METERS when omitted
	viewMeters?: number;
	// NPCs only: how wide its view opens while unaware, in degrees; VIEW_ANGLE when omitted
	viewAngle?: number;
	// Asleep, it cannot act, and is caught off guard by whoever attacks it; it wakes when hurt or when someone next
	// to it wakes it: see rules/sleep.ts
	asleep?: boolean;
	// NPCs only: the team it is in; all the NPCs are in one unless they say otherwise. The party is a team of its own:
	// see rules/teams.ts. Those of one team never fight each other
	team?: string;
	// NPCs only: the NPC teams its own is at war with. It fights their members as it fights the party when hostile,
	// whatever its mood, which is only how it feels about the party
	foes?: string[];
	// NPCs only: those with the same band stand together. When one turns hostile, e.g. attacked, they all do,
	// wherever they are: see turnHostile()
	band?: string;
	// NPCs only: the band that stands up for it, e.g. the guards of a town for its people. When it turns hostile,
	// e.g. attacked, that band does too, if one of them sees it (no wall or closed door between the two); it is not
	// of the band itself, and stays as it is when they turn
	guardedBy?: string;
	// NPCs that are not hostile only: the part of the map it keeps the party in, e.g. a room it guards someone in.
	// It turns hostile, with its band, as soon as a party member opens a door of it or walks out of it: see watchParty()
	keepsIn?: Rect;
	// NPCs only: it comes for its enemies (the party when hostile, the teams it is at war with) even with none of
	// them in sight, opening the closed doors in its way, e.g. a guard after the alarm: see npcStep()
	hunts?: boolean;
	// NPCs only: what they can be asked about in a conversation
	topics?: Topic[];
	// Set when the HP reach 0: the body stays on the map, out of the turn order, and can no longer act,
	// be attacked or be talked to
	dead?: boolean;
	// NPCs only: what they do over and over outside combat, at the same time as the party moves, see ambientStore.
	// With the index of the step they are on
	routine?: RoutineStep[];
	routineStep?: number;
};

// A step of an NPC's routine: walk straight to a point (waiting while someone stands in the way), stand still for
// some seconds, or go through the door with this id and stay inside for some seconds, then come back out where it
// went in. The points must be in straight sight of one another: no way is looked for around the walls
export type RoutineStep = { to: Point } | { wait: number } | { inside: string; wait: number };
