import { background as backgroundPicture, mapResolution, token as tokenPicture } from './pictures';
import { characterRadius, isUnaware, viewCone } from './characters';
import { isPassable } from './doors';
import { isRevealedAt, revealedAreas } from './sections';
import { visibleCone } from './sight';
import type { Character, CharacterType, Door, GameMap, Mood, Point } from './types';

const TYPE_COLOR: Record<CharacterType, string> = {
	PG: '#1e88e5',
	PNG: '#e53935'
};

// NPCs with a mood are drawn in its color instead of their type's
export const MOOD_COLOR: Record<Mood, string> = {
	friendly: '#2e7d32',
	neutral: '#757575',
	hostile: '#e53935'
};

const ACTIVE_COLOR = '#f9a825';
const DEAD_COLOR = '#9e9e9e';
const DEAD_TOKEN_OPACITY = 0.4;
const LABEL_COLOR = '#000';
const LABEL_EDGE_COLOR = 'rgba(255, 255, 255, 0.85)';

// A circle on the map, in pixels
export type Area = { center: Point; radius: number };

// How far the active character can still move
export type MoveRange = Area;

// How far the active character's attacks hit, and the attack penalty there
export type AttackArea = Area & { penalty: number };

// Fill opacity by attack penalty: the bigger the penalty, the lighter the shade
const ATTACK_SHADE: Record<number, number> = {
	0: 0.3,
	[-2]: 0.17,
	[-3]: 0.07
};

export function render(
	ctx: CanvasRenderingContext2D,
	map: GameMap,
	characters: Character[],
	activeId?: string,
	moveRange?: MoveRange,
	menaceAreas: Area[] = [],
	// How far the active character's attacks hit, farthest first
	attackAreas: AttackArea[] = [],
	// The line of sight from a ranged attacker to the enemy under the mouse: the corners of the strip
	sightBand?: Point[],
) {
	ctx.setTransform(1, 0, 0, 1, 0, 0);
	ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
	// The canvas may have fewer pixels than the map has units (see mapResolution): everything is drawn in map units
	const resolution = mapResolution(map);
	ctx.setTransform(resolution, 0, 0, resolution, 0, 0);

	// Under everything else; a picture still loading is skipped
	for (const background of map.backgrounds ?? []) {
		const picture = backgroundPicture(background, resolution);
		if (picture) ctx.drawImage(picture, background.area.x, background.area.y, background.area.width, background.area.height);
	}

	// Areas threatened by characters that are not friends of the one moving
	for (const area of menaceAreas) {
		ctx.beginPath();
		ctx.arc(area.center.x, area.center.y, area.radius, 0, Math.PI * 2);
		ctx.fillStyle = 'rgba(229, 57, 53, 0.12)';
		ctx.fill();
		ctx.strokeStyle = 'rgba(229, 57, 53, 0.5)';
		ctx.lineWidth = 1.5;
		ctx.setLineDash([4, 4]);
		ctx.stroke();
		ctx.setLineDash([]);
	}

	if (moveRange) {
		ctx.beginPath();
		ctx.arc(moveRange.center.x, moveRange.center.y, moveRange.radius, 0, Math.PI * 2);
		ctx.fillStyle = 'rgba(30, 136, 229, 0.08)';
		ctx.fill();
		ctx.strokeStyle = 'rgba(30, 136, 229, 0.6)';
		ctx.lineWidth = 2;
		ctx.setLineDash([8, 6]);
		ctx.stroke();
		ctx.setLineDash([]);
	}

	// Each area is a disc: nearer ones draw on top of farther ones, and without a penalty is the darkest
	for (const area of attackAreas) {
		ctx.beginPath();
		ctx.arc(area.center.x, area.center.y, area.radius, 0, Math.PI * 2);
		ctx.fillStyle = `rgba(249, 168, 37, ${ATTACK_SHADE[area.penalty] ?? ATTACK_SHADE[0]})`;
		ctx.fill();
		ctx.strokeStyle = 'rgba(249, 168, 37, 0.8)';
		ctx.lineWidth = 2;
		ctx.setLineDash([6, 4]);
		ctx.stroke();
		ctx.setLineDash([]);
	}

	// All in one path: a level of Waterdeep has over a thousand
	ctx.strokeStyle = '#333';
	ctx.lineWidth = 4;
	ctx.lineCap = 'round';
	ctx.beginPath();
	for (const wall of map.walls) {
		ctx.moveTo(wall.from.x, wall.from.y);
		ctx.lineTo(wall.to.x, wall.to.y);
	}
	ctx.stroke();

	for (const door of map.doors) drawDoor(ctx, door);

	ctx.strokeStyle = '#4e342e';
	ctx.lineWidth = 2;
	for (const obj of map.objects) {
		if ('radius' in obj) {
			ctx.beginPath();
			ctx.arc(obj.center.x, obj.center.y, obj.radius, 0, Math.PI * 2);
			ctx.stroke();
		} else {
			ctx.strokeRect(
				obj.center.x - obj.width / 2,
				obj.center.y - obj.height / 2,
				obj.width,
				obj.height
			);
		}
	}

	if (sightBand) {
		const [a1, b1, b2, a2] = sightBand;
		ctx.beginPath();
		ctx.moveTo(a1.x, a1.y);
		ctx.lineTo(b1.x, b1.y);
		ctx.lineTo(b2.x, b2.y);
		ctx.lineTo(a2.x, a2.y);
		ctx.closePath();
		ctx.fillStyle = 'rgba(30, 136, 229, 0.15)';
		ctx.fill();
		// The two edges
		ctx.strokeStyle = 'rgba(30, 136, 229, 0.9)';
		ctx.lineWidth = 1.5;
		ctx.beginPath();
		ctx.moveTo(a1.x, a1.y);
		ctx.lineTo(b1.x, b1.y);
		ctx.moveTo(a2.x, a2.y);
		ctx.lineTo(b2.x, b2.y);
		ctx.stroke();
	}

	// What the NPCs that have not noticed the party see: a green cone the way each faces, cut short by the walls
	for (const character of characters) {
		if (!isUnaware(character) || character.asleep || !isRevealedAt(map, character.position)) continue;
		const [apex, ...outline] = visibleCone(map, viewCone(character));
		ctx.beginPath();
		ctx.moveTo(apex.x, apex.y);
		for (const corner of outline) ctx.lineTo(corner.x, corner.y);
		ctx.closePath();
		ctx.fillStyle = 'rgba(46, 125, 50, 0.16)';
		ctx.fill();
		ctx.strokeStyle = 'rgba(46, 125, 50, 0.7)';
		ctx.lineWidth = 1.5;
		ctx.setLineDash([6, 4]);
		ctx.stroke();
		ctx.setLineDash([]);
	}

	ctx.lineWidth = 3;
	ctx.font = '12px sans-serif';
	ctx.lineJoin = 'round';
	ctx.textAlign = 'center';
	ctx.textBaseline = 'top';
	// The dead first: whoever walks over a body is drawn on top of it
	const bodiesFirst = [...characters].sort((a, b) => Number(b.dead === true) - Number(a.dead === true));
	for (const character of bodiesFirst) {
		const radius = characterRadius(character);
		const color = character.dead
			? DEAD_COLOR
			: character.mood
				? MOOD_COLOR[character.mood]
				: TYPE_COLOR[character.type];
		// The token fills the circle, faded for the dead; the colored ring goes around it
		const picture = tokenPicture(character);
		if (picture) {
			ctx.save();
			ctx.beginPath();
			ctx.arc(character.position.x, character.position.y, radius, 0, Math.PI * 2);
			ctx.clip();
			if (character.dead) ctx.globalAlpha = DEAD_TOKEN_OPACITY;
			ctx.drawImage(picture, character.position.x - radius, character.position.y - radius, 2 * radius, 2 * radius);
			ctx.restore();
		}
		// One ring: the active player character's is in the active color instead of its own.
		// An NPC keeps its own ring on its turn
		const active = character.id === activeId && character.type === 'PG';
		ctx.strokeStyle = active ? ACTIVE_COLOR : color;
		ctx.lineWidth = active ? 4 : 3;
		ctx.beginPath();
		ctx.arc(character.position.x, character.position.y, radius, 0, Math.PI * 2);
		ctx.stroke();
		ctx.strokeStyle = color;
		ctx.lineWidth = 3;
		// A cross over the dead
		if (character.dead) {
			const arm = radius * 0.6;
			const { x, y } = character.position;
			ctx.beginPath();
			ctx.moveTo(x - arm, y - arm);
			ctx.lineTo(x + arm, y + arm);
			ctx.moveTo(x + arm, y - arm);
			ctx.lineTo(x - arm, y + arm);
			ctx.stroke();
		}
		// The name in black over a light edge, to read on any background; the mood shows in the ring's color
		const label = character.dead ? `${character.name} (dead)` : character.asleep ? `${character.name} (asleep) zzz` : character.name;
		const labelY = character.position.y + radius + 4;
		ctx.strokeStyle = LABEL_EDGE_COLOR;
		ctx.strokeText(label, character.position.x, labelY);
		ctx.fillStyle = LABEL_COLOR;
		ctx.fillText(label, character.position.x, labelY);
	}

	drawHidden(ctx, map);
}

const HIDDEN_COLOR = '#a3a3a3';

// How far a revealed area is drawn past its edges, so the walls on them show whole
const REVEALED_MARGIN = 3;

// Everything outside the revealed sections is covered in solid grey, drawn over all the rest:
// neither the rooms nor who is in them show. Nothing on a map without sections.
// The cover is drawn apart with the revealed areas cut out of it, so they may overlap
function drawHidden(ctx: CanvasRenderingContext2D, map: GameMap) {
	const revealed = revealedAreas(map);
	if (!revealed) return;
	// At the resolution of the map, like the canvas, see mapResolution()
	const resolution = mapResolution(map);
	const cover = coverCanvas(Math.round(map.width * resolution), Math.round(map.height * resolution));
	const coverCtx = cover.getContext('2d');
	if (!coverCtx) return;
	coverCtx.setTransform(resolution, 0, 0, resolution, 0, 0);
	coverCtx.fillStyle = HIDDEN_COLOR;
	coverCtx.fillRect(0, 0, map.width, map.height);
	for (const { x, y, width, height } of revealed) {
		coverCtx.clearRect(
			x - REVEALED_MARGIN,
			y - REVEALED_MARGIN,
			width + 2 * REVEALED_MARGIN,
			height + 2 * REVEALED_MARGIN
		);
	}
	ctx.drawImage(cover, 0, 0, map.width, map.height);
}

// One canvas for the cover, kept between frames
let cover: OffscreenCanvas | undefined;

function coverCanvas(width: number, height: number): OffscreenCanvas {
	if (!cover || cover.width !== width || cover.height !== height) cover = new OffscreenCanvas(width, height);
	return cover;
}

const DOOR_COLOR = '#8d5524';

// Closed: a thick wooden plank across the gap, with a small square lock when locked.
// Open or broken: a thin dashed line, to show where the door is
function drawDoor(ctx: CanvasRenderingContext2D, door: Door) {
	ctx.save();
	ctx.strokeStyle = DOOR_COLOR;
	ctx.lineCap = 'butt';
	if (door.passage) {
		// A way on, along the edge of the map: a light dashed band
		ctx.globalAlpha = 0.6;
		ctx.lineWidth = 6;
		ctx.setLineDash([14, 10]);
	} else if (isPassable(door)) {
		ctx.lineWidth = 1.5;
		ctx.setLineDash([4, 4]);
	} else {
		ctx.lineWidth = 7;
	}
	ctx.beginPath();
	ctx.moveTo(door.from.x, door.from.y);
	ctx.lineTo(door.to.x, door.to.y);
	ctx.stroke();
	if (door.state === 'locked') {
		const x = (door.from.x + door.to.x) / 2;
		const y = (door.from.y + door.to.y) / 2;
		ctx.fillStyle = '#f9a825';
		ctx.fillRect(x - 4, y - 4, 8, 8);
	}
	ctx.restore();
}
