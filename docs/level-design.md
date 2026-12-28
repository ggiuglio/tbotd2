# Level design notes

Rules to follow when drawing a level (`src/lib/mockSources/level/*/map.ts`), and why.

The maps are written in `src/lib/mockSources`; the game reads the JSON in `src/lib/mocks`, written from them by
`node scripts/build-mocks.mjs`. Run it after changing a map, a character or a campaign.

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

## Unaware NPCs (stealth)

A hostile NPC with `unaware: true` has not noticed the party: it lets its turns pass, makes no opportunity
attacks, and shows the cone of its view in green, opening the way it faces. Give it `facing`, in degrees
clockwise from east (0 east, 90 south, 180 west, 270 north; east when omitted). The cone is 90 degrees wide
and 10 m long (`VIEW_ANGLE` and `VIEW_METERS` in `src/lib/engine/characters.ts`); give the NPC `viewMeters`
for a longer or shorter one, `viewAngle` for a wider or narrower one.

- A party member moving where the NPC could see it (no wall or closed door between them) rolls Stealth:
  DC 16 when the move crosses the cone, DC 10 otherwise. A failure makes the NPC aware. A move hidden by
  walls all the way needs no check. Distance helps: +2 for every 9 m between the two, edge to edge, where
  the mover comes closest in the NPC's sight. There is one check for each action spent on moving (two a round at
  most): walking on with the same move action keeps the roll, which only counts again if it falls short of
  what the mover then meets, such as a cone walked into.
- Any damage makes it aware.
- An attack on an unaware NPC has +2 to hit and deals double damage.
- While every hostile NPC in play is unaware the level is in the stealth state: rounds count as in combat,
  but only the party acts.

The cone is drawn cut short where walls and closed doors stand in its way.

Example: the orc guard of the alchemist's garden stands at the tower's door, on its west side, looking
south across the garden (`facing: 113`, `viewMeters: 20`, `viewAngle: 130`): walking straight at him crosses his cone, going round the tower the other
way comes up behind him.

## Sleeping characters

`asleep: true` on a character puts it to sleep from the start of the level. Asleep it takes no turns, does not
move, talk, trade or make opportunity attacks, and notices nothing (it is not `watching`, see Events). Attacked, it is caught like a character that has not noticed its attacker (+2 to hit, double damage).
It wakes when it takes damage, or when someone next to it uses the "Wake up" option shown when looking at it
(a quick action). The map label reads "name (asleep) zzz".

## Teams

Every character is in a team. The party is one team; all the NPCs of a level are in one team too, unless an NPC
names another with `team`. Those of one team never fight each other.

- An NPC's `mood` is only how it feels about the party, and each NPC has its own: a Diplomacy check or a taunt
  changes that one NPC, whatever its team.
- Two NPC teams fight when either lists the other in `foes`. Their members attack each other on sight, whatever
  their mood towards the party, and being attacked by another NPC does not turn anyone against the party.
- Time is counted (combat) while an NPC hostile to the party is in play, or two NPCs of teams at war can see
  each other.

```ts
// Tzel gets fired: the guards and the prisoners are at war, the prisoners are friendly to Tzel
{ ...guard, mood: 'neutral', team: 'hall-guards', foes: ['hall-prisoners'] }
{ ...prisoner, mood: 'friendly', team: 'hall-prisoners', foes: ['hall-guards'] }
```

Walking past someone of its own team, a character counts only half of the other's size, so a friend does not
block a corridor; where it stops it needs the whole room, and those of another team always count whole.
With no time limit, i.e. outside combat, a character walks straight through those of its team; it still needs
the whole room where it stops.

The rules are in `src/lib/rules/teams.ts`. A `band` (below) is something else: who raises the alarm together.

## NPCs who join the party

An event with the `joinParty` effect wins an NPC over (see Events), e.g. triggered by a topic it has answered: it and
the living of its `team` become party members, played by the player, with what they carry and their gold. Give the
topic `by`, the id of a party member, when only that one can bring it up. An NPC with `steadfast: true` is neither taunted nor won over with diplomacy: its
conversation only offers its topics. One with `unmoved: true` has both options, and both fail: a taunt leaves its
mood as it is, and the Diplomacy check has a DC nobody reaches, e.g. the clerk of the coach office. The party pays together: what a buyer is short of comes out of the others' gold.

The characters of a campaign are all in the campaign, in their initial state, and nowhere else. One who is in a scene
without being in its party is not written among the NPCs of the level: the scene lists it in `others`, with the area
(map or place) and the spot it stands on, and its `role` there, i.e. what it is like as an NPC (mood, team, topics).
It is on the map the first time the party enters that area.

Example: Tzel and Morgan in Darkhold, neutral and steadfast, in front of the coach office. Rondel tells them his plan
and both join, bringing the gold that makes up the fare.

## Things done with objects

An object's `actions` are done from its options, and the log tells the `result`. What an action takes and what comes
of it is written as events of the map, triggered by `objectAction` (see Events). Example: the table in Rondel's shop
forges copies of the coach ticket; one event refuses whoever does not carry the ticket and the forgery kit, the next
gives the copies.

## Guards: bands, keeping the party in, hunting

- NPCs with the same `band` stand together: when one of them turns hostile (attacked, hit by a spell, taunted) the
  living ones all do, wherever they are on the map. Those in sections still hidden are found hostile there.
- An NPC with `guardedBy` (the name of a band) has that band stand up for it: when it turns hostile, e.g. attacked,
  the band does too, but only if one of the band sees it: alive, awake, with no wall or closed door between it and the
  NPC. Out of their sight, e.g. in a back alley, nobody comes. It is not of the band: when one of them turns, it stays
  as it is. Example: everybody in the
  market square of Darkhold is `guardedBy` the castle guards.
- Guards who keep the party somewhere are two events of the map (see Events): one triggered by the door of the place
  being opened, one by a party member standing outside it, both with the guards `watching` and the `turnHostile` effect.
- A hostile NPC only goes for enemies it can see. One with `hunts: true` goes for the closest in play even out of
  sight: it opens the closed doors in its way (locked ones stop it, and so do doors that lead to another level), and
  when others block the way it comes up behind them. Give it `attitude: 'aggressive'`, or it only moves when one move
  gets it within reach.
- A `defensive` NPC holds its post: it only leaves it to strike someone one move away, until it is hit.
- A single character blocks a corridor less than about 3.2 m (80 px) wider than itself: 100 px is plugged by one
  guard, 140 px by two side by side.

Example: in the Hall of Justice (`darkhold/hall-of-justice.ts`) the captain and his man keep Tzel in his office (two events), the
three in the guardroom hunt, and the two at the main door are defensive. The guards move 6 m to Tzel's 9, and the
three start far enough for a man who runs at once to reach the stairs before them.

## Sections

A map can be divided into `sections`, e.g. its rooms, each a list of rectangles (`areas`, which must not overlap) with
a `view`: `display` or `hide`. A hidden section does not show on the map, and the NPCs in it are out of the turn
order. It names its `door`, the id of a door of the map: the first time that door is opened (opened, unlocked, picked
or broken) the section is displayed, for good, and the living in it roll initiative. A section displayed from the
start needs no door. A map without sections is all displayed.

```ts
sections: [
	{ id: 'shop', name: 'the shop', view: 'display', areas: [{ x: 100, y: 100, width: 460, height: 460 }] },
	{ id: 'laboratory', name: 'the laboratory', view: 'hide', door: 'laboratory-door', areas: [...] }
]
```

`node scripts/build-mocks.mjs` fails when a hidden section names no door of its map.

## Events

What happens on a map beyond the rules is written in its `events` (`LevelEvent` in `src/lib/engine/types.ts`, carried
out by `src/lib/rules/events.ts`). An event has a `trigger` and a `result`, a list of effects carried out in order;
`when` lists conditions that must all hold, and `once: true` makes it happen a single time. Only what the party does
triggers events. Those of a map are tried in the order they are written.

Triggers:

- `entered`: the party comes onto the map for the first time, e.g. as the level starts.
- `doorOpened` (`doors`): one of the doors is opened, unlocked, picked or broken.
- `leftArea` (`area`): after the party moved, a living party member stands outside the rectangle.
- `leaving` (`door`): someone is about to go through a door with `leadsTo`.
- `topicAnswered` (`npc`, `topic`): the NPC has answered the topic.
- `objectAction` (`object`, `action`): someone is about to do the action of the object.

Conditions:

- `carries` / `lacks` (`items`, `by`): every item is carried, or not, by the `actor` (who triggered the event) or by
  the `party` between them.
- `watching` (`npcs`): one of the NPCs is alive, awake, in a displayed section and not hostile yet.

Effects:

- `turnHostile` (`npcs`): the NPCs turn hostile, each with its `band`.
- `refuse` (`text`, `by`): what triggered the event is not done (`leaving`, `objectAction`), and no later event
  happens; the log says the text of the party member `by`, or of the one who tried.
- `joinParty` (`npc`): the NPC and the living of its `team` become party members.
- `give` (`items`): the items go to the inventory of the one who triggered the event.
- `tell` (`text`): the log says the text of the one who triggered the event.
- `dialogue` (`lines`, each with `by`, a character id, and `text`): the characters talk to each other. The lines are
  shown one at a time, as balloons coming out of the speakers in the list of characters (which lists them all
  while they talk), and go to the log; nothing else is done until the
  last, e.g. on `leaving` the level is only left then. Nothing is said unless every speaker is on the map, alive.
  This is apart from talking to an NPC (topics, taunts, diplomacy). Examples: Rondel and Azeem at the garden gate; the captain as Tzel's scene starts.

```ts
// Tzel gets fired: the door of his office opened with one of his keepers there to see it
{
	id: 'tzel-opens-the-office-door',
	trigger: { type: 'doorOpened', doors: ['office-door'] },
	when: [{ type: 'watching', npcs: ['guard-captain', 'office-guard'] }],
	result: [{ type: 'turnHostile', npcs: ['guard-captain', 'office-guard'] }],
	once: true
}
```

`node scripts/build-mocks.mjs` fails when an event names a door, an object or an action its map does not have.

## Hidden ways and ways of escape

- An object's `secret` can hold a `door`: found by inspecting the object (Intelligence against the `dc`), it is added
  to the doors of the map. Give it `leadsTo`, and lay it across the object that hides it, so it blocks nothing more.
- A door with `escape: true` can be gone through in the middle of a fight; through any other, nobody leaves while a
  hostile NPC that has noticed the party is in play.

- A locked door with `noLock: true` has no lock to pick or to turn a key in, e.g. a grate: it can only be forced open,
  with the Strength check against its `breakDC`.

Example: the drain of the torture chamber hides the shaft out of the Hall, the end of the scene, under a grate to be
forced open (Strength against 15).

## Doors to other levels

A door with `leadsTo` set to the id of another map or place of the level (see `Level` in `src/lib/level/types.ts`) is entered instead of
opened: the whole party moves to that level, on its `partyStart` spots, keeping hit points, inventory
and gold. Nobody can leave while a hostile NPC that has noticed the party is in play. The level left is kept as it is (doors,
containers, revealed sections, NPCs and bodies) and found that way when the party comes back, until the
page is reloaded.

- There is nothing behind such a door on its own map: close the gap it fills with walls on both sides,
  and leave it `closed` (or `locked`, to be unlocked first), never `open`.
- A level needs at least as many `partyStart` spots as there are party members.
- For the way back, give the level `arrivals` from the other one: spots in front of the door that leads
  there, used instead of `partyStart` when the party comes from it.

- An event triggered by `leaving` the door, with the `refuse` effect, lets nobody through (see Events): with a `lacks`
  condition, until the party carries an item; with no condition never, e.g. the open town gate of Darkhold, a `passage`
  that only answers that it is 1500 km to Waterdeep.

Example: the street has the manor's door leading to the experiment, whose front door leads back, and the
party arrives in the street in front of the manor. The Drunken Calf, in Waterdeep, does the same for the crypt.

## Waterdeep

`waterdeep-a1` (north-west) to `waterdeep-d16` (south-east) are the city cut into 4 × 16 levels of 7120 × 3628 px,
traced from a picture of the map of Waterdeep rather than drawn by hand. Do not edit the tiles: change the tracer and
run it again.

    python3 scripts/waterdeep/labels.py scripts/waterdeep/waterdeep.jpg # the names on the map: macOS text recognition
    python3 scripts/waterdeep/trace.py scripts/waterdeep/waterdeep.jpg # needs numpy, opencv-python-headless, shapely
    node scripts/waterdeep/draw.mjs                             # the pencil backgrounds, from what trace.py left

The picture is kept as scripts/waterdeep/waterdeep.jpg.

src/lib/mocks/level/waterdeep/wards.json holds the wards (neighbourhoods) of the city: for each, a short description
of what it is like, its border, and the tiles it covers (`tileWards` lists the wards on each tile, largest first). It also
holds the landmarks: the Walking Statues, squares and courts, the gates and what lies outside the walls, each with its
ward and tile. The borders are approximate, read by hand off the map: change them in scripts/waterdeep/wards.py and run
it again. Nothing uses it yet.

labels.py only needs running again when the picture changes; its result, scripts/waterdeep/labels.json, is kept.
Names it reads wrong are put right in its FIXES.

- Light ground in the picture is open, roofs, trees and the sea are walls. The whole city is traced at once and then
  cut, so a street leaving one tile meets the same street in the next.
- The lettering of the names is wiped off before tracing, and each name is written back in the background at the same
  place and angle, in the middle of its street. The minimap shows them too when zoomed in.
- Blocks are traced with straight fronts, and drawn as a row of houses along each front, each with its roof, and a
  yard behind.
- Every street is widened by a little: as drawn, most are too narrow to walk down. Gaps too narrow for a character
  (and for the 10 px grid of pathfinding) are closed.
- Where open ground crosses the edge between two tiles, each side gets a way on: a door with `passage` and `leadsTo`,
  stretched along the edge. Arriving through one, the party stands on the spots the other tile has under that way's
  id in `arrivals` (see `?via=` in the page URL).
- Some things the picture does not say are written in the tracer by hand: the roads through the gates, and where
  the names of the wards are lettered over the roofs.
- Tiles that are only sea are left out. A few parts are not reachable from the city on foot: Deepwater Isle,
  Stormhaven, the cliff tops west of the Castle Ward and some of the piers.

### Places in the city

The taverns, shops, temples and other places of the city the party can go into are listed in
scripts/waterdeep/places.py, with where each stands on the map of the city. Run after trace.py, it puts a door for
each on the front of the nearest house of its tile, with spots in the street in front of it, and writes
src/lib/mocks/level/waterdeep/places.json; draw.mjs then writes each place's name on its building.

    python3 scripts/waterdeep/places.py
    node scripts/waterdeep/check-places.mjs [place ids...]   # checks the places' own levels

Each place's own level is in src/lib/mockSources/level/waterdeep/places/<id>/index.ts, exporting `area`: it is found
on its own, and only then does its door appear in the city. Its front door has `leadsTo: streetOf('<id>')`; coming
back out, the party stands in front of the place's door in the city. Its ids are prefixed with the place's id. The
pencil backgrounds of the places are drawn by scripts/waterdeep/places/draw-<ward>.mjs.

A place can lead to an older level instead of one of its own (LEVELS in places.py): the Drunken Calf, in the
Southern Ward, is the inn of the crypt level, whose front door leads back out to it. A new game starts at its door
(START_PLACE in src/lib/mockSources/level/waterdeep/index.ts).
