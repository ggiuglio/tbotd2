# Level design notes

Rules to follow when drawing a level (`src/lib/mocks/levels/*/map.ts`), and why.

## Scale

- 25 pixels are 1 meter (`PIXELS_PER_METER`).
- A medium character is a circle 0.75 m in radius (37.5 px wide), a large one 1.5 m in radius (75 px wide).

## Walls between rooms must be 1.5 m thick

A character reaches objects, doors and bodies up to 1.5 m (37.5 px) away, measured from its own edge to
the thing's edge. Nothing checks for a wall in between, so across a thin wall a character could open
a chest or search a body in the next room.

A wall is a line with no thickness, so the thickness has to come from the layout:

- Never let two rooms share one wall line. Give each room its own wall, with at least 37.5 px of
  nothing between the two lines.
- Where two rooms have to share a line, keep objects at least 37.5 px away from it on both sides.
  Bodies cannot be kept away: a character that dies against the wall can be searched from the other side.

Melee attacks are not affected: they already need no wall between the two centers.

Example: in the crypt level the ogre's den has its own west wall 40 px east of the goblin lair's east
wall, and a short passage joins the two at the plank door.
