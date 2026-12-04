export type Point = { x: number; y: number };

// Descriptions are what a character sees when looking at the thing, e.g. "a bare stone wall"
export type Wall = { from: Point; to: Point; description: string };

// Quarters of cover an object gives to whoever is behind it: 0 for a rug, 1 for a chair, 4 (full) for a column
export type Cover = 0 | 1 | 2 | 3 | 4;

// Something found by a successful check against the DC: a trap, or a hidden detail
export type Discovery = { dc: number; description: string };

// Something special a character can do with an object, e.g. sit in a chair: the log tells what happens
export type ObjectAction = { id: string; label: string; result: string };

export type RoundObject = {
	id: string;
	center: Point;
	radius: number;
	description: string;
	cover: Cover;
	// Containers, e.g. a cabinet or a chest, can be opened to move items in and out
	openable?: boolean;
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
};

export type GameMap = {
	width: number;
	height: number;
	walls: Wall[];
	doors: Door[];
	objects: RoundObject[];
};

export type CharacterType = 'PG' | 'PNG';

// What a click on the map does
export type ActionMode = 'look' | 'talk' | 'move' | 'attack';

export type CharacterSize = 'medium';

// Something a character can be asked about: what the speaker says, and what the character answers
export type Topic = { id: string; question: string; answer: string };

// How an NPC feels about the PGs, from best to worst
export type Mood = 'friendly' | 'neutral' | 'hostile';

// How a hostile NPC fights: an aggressive one goes after the closest enemy wherever it is,
// a defensive one only attacks enemies it can reach with one move
export type Attitude = 'aggressive' | 'defensive';

export type Ability = 'str' | 'dex' | 'con' | 'int' | 'wis' | 'cha';

export type AbilityScores = Record<Ability, number>;

export type HitPoints = { current: number; max: number };

// e.g. { count: 2, sides: 6 } for 2d6
export type Dice = { count: number; sides: number };

// How far a melee weapon hits: medium 1.5 m, long 3 m
export type Reach = 'medium' | 'long';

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
	quantity: number;
	// Pounds per unit
	weight: number;
	// Added to the armor class while equipped, e.g. by armor, shields, rings and amulets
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
	// Keys only: the ids of the doors it unlocks, or any door for a skeleton key
	unlocks?: string[] | 'any';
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
	size: CharacterSize;
	position: Point;
	level: number;
	abilities: AbilityScores;
	hp: HitPoints;
	// Meters per move action before the size is added, see movement()
	baseMovement: number;
	inventory: Inventory;
	// Gold coins, apart from the inventory
	gold: number;
	// NPCs only
	mood?: Mood;
	// NPCs only, defensive when omitted
	attitude?: Attitude;
	// NPCs only: what they can be asked about in a conversation
	topics?: Topic[];
	// Set when the HP reach 0: the body stays on the map, out of the turn order, and can no longer act,
	// be attacked or be talked to
	dead?: boolean;
};
