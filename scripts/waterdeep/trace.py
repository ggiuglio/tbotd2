"""Traces the map of Waterdeep into 8 x 16 levels whose streets line up from one to the next.

    python3 scripts/waterdeep/trace.py path/to/waterdeep.jpg

Needs numpy, opencv-python-headless and shapely. Writes:
- src/lib/mockSources/level/waterdeep/tiles/<id>.json: each level's walls, ways on to its neighbours and starting spots
  (the game reads them once scripts/build-mocks.mjs has written them to src/lib/mocks)
- scripts/waterdeep/shapes/<id>.json: the shapes to draw its background from, see draw.mjs (not kept in git)
- static/maps/waterdeep/overview.svg: the whole city, small and plain, for the minimap
- src/lib/mocks/level/waterdeep/names.json: the names of the streets, for the minimap

How: the picture is split into what can be walked on (streets, squares, open ground: light) and what cannot
(roofs, trees, the sea: dark or blue-green), cleaned of lettering and of gaps too narrow for anyone, and the
outlines of what cannot be walked on become the walls. This is done once for the whole city, then cut into tiles,
so a street leaving one tile meets the same street in the next. Where a street crosses the edge between two
tiles, each side gets a way on (a door with leadsTo) and spots to arrive on from the other side.
"""

import json
import math
import sys
from pathlib import Path

import cv2
import numpy as np
from shapely import STRtree, prepare
from shapely.geometry import LineString, MultiLineString, Point, Polygon, box
from shapely.ops import unary_union

ROOT = Path(__file__).resolve().parents[2]
LEVELS = ROOT / 'src/lib/mockSources/level/waterdeep/tiles'
MOCKS = ROOT / 'src/lib/mocks/level/waterdeep'
OVERVIEW = ROOT / 'static/maps/waterdeep/overview.svg'
# The names written on the map, read by labels.py
LABELS = json.loads((Path(__file__).resolve().parent / 'labels.json').read_text())
# Names given by hand to streets the map leaves unnamed, in the same form: written on the tiles and on the minimap
# like the others, but not wiped off the picture, where nothing is written
NAMES = LABELS + json.loads((Path(__file__).resolve().parent / 'names-added.json').read_text())
SHAPES = Path(__file__).resolve().parent / 'shapes'

COLS, ROWS = 4, 16
# Map pixels per pixel of the picture: an alley of 7 picture pixels is 2.2 m (25 px a meter), a main street 8 to 10 m.
# Less, and most streets of the picture are too narrow for anyone to walk down
SCALE = 8
# A medium character is 0.75 m in radius, walls count 2 px more (see movement.ts): room to stand, with some spare
STAND = 18.75 + 2 + 3
# How far apart starting spots are: more than a character is wide
SPACING = 42
# How many spots to give for a party, at least, and at most
MIN_SPOTS, MAX_SPOTS = 3, 4
# The narrowest gap at an edge worth a way on, and the longest stretch of edge one way on covers
MIN_WAY, MAX_WAY = 45, 300

disk = lambda d: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (d, d))

# Streets to open by hand, in picture pixels, each a line with a note saying what it is: the roads through the gates
# of the city (the gatehouses are drawn like any building) and streets the tracing cuts short, e.g. where a name
# written over a street hides where it joins another. See openings.json, and preview.py to find where they go
# An opening is as wide as its width, in picture pixels, or wide enough for a cart
OPENINGS = json.loads((Path(__file__).resolve().parent / 'openings.json').read_text())
GATE_WIDTH = 16

# Where the names of the wards are written, in picture pixels: left, top, right, bottom, and whether to clear it all.
# Under a name only what is wider than a letter's stroke is kept; where the letters are too thick for that, the box
# is cleared and the streets under it are laid again by openings.json
WARD_LABELS = [
    (1785, 570, 2360, 840),  # Field Ward, slanting
    (925, 1825, 1220, 2050),  # Sea Ward
    (2025, 1925, 2375, 2165),  # North Ward
    (1645, 3280, 2035, 3520),  # Castle Ward
    (2460, 3320, 2870, 3675),  # City of the Dead
    (2350, 4225, 2755, 4475),  # Trades Ward
    (1995, 5015, 2305, 5240),  # Dock Ward
    (2615, 5505, 3085, 5585, True),  # Southern Ward: SOUTHERN
    (2715, 5615, 2970, 5695, True),  # Southern Ward: WARD
]


# --- Masks, in picture pixels


def masks(picture):
    lab = cv2.cvtColor(picture, cv2.COLOR_BGR2LAB)
    hsv = cv2.cvtColor(picture, cv2.COLOR_BGR2HSV).astype(np.int16)
    light = cv2.GaussianBlur(lab[..., 0].astype(np.float32), (0, 0), 1.0)

    # The sea and the harbour: blue-green, in large bodies
    water = ((hsv[..., 0] > 35) & (hsv[..., 0] < 110) & (hsv[..., 1] < 120) & (light > 90)).astype(np.uint8)
    water = cv2.morphologyEx(water, cv2.MORPH_OPEN, disk(5))
    water = cv2.morphologyEx(water, cv2.MORPH_CLOSE, disk(15))
    water = keep_large(water, 20000, 8)

    walk = (light > 145).astype(np.uint8)
    # The names written on the map (see labels.py): their grey lettering is open ground, the roofs under them not
    chroma = np.hypot(lab[..., 1].astype(np.float32) - 128, lab[..., 2].astype(np.float32) - 128)
    lettering = np.zeros(walk.shape, np.uint8)
    for label in LABELS:
        if label['text'].isupper():
            continue
        a = math.radians(label['angle'])
        box = cv2.boxPoints(((label['x'], label['y']), (label['length'] + 6, label['height'] + 6), label['angle']))
        cv2.fillPoly(lettering, [box.astype(np.int32)], 1)
    walk[(lettering == 1) & (chroma < 16)] = 1
    # Lettering and fine line work on the streets: dark marks that are thin everywhere, or tiny
    dark = 1 - walk
    n, labels, stats, _ = cv2.connectedComponentsWithStats(dark, 8)
    thickness = np.zeros(n, np.float32)
    np.maximum.at(thickness, labels.ravel(), cv2.distanceTransform(dark, cv2.DIST_L2, 3).ravel())
    area = stats[:, cv2.CC_STAT_AREA]
    drop = ((thickness <= 2.6) & (area < 3000)) | (area < 60)
    drop[0] = False
    walk[drop[labels] & (dark == 1)] = 1
    walk[water == 1] = 0
    # The names of the wards are big pale letters over the roofs, which would read as open ground: under them
    # only what is wider than a letter's stroke is kept
    for x0, y0, x1, y1, *clear in WARD_LABELS:
        under = walk[y0:y1, x0:x1]
        walk[y0:y1, x0:x1] = 0 if clear else cv2.morphologyEx(under, cv2.MORPH_OPEN, disk(15))
    for opening in OPENINGS:
        points = np.array(opening['points'], np.int32)
        cv2.polylines(walk, [points], False, 1, thickness=opening.get('width', GATE_WIDTH))
    # Courtyards shut in by houses are filled, then every street is widened by a pixel on each side: most are drawn
    # too narrow for anyone to walk down, even at this scale
    walk = keep_large(walk, 1500, 4)
    walk = cv2.dilate(walk, disk(3)) * (1 - water)
    # Gaps still too narrow for anyone are closed. Narrower than this, finding a path on a grid of 10 map pixels
    # (see pathfinding.ts) cannot be counted on to get through
    walk = cv2.morphologyEx(walk, cv2.MORPH_OPEN, disk(7))
    walk = keep_large(walk, 1500, 4)
    # Specks left on the streets are cleared, and the outlines smoothed a little
    blocked = keep_large(1 - walk, 40, 8)
    blocked = cv2.morphologyEx(blocked, cv2.MORPH_CLOSE, disk(3))

    # What a wall is made of, by the colour behind it: 1 a building or rock, 2 water, 3 trees
    trees = (hsv[..., 0] >= 24) & (hsv[..., 0] <= 50) & (hsv[..., 1] > 60) & (hsv[..., 2] > 40) & (hsv[..., 2] < 200)
    kind = np.where(blocked == 1, 1, 0).astype(np.uint8)
    kind[(blocked == 1) & trees] = 3
    kind[(blocked == 1) & (water == 1)] = 2
    kind = cv2.medianBlur(kind, 5)
    kind[blocked == 0] = 0
    return blocked, kind


def keep_large(mask, min_area, connectivity):
    n, labels, stats, _ = cv2.connectedComponentsWithStats(mask, connectivity)
    keep = np.zeros(n, np.uint8)
    keep[1:] = stats[1:, cv2.CC_STAT_AREA] > min_area
    return keep[labels]


# --- What cannot be walked on, as polygons in map pixels


def obstacles(blocked):
    # Smoothed and traced at twice the size of the picture, so that the outlines come out as straight fronts and
    # even curves rather than the staircase of its pixels
    soft = cv2.GaussianBlur(blocked.astype(np.float32), (0, 0), 1.5)
    soft = cv2.resize(soft, (blocked.shape[1] * 2, blocked.shape[0] * 2), interpolation=cv2.INTER_LINEAR)
    contours, hierarchy = cv2.findContours((soft > 0.5).astype(np.uint8), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    del soft
    hierarchy = hierarchy[0]
    # Fronts as long straight runs: a street is lined by houses, not by a coastline
    simple = [cv2.approxPolyDP(c, 5.0, True).reshape(-1, 2).astype(float) * SCALE / 2 for c in contours]
    polygons = []
    for i, (_, _, child, parent) in enumerate(hierarchy):
        if parent != -1 or len(simple[i]) < 3:
            continue
        holes = []
        while child != -1:
            if len(simple[child]) >= 3:
                holes.append(simple[child])
            child = hierarchy[child][0]
        polygon = Polygon(simple[i], holes).buffer(0)
        if not polygon.is_empty:
            polygons.append(polygon)
    return unary_union(polygons)


def rings(geometry):
    for polygon in getattr(geometry, 'geoms', [geometry]):
        if polygon.is_empty:
            continue
        yield polygon.exterior
        yield from polygon.interiors


# --- Where in the city: the nearest name on the map, in picture pixels

WARDS = [
    ('the Field Ward', 2059, 649),
    ('the Sea Ward', 1072, 1946),
    ('the Sea Ward', 900, 1300),
    ('the North Ward', 2200, 2002),
    ('the North Ward', 2600, 1300),
    ('the Castle Ward', 1833, 3398),
    ('the Castle Ward', 1700, 2800),
    ('the City of the Dead', 2651, 3497),
    ('the Trades Ward', 2538, 4343),
    ('the Dock Ward', 2143, 5104),
    ('the Dock Ward', 1500, 4650),
    ('the Southern Ward', 2792, 5753),
    ('the slopes of Mount Waterdeep', 1000, 4100),
    ('the cliffs above the sea', 650, 2900),
    ('the Mud Flats', 367, 705),
    ('Stormhaven Island', 268, 5978),
    ('Deepwater Isle', 931, 7078),
    ('Deepwater Isle', 1700, 6650),
    ('the farmland east of the city', 3200, 800),
    ('the farmland east of the city', 3300, 2900),
    ('the river road outside the walls', 3250, 4800),
    ('the shore south of the city', 3200, 6300),
]


def ward_at(x, y):
    return min(WARDS, key=lambda w: (w[1] - x) ** 2 + (w[2] - y) ** 2)[0]


# What a wall is, by what it is made of and where it is. Each wall gets one of these, picked by its place
BUILDINGS = {
    'the Field Ward': [
        'a ramshackle shack of scavenged boards',
        'the mud-brick wall of a crowded hovel',
        'a lean-to propped against its neighbour, patched with sailcloth',
        'a pen of rough fencing, smelling of goats',
    ],
    'the Sea Ward': [
        'the pale stone front of a noble villa, its windows high and barred',
        'a tall garden wall, the tops of fruit trees showing over it',
        "the carved outer wall of a temple",
        'the front of a fine townhouse, a coat of arms above the door',
    ],
    'the North Ward': [
        "the well-kept front of a merchant family's house",
        'a townhouse with window boxes, its shutters closed',
        'a garden wall of dressed stone, a gate locked in it',
        'the front of a quiet villa, a lantern burning by its door',
    ],
    'the Castle Ward': [
        'the stone front of a guildhall',
        'a row of tall, narrow houses leaning over the street',
        'the back wall of a counting-house',
        'the front of an inn, its sign swinging over the door',
    ],
    'the City of the Dead': [
        'a marble mausoleum, its door sealed',
        'the wall of a family crypt, names cut deep in the stone',
        'a row of weathered tombs',
    ],
    'the Trades Ward': [
        'a shop front, its wares taken in for the night',
        'the wall of a busy workshop',
        "a guild's warehouse, its doors chained",
        'the front of a smithy, the smell of coal smoke about it',
    ],
    'the Dock Ward': [
        'the sagging timber wall of a tenement',
        'a warehouse wall, its doors chained',
        "the back of a sailors' tavern",
        'a rope-walk, coils of hemp stacked against it',
    ],
    'the Southern Ward': [
        'the wall of a caravan stable',
        "a teamster's yard behind a plank fence",
        'the front of a cheap boarding house',
        'a wagon shed, its doors shut on carts',
    ],
    'the slopes of Mount Waterdeep': ['a sheer face of grey rock', 'a tumble of boulders', 'the rocky flank of the mountain'],
    'the cliffs above the sea': ['the edge of the cliffs, a long drop to the sea', 'a jumble of rocks'],
    'the Mud Flats': ['a bank of reeds over sucking mud', 'a heap of driftwood and rotting nets'],
    'Stormhaven Island': ['the rough stone wall of a harbour fort', 'a spur of black rock'],
    'Deepwater Isle': ['the rough stone wall of a harbour fort', 'a spur of black rock', 'a stone breakwater'],
    'the farmland east of the city': [
        'a hedgerow, thick and thorny',
        'the wall of a farmhouse',
        'a dry-stone wall around a field',
        'a barn, its doors barred',
    ],
    'the river road outside the walls': ['the steep bank of the river', 'a stone wall along the road', 'a hedgerow'],
    'the shore south of the city': ['a tumble of rocks', 'a fisher\'s hut of tarred planks'],
}
WATER = ['the edge of the water, black and cold', 'the waterline, waves slapping at the stones']
TREES = ['a dense stand of trees', 'an overgrown hedge', 'a thicket of bushes', 'old trees, their roots heaving the ground']


def description(kind, ward, n):
    if kind == 2:
        return WATER[n % len(WATER)]
    if kind == 3:
        return TREES[n % len(TREES)]
    options = BUILDINGS[ward]
    return options[n % len(options)]


def kind_beside(kind, x, y):
    """What the wall at the point, in map pixels, is made of: the most common kind around it"""
    px, py = int(x / SCALE), int(y / SCALE)
    window = kind[max(0, py - 3) : py + 4, max(0, px - 3) : px + 4].ravel()
    window = window[window > 0]
    return int(np.bincount(window).argmax()) if len(window) else 1


# --- Houses: what a block looks like from above


# How deep a house is from the street, and how wide its front, in map pixels
HOUSE_DEPTH = 150
HOUSE_WIDTH = (110, 210)


def houses(block, rng):
    """The houses of a block, one by one: along every front, side by side, each as deep as the block allows up to
    HOUSE_DEPTH, with its roof ridge halfway back. Behind them in a large block, a yard. Returns the yard and the
    houses, each as its outline, its ridge and the back slope of its roof (in shade)"""
    taken = Polygon()
    result = []
    for ring in rings(block):
        coords = list(ring.coords)
        for (x1, y1), (x2, y2) in zip(coords, coords[1:]):
            length = math.hypot(x2 - x1, y2 - y1)
            if length < 30:
                continue
            ux, uy = (x2 - x1) / length, (y2 - y1) / length
            nx, ny = -uy, ux
            mx, my = (x1 + x2) / 2, (y1 + y2) / 2
            if not block.contains(Point(mx + nx * 3, my + ny * 3)):
                nx, ny = -nx, -ny
            # As many houses as fit along the front, all about as wide
            count = max(1, round(length / rng.uniform(*HOUSE_WIDTH)))
            cuts = np.sort(rng.uniform(0.15, 0.85, count - 1) / count + np.arange(1, count) / count) if count > 1 else []
            edges = [0.0, *cuts, 1.0]
            for t0, t1 in zip(edges, edges[1:]):
                ax, ay = x1 + (x2 - x1) * t0, y1 + (y2 - y1) * t0
                bx, by = x1 + (x2 - x1) * t1, y1 + (y2 - y1) * t1
                d = HOUSE_DEPTH * rng.uniform(0.85, 1.1)
                quad = Polygon([(ax, ay), (bx, by), (bx + nx * d, by + ny * d), (ax + nx * d, ay + ny * d)])
                house = quad.intersection(block).difference(taken)
                house = max(getattr(house, 'geoms', [house]), key=lambda g: g.area, default=Polygon())
                if not isinstance(house, Polygon) or house.area < 600:
                    continue
                taken = taken.union(house)
                ridge = LineString([(ax + nx * d / 2, ay + ny * d / 2), (bx + nx * d / 2, by + ny * d / 2)]).intersection(house)
                back = Polygon([(ax + nx * d / 2, ay + ny * d / 2), (bx + nx * d / 2, by + ny * d / 2), (bx + nx * d, by + ny * d), (ax + nx * d, ay + ny * d)]).intersection(house)
                result.append((house, ridge, back))
    yard = block.difference(taken.buffer(0.5))
    return yard, result


def line_coords(geometry, ox, oy):
    """Every line in the geometry, as lists of points relative to the origin"""
    result = []
    for part in getattr(geometry, 'geoms', [geometry]):
        if isinstance(part, LineString) and part.length > 4:
            result.append([[round(x - ox, 1), round(y - oy, 1)] for x, y in part.coords])
        elif hasattr(part, 'geoms') or hasattr(part, 'exterior'):
            for ring in rings(part) if hasattr(part, 'exterior') else []:
                result.append([[round(x - ox, 1), round(y - oy, 1)] for x, y in ring.coords])
            if hasattr(part, 'geoms'):
                result += line_coords(part, ox, oy)
    return result


def polygon_coords(geometry, ox, oy):
    result = []
    for polygon in getattr(geometry, 'geoms', [geometry]):
        if isinstance(polygon, Polygon) and polygon.area >= 4:
            result.append(
                {
                    'outer': [[round(x - ox, 1), round(y - oy, 1)] for x, y in polygon.exterior.coords],
                    'holes': [[[round(x - ox, 1), round(y - oy, 1)] for x, y in hole.coords] for hole in polygon.interiors],
                }
            )
    return result


def tile_labels(tbox):
    """The names to write on a tile, in its own map pixels: every one that reaches into it"""
    ox, oy = tbox.bounds[:2]
    result = []
    for label in NAMES:
        if not label['show']:
            continue
        x, y, half = label['x'] * SCALE, label['y'] * SCALE, label['length'] * SCALE / 2 + 40
        if tbox.intersects(box(x - half, y - half, x + half, y + half)):
            result.append(
                {
                    'text': label['text'],
                    'x': round(x - ox, 1),
                    'y': round(y - oy, 1),
                    'angle': label['angle'],
                    'length': round(label['length'] * SCALE, 1),
                    'height': round(label['height'] * SCALE, 1),
                }
            )
    return result


# --- The whole city for the minimap: in picture pixels, outlines simplified, no pencil


def overview(drawn, width, height):
    fills = {'building': ('#2b2b30', 0.55), 'water': ('#6f8fa8', 0.45), 'trees': ('#5d7a4a', 0.5)}
    paths = {name: [] for name in fills}
    for name, shape in drawn:
        shape = shape.simplify(2.5 * SCALE)
        for polygon in getattr(shape, 'geoms', [shape]):
            if not isinstance(polygon, Polygon) or polygon.area < 40 * SCALE * SCALE:
                continue
            for ring in [polygon.exterior, *polygon.interiors]:
                points = [(round(x / SCALE), round(y / SCALE)) for x, y in ring.coords]
                paths[name].append('M' + 'L'.join(f'{x} {y}' for x, y in points) + 'Z')
    layers = ''.join(
        f'<path fill="{color}" fill-opacity="{opacity}" fill-rule="evenodd" d="{"".join(paths[name])}"/>'
        for name, (color, opacity) in fills.items()
    )
    OVERVIEW.parent.mkdir(parents=True, exist_ok=True)
    OVERVIEW.write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" width="{width}" height="{height}">'
        f'<rect width="{width}" height="{height}" fill="#f6f3ec"/>{layers}</svg>\n'
    )
    print(f'{OVERVIEW}: {OVERVIEW.stat().st_size // 1024} KB')


# --- Tiles


def tile_id(col, row):
    return f'waterdeep-{"abcdefgh"[col]}{row + 1}'


def main(picture_path):
    picture = cv2.imread(picture_path)
    if picture is None:
        sys.exit(f'Cannot read {picture_path}')
    height, width = picture.shape[:2]
    blocked, kind = masks(picture)
    print('masks done')
    solid = obstacles(blocked)
    print('obstacles done')
    solid_parts = list(getattr(solid, 'geoms', [solid]))
    for part in solid_parts:
        prepare(part)
    solid_tree = STRtree(solid_parts)
    # For drawing only: buildings, water and trees each on their own
    drawn = []
    for k, name in ((1, 'building'), (2, 'water'), (3, 'trees')):
        geometry = obstacles(keep_large((kind == k).astype(np.uint8), 30, 8))
        drawn += [(name, part) for part in getattr(geometry, 'geoms', [geometry]) if not part.is_empty]
    drawn_tree = STRtree([part for _, part in drawn])
    # The houses of every block, worked out on the whole city so that they carry on from one tile to the next
    rng = np.random.default_rng(5)
    roofs = {i: houses(part, rng) for i, (name, part) in enumerate(drawn) if name == 'building'}
    print('houses done')
    overview(drawn, width, height)
    # The names, for the minimap, in map pixels of the whole city
    names = [
        {'text': l['text'], 'x': round(l['x'] * SCALE), 'y': round(l['y'] * SCALE), 'angle': l['angle']}
        for l in NAMES
        if l['show']
    ]
    (MOCKS / 'names.json').write_text(json.dumps(names, separators=(',', ':'), ensure_ascii=False))
    print('drawn shapes:', len(drawn))

    tile_w = width * SCALE / COLS
    tile_h = height * SCALE / ROWS
    assert tile_w == int(tile_w) and tile_h == int(tile_h), (tile_w, tile_h)
    tile_w, tile_h = int(tile_w), int(tile_h)

    def is_solid(x, y):
        p = Point(x, y)
        return any(solid_parts[i].contains(p) for i in solid_tree.query(p))

    # Every wall as polylines, split where what it is made of changes, in map pixels of the whole city
    all_lines = []
    for ring in rings(solid):
        coords = list(ring.coords)
        run, run_kind = [coords[0]], None
        for a, b in zip(coords, coords[1:]):
            k = kind_beside(kind, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
            if run_kind is not None and k != run_kind:
                all_lines.append((run_kind, LineString(run)))
                run = [a]
            run_kind = k
            run.append(b)
        if len(run) > 1:
            all_lines.append((run_kind, LineString(run)))
    line_tree = STRtree([line for _, line in all_lines])
    print('walls:', len(all_lines))

    def clear_spot(x, y, tile):
        """Someone can stand here: on open ground inside the tile, away from every wall and its edges"""
        if x - tile.bounds[0] < STAND or tile.bounds[2] - x < STAND or y - tile.bounds[1] < STAND or tile.bounds[3] - y < STAND:
            return False
        p = Point(x, y)
        if is_solid(x, y):
            return False
        near = line_tree.query(p.buffer(STAND))
        return all(all_lines[i][1].distance(p) >= STAND for i in near)

    def spots_from(seeds, tile, inward):
        """Spots for a party, nearest first to the seeds, walking over open ground from them"""
        step = 12
        x0, y0 = tile.bounds[0], tile.bounds[1]
        key = lambda x, y: (round((x - x0) / step), round((y - y0) / step))
        frontier = []
        seen = set()
        for sx, sy in seeds:
            # Seeds on the edge are moved just inside, or rounding to the grid can put them out of the tile
            sx = min(max(sx, tile.bounds[0] + step), tile.bounds[2] - step)
            sy = min(max(sy, tile.bounds[1] + step), tile.bounds[3] - step)
            k = key(sx, sy)
            if k not in seen:
                seen.add(k)
                frontier.append(k)
        chosen = []
        visited = 0
        while frontier and len(chosen) < MAX_SPOTS and visited < 4000:
            nxt = []
            for kx, ky in frontier:
                visited += 1
                x, y = x0 + kx * step, y0 + ky * step
                inside = tile.bounds[0] <= x <= tile.bounds[2] and tile.bounds[1] <= y <= tile.bounds[3]
                if not inside or is_solid(x, y):
                    continue
                if clear_spot(x, y, tile) and all(math.hypot(x - cx, y - cy) >= SPACING for cx, cy in chosen):
                    chosen.append((x, y))
                    if len(chosen) == MAX_SPOTS:
                        break
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    k = (kx + dx, ky + dy)
                    if k not in seen:
                        seen.add(k)
                        nxt.append(k)
            # Into the tile first: away from the edge the party comes in by
            if inward:
                nxt.sort(key=lambda k: -(inward[0] * k[0] + inward[1] * k[1]))
            frontier = nxt
        return [(round(x - x0), round(y - y0)) for x, y in chosen]

    open_ground = 1 - blocked
    clearance = cv2.distanceTransform(open_ground, cv2.DIST_L2, 5)
    src_w, src_h = width / COLS, height / ROWS

    def widest_open(col, row):
        x0, y0 = int(col * src_w), int(row * src_h)
        part = open_ground[y0 : int((row + 1) * src_h), x0 : int((col + 1) * src_w)]
        n, labels, stats, _ = cv2.connectedComponentsWithStats(part, 4)
        if n < 2:
            return ((col + 0.5) * tile_w, (row + 0.5) * tile_h)
        largest = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
        room = np.where(labels == largest, clearance[y0 : y0 + part.shape[0], x0 : x0 + part.shape[1]], 0)
        y, x = np.unravel_index(int(np.argmax(room)), room.shape)
        return ((x0 + x + 0.5) * SCALE, (y0 + y + 0.5) * SCALE)

    tiles = {}
    for row in range(ROWS):
        for col in range(COLS):
            tiles[(col, row)] = {
                'box': box(col * tile_w, row * tile_h, (col + 1) * tile_w, (row + 1) * tile_h),
                'doors': [],
                'arrivals': {},
            }

    # The ways on: where open ground crosses the edge between two tiles, cut into stretches of MAX_WAY at most
    def crossings(edge):
        open_ground = edge.difference(solid)
        for part in getattr(open_ground, 'geoms', [open_ground]):
            if part.is_empty or part.length < MIN_WAY:
                continue
            pieces = math.ceil(part.length / MAX_WAY)
            for i in range(pieces):
                yield LineString([part.interpolate(i / pieces, normalized=True), part.interpolate((i + 1) / pieces, normalized=True)])

    directions = {'n': (0, -1), 's': (0, 1), 'w': (-1, 0), 'e': (1, 0)}
    opposite = {'n': 's', 's': 'n', 'w': 'e', 'e': 'w'}
    words = {'n': 'north', 's': 'south', 'w': 'west', 'e': 'east'}
    pairs = []
    for row in range(ROWS):
        for col in range(COLS):
            if col + 1 < COLS:
                x = (col + 1) * tile_w
                pairs.append(((col, row), (col + 1, row), 'e', LineString([(x, row * tile_h), (x, (row + 1) * tile_h)])))
            if row + 1 < ROWS:
                y = (row + 1) * tile_h
                pairs.append(((col, row), (col, row + 1), 's', LineString([(col * tile_w, y), ((col + 1) * tile_w, y)])))

    for a, b, side, edge in pairs:
        n = 0
        for way in crossings(edge):
            (x1, y1), (x2, y2) = way.coords
            mx, my = (x1 + x2) / 2, (y1 + y2) / 2
            seeds = [way.interpolate(t, normalized=True).coords[0] for t in (0.5, 0.3, 0.7, 0.1, 0.9)]
            # Arriving in b from a comes in by b's edge on the opposite side, heading the way of the crossing
            dx, dy = directions[side]
            spots_b = spots_from(seeds, tiles[b]['box'], (dx, dy))
            spots_a = spots_from(seeds, tiles[a]['box'], (-dx, -dy))
            if len(spots_a) < MIN_SPOTS or len(spots_b) < MIN_SPOTS:
                continue
            # Whoever arrives must be able to go back: the first spot on each side within reach of the way on
            # (1.5 m from the edge of a character, see checkReach)
            reach = 18.75 + 37.5 - 1
            if any(way.distance(Point(sx + tiles[t]['box'].bounds[0], sy + tiles[t]['box'].bounds[1])) > reach for t, (sx, sy) in ((a, spots_a[0]), (b, spots_b[0]))):
                continue
            n += 1
            id_a = f'{tile_id(*a)}-{side}{n}'
            id_b = f'{tile_id(*b)}-{opposite[side]}{n}'
            for here, there, door_id, back_id, way_side, spots_there in (
                (a, b, id_a, id_b, side, spots_b),
                (b, a, id_b, id_a, opposite[side], spots_a),
            ):
                ox, oy = tiles[here]['box'].bounds[:2]
                ward_here = ward_at(mx / SCALE - directions[way_side][0] * 30, my / SCALE - directions[way_side][1] * 30)
                ward_there = ward_at(mx / SCALE + directions[way_side][0] * 30, my / SCALE + directions[way_side][1] * 30)
                text = f'the way on to the {words[way_side]}'
                if ward_there != ward_here:
                    text += f', into {ward_there}'
                tiles[here]['doors'].append(
                    {
                        'id': door_id,
                        'from': {'x': round(x1 - ox), 'y': round(y1 - oy)},
                        'to': {'x': round(x2 - ox), 'y': round(y2 - oy)},
                        'description': text,
                        'state': 'closed',
                        'passage': True,
                        'leadsTo': tile_id(*there),
                    }
                )
                # Spots in the tile on the other side, for those coming through this way on
                tiles[there]['arrivals'][door_id] = [{'x': x, 'y': y} for x, y in spots_there]
    print('ways on done')

    LEVELS.mkdir(parents=True, exist_ok=True)
    SHAPES.mkdir(parents=True, exist_ok=True)
    for old in LEVELS.glob('*.json'):
        old.unlink()
    for (col, row), tile in tiles.items():
        tid = tile_id(col, row)
        tbox = tile['box']
        ox, oy = tbox.bounds[:2]
        cx, cy = (tbox.bounds[0] + tbox.bounds[2]) / 2, (tbox.bounds[1] + tbox.bounds[3]) / 2
        ward = ward_at(cx / SCALE, cy / SCALE)

        # Somewhere to start when the level is played on its own: the widest open place of the largest open area
        start = spots_from([widest_open(col, row)], tbox, None)
        if len(start) < MIN_SPOTS and not tile['doors']:
            print(f'{tid}: nothing to walk on, left out')
            continue
        if len(start) < MIN_SPOTS:
            # Nothing open near the middle: where the first way on leads in
            start = next(iter(tile['arrivals'].values()))
            start = [(s['x'], s['y']) for s in start]

        descriptions, walls = [], []
        for i in line_tree.query(tbox):
            k, line = all_lines[i]
            piece = line.intersection(tbox)
            for part in getattr(piece, 'geoms', [piece]):
                if part.is_empty or not isinstance(part, LineString) or part.length < 1:
                    continue
                coords = [(round(x - ox), round(y - oy)) for x, y in part.coords]
                coords = [c for j, c in enumerate(coords) if j == 0 or c != coords[j - 1]]
                if len(coords) < 2:
                    continue
                mx, my = part.interpolate(0.5, normalized=True).coords[0]
                # Picked by where the wall is, not by its place among all the walls of the city: a fix to the streets
                # in one place leaves the descriptions everywhere else as they were
                text = description(k, ward_at(mx / SCALE, my / SCALE), int(mx) // 50 * 7 + int(my) // 50 * 13)
                if text not in descriptions:
                    descriptions.append(text)
                walls.append([descriptions.index(text)] + [v for c in coords for v in c])

        level = {
            'id': tid,
            'name': f'Waterdeep {"ABCDEFGH"[col]}{row + 1}: {ward[0].upper() + ward[1:]}',
            'width': tile_w,
            'height': tile_h,
            'descriptions': descriptions,
            'walls': walls,
            'doors': tile['doors'],
            'partyStart': [{'x': x, 'y': y} for x, y in start],
            'arrivals': tile['arrivals'],
        }
        (LEVELS / f'{tid}.json').write_text(json.dumps(level, separators=(',', ':')))

        # The shapes to draw, by what they are made of, in the tile's own map pixels
        shapes, yards, roof_houses = [], [], []
        for i in drawn_tree.query(tbox):
            name, whole = drawn[i]
            for shape in polygon_coords(whole.intersection(tbox), ox, oy):
                shapes.append({'kind': name, **shape})
            if i in roofs:
                yard, block_houses = roofs[i]
                yards += polygon_coords(yard.intersection(tbox), ox, oy)
                for house, ridge, back in block_houses:
                    if not house.intersects(tbox):
                        continue
                    for outline in polygon_coords(house.intersection(tbox), ox, oy):
                        roof_houses.append(
                            {
                                'outline': outline['outer'],
                                'ridge': line_coords(ridge.intersection(tbox), ox, oy),
                                'back': polygon_coords(back.intersection(tbox), ox, oy),
                            }
                        )
        (SHAPES / f'{tid}.json').write_text(
            json.dumps(
                {'width': tile_w, 'height': tile_h, 'shapes': shapes, 'yards': yards, 'houses': roof_houses, 'labels': tile_labels(tbox)},
                separators=(',', ':'),
            )
        )
        print(f'{tid}: {len(walls)} walls, {len(tile["doors"])} ways on, {len(start)} start spots')


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
