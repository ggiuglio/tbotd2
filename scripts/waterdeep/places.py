# The places of Waterdeep that the party can go into (taverns, shops, temples, ...): each gets a door on the house
# front of its city tile nearest to where it is said to stand, with spots in the street in front of it to come back
# out on. Written to src/lib/mocks/level/waterdeep/places.json; each place's own level, with the door leading back,
# is in src/lib/mockSources/level/waterdeep/places/<id>/ (see the index there). Run after trace.py, as the doors are put on
# the walls it traced:
#
#     python3 scripts/waterdeep/places.py        # needs numpy, shapely
#
# Where each place stands is read by hand off the map of the city (scripts/waterdeep/waterdeep.jpg), in its pixels,
# often only guessed from the ward it is in: move it below and run this again.
import importlib.util
import json
import sys
from pathlib import Path

import numpy as np
import shapely
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union

ROOT = Path(__file__).resolve().parents[2]
TILES = ROOT / 'src/lib/mockSources/level/waterdeep/tiles'
SHAPES = ROOT / 'scripts/waterdeep/shapes'
OUT = ROOT / 'src/lib/mocks/level/waterdeep/places.json'

COLS, ROWS, SCALE = 4, 16, 8
TILE_W, TILE_H = 7120, 3628

# A medium character's radius, and a little room to spare, in map pixels
RADIUS = 18.75
CLEAR = RADIUS + 3
# The door, along the wall, and how far from its middle the spots in front of it are
DOOR = 64
OUT_FRONT = 45
# Doors are kept this far from the edges of the tile (and its ways on) and from each other
EDGE = 200
APART = 400

# id, name, ward, kind, where (picture pixels), what it is (for its level), the door as seen from the street
PLACES = [
    # The Castle Ward
    ('yawning-portal', 'The Yawning Portal', 'castle', 'tavern', (1450, 2950),
     "Famous adventurers' tavern, built over the entrance to Undermountain: a well in the middle of the common room "
     'goes down into the dungeon.', "the heavy oak door of the Yawning Portal, a gaping well painted on its sign"),
    ('crawling-spider', 'The Crawling Spider', 'castle', 'tavern', (1300, 3300),
     'A dim tavern.', "the low door of the Crawling Spider, a black iron spider hanging over it"),
    ('elfstone-tavern', 'The Elfstone Tavern', 'castle', 'tavern', (1950, 3600),
     'A tavern.', 'the door of the Elfstone Tavern, a green stone set in its lintel'),
    ('house-of-gems', 'The House of Gems', 'castle', 'guild', (1900, 3000),
     "The hall of the Jewelers' Guild.", "the iron-bound door of the House of Gems, the Jewelers' Guild"),
    ('map-house', 'The Map House', 'castle', 'guild', (1600, 3400),
     "The hall of the Surveyors' and Mapmakers' Guild.", "the door of the Map House, a compass rose carved above it"),
    ('castle-waterdeep', 'Castle Waterdeep', 'castle', 'fortress', (1800, 4275),
     'The fortress on the flank of Mount Waterdeep, home of the city guard and its armouries.',
     'the gate of Castle Waterdeep, guarded day and night'),
    ('piergeirons-palace', "Piergeiron's Palace", 'castle', 'palace', (1700, 3900),
     'The Palace of Waterdeep, seat of the Lords of Waterdeep: halls of audience, offices and courts.',
     "the great bronze doors of Piergeiron's Palace, seat of the Lords"),
    ('blackstaff-tower', 'Blackstaff Tower', 'castle', 'tower', (1150, 3100),
     "The tower of the Blackstaff, the city's archmage, in a walled courtyard. Its walls have no doors to the "
     'uninvited.', 'the gate of the courtyard of Blackstaff Tower, a black stone tower behind it'),
    ('spires-of-the-morning', 'The Spires of the Morning', 'castle', 'temple', (1250, 2750),
     'The temple of Lathander, god of the dawn: rose and gold, its spires catching the first light.',
     'the gilded doors of the Spires of the Morning, temple of Lathander'),
    ('font-of-knowledge', 'The Font of Knowledge', 'castle', 'temple', (1900, 3300),
     'The temple of Oghma, god of knowledge, with its great library.',
     'the doors of the Font of Knowledge, temple of Oghma, an open book carved over them'),

    # The Sea Ward
    ('golden-harp-inn', 'The Golden Harp Inn', 'sea', 'inn', (1300, 1700),
     'An inn whose magical harp plays by itself.', 'the door of the Golden Harp Inn, a golden harp on its sign'),
    ('fiery-flagon', 'The Fiery Flagon', 'sea', 'tavern', (900, 1500),
     'An upscale nautical tavern.', 'the door of the Fiery Flagon, a flaming tankard on its sign'),
    ('gounars-tavern', "Gounar's Tavern", 'sea', 'tavern', (1250, 1150),
     'A tavern where high society comes to be seen.', "the polished door of Gounar's Tavern"),
    ('broken-lance', 'The Broken Lance', 'sea', 'tavern', (700, 2100),
     'A tavern by the Field of Triumph.', 'the door of the Broken Lance, a splintered lance over it'),
    ('aurora-sea', "Aurora's Realms Shop", 'sea', 'shop', (820, 1250),
     "A shop of Aurora's Realms on the Street of the Singing Dolphin: a counter where anything can be ordered from "
     'the catalogue.', "the door of Aurora's Realms Shop, its window full of catalogues"),
    ('halazars-fine-gems', "Halazar's Fine Gems", 'sea', 'shop', (1450, 1350),
     'A jeweller.', "the barred door of Halazar's Fine Gems"),
    ('tammerbunds-glasswares', "Tammerbund's Glasswares", 'sea', 'shop', (1100, 2000),
     'A glassware shop.', "the door of Tammerbund's Glasswares, coloured glass in its windows"),
    ('melvars-chapbooks', "Melvar's Chapbooks and Folios", 'sea', 'shop', (1400, 2100),
     'A bookshop.', "the door of Melvar's Chapbooks and Folios"),
    ('field-of-triumph', 'The Field of Triumph', 'sea', 'arena', (612, 2250),
     'The grand stadium of gladiator fights and tournaments.', 'the arched gate of the Field of Triumph'),
    ('house-of-wonder', 'The House of Wonder', 'sea', 'temple', (950, 2050),
     'The temple of Mystra, goddess of magic.', 'the doors of the House of Wonder, temple of Mystra, stars carved on them'),
    ('temple-of-beauty', 'The Temple of Beauty', 'sea', 'temple', (1100, 800),
     'The temple of Sune, goddess of love and beauty.', 'the rose-red doors of the Temple of Beauty, temple of Sune'),
    ('blue-alley', 'Blue Alley', 'sea', 'maze', (1200, 1500),
     'A blue-painted alley that is in truth a deadly maze of traps and tricks, with a prize at its end.',
     'the narrow entrance of Blue Alley, its walls painted blue'),

    # The North Ward
    ('trollskull-tavern', 'Trollskull Tavern', 'north', 'tavern', (2400, 1700),
     'A haunted tavern on Trollskull Alley, abandoned and being reclaimed.',
     'the door of Trollskull Tavern, a troll skull nailed over it'),
    ('grinning-lion', 'The Grinning Lion', 'north', 'tavern', (1900, 1300),
     'A tavern.', 'the door of the Grinning Lion, a grinning lion painted on its sign'),
    ('misty-beard', 'The Misty Beard', 'north', 'tavern', (2650, 1400),
     'A tavern.', 'the door of the Misty Beard'),
    ('maidens-tears', "A Maiden's Tears", 'north', 'tavern', (2100, 2300),
     'A tavern.', "the door of A Maiden's Tears"),
    ('lady-monsters-menagerie', "Lady Monster's Menagerie", 'north', 'shop', (2500, 2500),
     'Exotic creatures and monster parts for sale.', "the door of Lady Monster's Menagerie, growls behind it"),
    ('book-wyrms-treasure', "Book Wyrm's Treasure", 'north', 'shop', (1750, 1900),
     'A bookshop.', "the door of Book Wyrm's Treasure, a dragon curled round a book on its sign"),
    ('steam-and-steel', 'Steam and Steel', 'north', 'shop', (2800, 2000),
     'A smithy.', 'the door of Steam and Steel, the sound of hammers behind it'),
    ('holyhands-house', 'Holyhands House', 'north', 'temple', (2300, 1200),
     'A temple open to all the gods.', 'the doors of Holyhands House'),
    ('hospice-of-st-laupsenn', 'The Hospice of St. Laupsenn', 'north', 'temple', (2600, 2750),
     'A hospice of Ilmater, god of endurance, where the sick and hurt are tended.',
     'the door of the Hospice of St. Laupsenn, bound hands carved above it'),
    ('cassalanter-villa', 'The Cassalanter Villa', 'north', 'villa', (2200, 2600),
     'The villa of the noble Cassalanter family.', 'the gate of the Cassalanter Villa, the family crest on it'),

    # The Trades Ward
    ('dripping-dagger', 'The Inn of the Dripping Dagger', 'trades', 'inn', (2200, 3000),
     'An inn.', 'the door of the Inn of the Dripping Dagger, a bloody dagger on its sign'),
    ('felzouns-folly', "Felzoun's Folly", 'trades', 'tavern', (2300, 3600),
     'A tavern.', "the door of Felzoun's Folly"),
    ('bowels-of-the-earth', 'The Bowels of the Earth', 'trades', 'tavern', (2500, 4150),
     'A cellar tavern where mercenaries meet.', 'the steps down to the Bowels of the Earth'),
    ('unicorns-horn', "The Unicorn's Horn", 'trades', 'inn', (2200, 4300),
     'A luxury inn.', "the carved door of the Unicorn's Horn, a silver horn on its sign"),
    ('grey-serpent', 'The Grey Serpent', 'trades', 'tavern', (2800, 4250),
     'A tavern.', 'the door of the Grey Serpent, a grey snake coiled on its sign'),
    ('aurora-trades', "Aurora's Realms Shop", 'trades', 'shop', (2120, 3300),
     "A shop of Aurora's Realms on the High Road.", "the door of Aurora's Realms Shop on the High Road"),
    ('house-of-fine-carvers', 'The House of the Fine Carvers', 'trades', 'guild', (2350, 3900),
     "The hall of the carvers' guild.", 'the carved doors of the House of the Fine Carvers'),
    ('the-plinth', 'The Plinth', 'trades', 'temple', (2650, 4300),
     'A towering temple open to all the faiths.', 'the doors of the Plinth, its tower rising above'),

    # The Southern Ward
    ('jade-dancer', 'The Jade Dancer', 'southern', 'tavern', (2700, 4900),
     'A tavern and festhall with a magical statue that dances.', 'the door of the Jade Dancer'),
    ('full-cup', 'The Full Cup', 'southern', 'tavern', (2900, 5300),
     "A rowdy haulers' tavern.", 'the door of the Full Cup'),
    ('spouting-fish', 'The Spouting Fish', 'southern', 'tavern', (2750, 5600),
     'A tavern.', 'the door of the Spouting Fish, a carved fish spouting over it'),
    ('swords-rest', "The Sword's Rest", 'southern', 'inn', (2950, 5850),
     'An inn.', "the door of the Sword's Rest"),
    ('bellisters-hand', "Bellister's Hand", 'southern', 'shop', (2650, 5200),
     'A shop.', "the door of Bellister's Hand"),

    # The Dock Ward
    ('blushing-mermaid', 'The Blushing Mermaid', 'dock', 'tavern', (1900, 5100),
     'A notorious inn and festhall.', 'the door of the Blushing Mermaid, a mermaid painted on its sign'),
    ('skewered-serpent', 'The Skewered Serpent', 'dock', 'tavern', (1500, 4800),
     'A tavern.', 'the door of the Skewered Serpent'),
    ('bloody-fist', 'The Bloody Fist', 'dock', 'tavern', (2200, 5500),
     'A tavern.', 'the door of the Bloody Fist, a red fist on its sign'),
    ('hanged-man', 'The Hanged Man', 'dock', 'tavern', (1150, 4750),
     'A tavern.', 'the door of the Hanged Man, a noose hanging from its sign'),
    ('muleskull-tavern', 'Muleskull Tavern', 'dock', 'tavern', (2300, 4900),
     "A tavern, home of the Dungsweepers' Guild.", 'the door of Muleskull Tavern, a mule skull over it'),
    ('xoblob-shop', 'The Xoblob Shop', 'dock', 'shop', (1700, 4600),
     'A purple curiosity shop.', 'the purple door of the Xoblob Shop'),
    ('felhaurs-fine-fish', "Felhaur's Fine Fish", 'dock', 'shop', (1700, 5200),
     'A fishmonger.', "the door of Felhaur's Fine Fish, reeking of the catch"),
    ('shipwrights-house', "The Shipwrights' House", 'dock', 'guild', (1050, 4900),
     "The hall of the shipwrights' guild.", "the door of the Shipwrights' House"),
    ('shippers-hall', "Shippers' Hall", 'dock', 'guild', (2000, 4700),
     "The hall of the shippers' guild.", "the door of Shippers' Hall"),
    ('three-pearls', 'The Three Pearls', 'dock', 'tavern', (2400, 5700),
     'A nightclub.', 'the door of the Three Pearls, three pearls painted on it'),

    # The City of the Dead
    ('lords-respite', "Lord's Respite", 'dead', 'crypt', (2700, 3200),
     'A tomb of the Lords of Waterdeep.', "the bronze door of Lord's Respite"),
    ('cassalanter-crypt', 'The Cassalanter Crypt', 'dead', 'crypt', (2600, 3600),
     'The mausoleum of the Cassalanter family, its crypts in a space of their own beyond the door.',
     'the door of the Cassalanter mausoleum, the family crest over it'),
    ('brandath-crypt', 'The Brandath Crypt', 'dead', 'crypt', (2850, 3800),
     'The mausoleum of the Brandath family, its crypts in a space of their own beyond the door.',
     'the door of the Brandath mausoleum'),

    # The Field Ward
    ('endshift-tavern', 'The Endshift Tavern', 'field', 'tavern', (2300, 700),
     'A rough tavern where off-duty guards drink cheap ale.', 'the door of the Endshift Tavern'),
    ('butchers-slaughterhouse', 'The Slaughterhouse', 'field', 'guild', (2700, 900),
     'A slaughterhouse of the Guild of Butchers, with its smokehouse and tannery.',
     'the wide door of the slaughterhouse, reeking of blood'),

    # Last, so that adding it moved no other door: the inn of the adventure, an older level of its own (see LEVELS)
    ('drunken-calf', 'The Drunken Calf', 'southern', 'inn', (2870, 5800),
     'An inn of the Southern Ward, with an old crypt under its cellar. Where a new game starts, at its door.',
     'the front door of the Drunken Calf, a calf with a tankard painted on its sign'),
]

# The places whose door leads to a level that is not in places/<id>, by the id of that level
LEVELS = {'drunken-calf': 'crypt'}


# What the tracer calls the walls of buildings, as against water and trees: only those get doors
_spec = importlib.util.spec_from_file_location('tracer', Path(__file__).with_name('trace.py'))
_tracer = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_tracer)
HOUSE_FRONTS = {d for descriptions in _tracer.BUILDINGS.values() for d in descriptions}


def tile_of(x, y):
    col, row = int(x * SCALE // TILE_W), int(y * SCALE // TILE_H)
    return col, row, f"waterdeep-{'abcd'[col]}{row + 1}"


def load_tile(tile_id):
    data = json.loads((TILES / f'{tile_id}.json').read_text())
    buildings = set(i for i, d in enumerate(data['descriptions']) if d in HOUSE_FRONTS)
    segments = []
    for wall in data['walls']:
        kind, coords = wall[0], wall[1:]
        pts = list(zip(coords[::2], coords[1::2]))
        for a, b in zip(pts, pts[1:]):
            segments.append((a, b, kind in buildings))
    shapes = json.loads((SHAPES / f'{tile_id}.json').read_text())['shapes']
    solid = unary_union([Polygon(s['outer'], s['holes']).buffer(0) for s in shapes])
    lines = shapely.multilinestrings([[a, b] for a, b, _ in segments])
    # Where the party can stand: clear of every wall, outside every shape, connected to a way on or start
    step = 20
    xs, ys = np.meshgrid(np.arange(step / 2, TILE_W, step), np.arange(step / 2, TILE_H, step))
    pts = shapely.points(xs.ravel(), ys.ravel())
    ok = (shapely.distance(pts, lines) >= CLEAR) & ~shapely.contains(solid, pts) if not solid.is_empty else \
        shapely.distance(pts, lines) >= CLEAR
    ok = ok.reshape(xs.shape)
    seeds = [s for spots in data['arrivals'].values() for s in spots] + data['partyStart']
    reach = np.zeros_like(ok)
    stack = [(int(s['y'] // step), int(s['x'] // step)) for s in seeds]
    stack = [(r, c) for r, c in stack if 0 <= r < ok.shape[0] and 0 <= c < ok.shape[1] and ok[r, c]]
    for r, c in stack:
        reach[r, c] = True
    while stack:
        r, c = stack.pop()
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < ok.shape[0] and 0 <= nc < ok.shape[1] and ok[nr, nc] and not reach[nr, nc]:
                reach[nr, nc] = True
                stack.append((nr, nc))
    return data, segments, lines, solid, reach, step


def standable(p, lines, solid, reach, step):
    x, y = p
    if not (EDGE <= x <= TILE_W - EDGE and EDGE <= y <= TILE_H - EDGE):
        return False
    r, c = int(y // step), int(x // step)
    near = reach[max(r - 1, 0):r + 2, max(c - 1, 0):c + 2].any()
    pt = Point(x, y)
    return near and pt.distance(lines) >= CLEAR and not solid.contains(pt)


def main():
    cache = {}
    taken = {}
    places = []
    problems = 0
    for pid, name, ward, kind, (px, py), about, door_text in PLACES:
        col, row, tile_id = tile_of(px, py)
        if tile_id not in cache:
            cache[tile_id] = load_tile(tile_id)
        data, segments, lines, solid, reach, step = cache[tile_id]
        target = np.array([px * SCALE - col * TILE_W, py * SCALE - row * TILE_H])
        best = None
        for a, b, building in segments:
            if not building:
                continue
            a, b = np.array(a, float), np.array(b, float)
            length = np.linalg.norm(b - a)
            if length < DOOR + 40:
                continue
            t = (b - a) / length
            mid = (a + b) / 2
            score = np.linalg.norm(mid - target)
            if best is not None and score >= best[0]:
                continue
            if any(np.linalg.norm(mid - q) < APART for q in taken.get(tile_id, [])):
                continue
            for n in (np.array([-t[1], t[0]]), np.array([t[1], -t[0]])):
                front = mid + n * OUT_FRONT
                spots = [front, front - t * 42, front + t * 42, mid + n * (OUT_FRONT + 42)]
                if all(standable(s, lines, solid, reach, step) for s in spots):
                    # The door's other side is the building: no room there
                    if standable(mid - n * OUT_FRONT, lines, solid, reach, step):
                        continue
                    best = (score, mid, t, n, spots)
                    break
        if best is None:
            print(f'{pid}: no door found on {tile_id}', file=sys.stderr)
            problems += 1
            continue
        score, mid, t, n, spots = best
        taken.setdefault(tile_id, []).append(mid)
        a, b = mid - t * DOOR / 2, mid + t * DOOR / 2
        # The name is written on the building, behind the door, along the front
        angle = float(np.degrees(np.arctan2(t[1], t[0])))
        if angle > 90:
            angle -= 180
        elif angle < -90:
            angle += 180
        label = mid - n * 70
        places.append({
            'id': pid, 'name': name, 'ward': ward, 'kind': kind, 'about': about, 'tile': tile_id,
            **({'level': LEVELS[pid]} if pid in LEVELS else {}),
            'door': {
                'id': f'{pid}-door', 'from': {'x': round(a[0]), 'y': round(a[1])},
                'to': {'x': round(b[0]), 'y': round(b[1])}, 'description': door_text,
            },
            'arrivals': [{'x': round(s[0]), 'y': round(s[1])} for s in spots],
            'label': {'x': round(label[0]), 'y': round(label[1]), 'angle': round(angle, 1)},
            # In map pixels of the whole city, for the minimap
            'city': {'x': round(mid[0] + col * TILE_W), 'y': round(mid[1] + row * TILE_H)},
            'off': round(score),
        })
        print(f'{pid}: {tile_id}, {round(score)} px from where it should be', file=sys.stderr)
    OUT.write_text(json.dumps({'places': places}, indent='\t', ensure_ascii=False) + '\n')
    print(f'{len(places)} places, {problems} without a door', file=sys.stderr)


if __name__ == '__main__':
    main()
