# The wards (neighbourhoods) of Waterdeep and its landmarks, for describing places and setting scenes, written to
# src/lib/mocks/levels/waterdeep/wards.json. The borders and places are read by hand off the map of the city
# (scripts/waterdeep/waterdeep.jpg), in its pixels; the tiles each ward covers and the ward of each landmark are
# worked out here. Change the data below and run it again:
#
#     python3 scripts/waterdeep/wards.py                                  # needs shapely
#     python3 scripts/waterdeep/wards.py OUT.json PICTURE.jpg CHECK.jpg   # also draws the wards over the map, to check
import json, sys
from pathlib import Path
from shapely.geometry import Polygon, Point, box

COLS, ROWS, W, H = 4, 16, 3560, 7256
TW, TH = W / COLS, H / ROWS

WARDS = [
 dict(id='field', name='the Field Ward', label=[2052, 704],
  summary="The newest and poorest ward, squeezed between the city's outer north wall and the old wall inside it. Crowded "
          "shacks, lean-tos and animal pens, mud lanes, refugees, day labourers and the people the rest of the city "
          "would rather not see. Little watch, much petty crime.",
  outline=[(1000,250),(1500,375),(2100,515),(2500,725),(2750,925),(2960,1125),(2900,1160),(2500,1000),(2075,890),
           (1800,840),(1580,720),(1300,550),(1050,330)]),
 dict(id='sea', name='the Sea Ward', label=[1072, 1946],
  summary="The richest ward, along the western wall above the sea: the villas of the old noble families, grand temples, "
          "gardens and quiet, clean streets, well patrolled by the watch. Holds the Field of Triumph, the city's arena, "
          "by the West Gate.",
  outline=[(750,240),(1000,250),(1050,330),(1300,550),(1580,720),(1580,2500),(1400,2440),(1250,2320),(900,2312),
           (500,2330),(330,2250),(400,1750),(520,1650),(600,1000),(650,600)]),
 dict(id='north', name='the North Ward', label=[2200, 2045],
  summary="A quiet, well-to-do residential ward: the houses of lesser nobles and of merchants who have made their fortune, "
          "with walled gardens, festhalls and taverns for the comfortable. Safe and respectable; gossip travels fast.",
  outline=[(1580,720),(1800,840),(2075,890),(2500,1000),(2900,1160),(2975,1200),(2975,2950),(2725,2950),(2400,2780),
           (2075,2700),(2075,2500),(1580,2500)]),
 dict(id='castle', name='the Castle Ward', label=[1840, 3400],
  summary="The heart of the city and of its government, at the foot of Mount Waterdeep: Castle Waterdeep, the palace, "
          "courts and offices, barracks of the guard and the watch, and the Market, the great open square where "
          "anything can be bought. Officials, clerks, soldiers and traders by day; tall narrow houses along long "
          "straight streets.",
  outline=[(1580,2500),(2075,2500),(2075,2700),(2075,4060),(2000,4250),(1900,4400),(1650,4400),(1400,4300),(1100,4150),
           (900,4000),(750,3500),(700,2900),(560,2500),(500,2330),(900,2312),(1250,2320),(1400,2440)]),
 dict(id='dead', name='the City of the Dead', label=[2651, 3497],
  summary="The city's walled graveyard, kept as a park: lawns, trees, tombs and mausoleums of the great families. "
          "Open to strollers by day; its gates are shut and guarded at night, and no one is to be buried, or to stay, "
          "inside after dark.",
  outline=[(2410,3400),(2475,3175),(2600,3040),(2725,2950),(2975,2990),(2975,3700),(2850,4025),(2650,3950),(2420,3850)]),
 dict(id='trades', name='the Trades Ward', label=[2540, 4343],
  summary="The ward of crafts and commerce: guildhalls, workshops, shops and warehouses, merchants' houses and inns, "
          "busy and noisy all day. Wagons come in from the River Gate along River Street.",
  outline=[(2075,2700),(2400,2780),(2725,2950),(2600,3040),(2475,3175),(2410,3400),(2420,3850),(2650,3950),(2850,4025),
           (2975,4400),(2440,4405),(2175,4405),(2100,4150),(2075,4060)]),
 dict(id='dock', name='the Dock Ward', label=[2150, 5130],
  summary="The harbour ward: piers, shipyards and warehouses, sailors' taverns, festhalls and flophouses in a maze of "
          "crooked lanes. Rough, crowded and smelling of fish and tar; smugglers, press gangs and thieves' guilds, and "
          "the watch only in pairs.",
  outline=[(2075,4060),(2100,4150),(2175,4405),(2440,4405),(2470,4600),(2525,4950),(2560,5300),(2650,5775),(2725,5860),
           (2850,6080),(2700,6000),(2400,5875),(2000,5750),(1750,5375),(1500,5000),(825,5000),(825,4675),(1000,4550),
           (1400,4300),(1650,4400),(1900,4400),(2000,4250)]),
 dict(id='southern', name='the Southern Ward', label=[2800, 5775],
  summary="The working ward by the South Gate, where the overland caravans come in: caravan yards, stables, wagon makers, "
          "warehouses and cheap inns for drovers and guards, and the homes of the people who load, haul and carry for "
          "the rest of the city. Poor but hardworking and close-knit.",
  outline=[(2440,4405),(2975,4400),(3050,4800),(3137,5250),(3100,5600),(3075,5950),(3000,6050),(2850,6080),(2725,5860),
           (2650,5775),(2560,5300),(2525,4950),(2470,4600)]),
]

# kind: statue (the Walking Statues, the stars on the map), place, gate, outside (outside the walls)
LANDMARKS = [
 ('The Sahuagin Humbled', 'statue', 583, 2450), ('The God Catcher', 'statue', 1575, 2400),
 ('The Swordmaiden', 'statue', 2620, 2175), ('The Great Drunkard', 'statue', 1850, 2955),
 ('The Lady Dreaming', 'statue', 950, 3088), ('The Hawk Man', 'statue', 1770, 3795),
 ('The Griffon', 'statue', 980, 4105), ('The Honorable Knight', 'statue', 2345, 4692),
 ('The Market', 'place', 1692, 2707), ('Castle Waterdeep', 'place', 1800, 4275),
 ("Heroes' Garden", 'place', 1430, 835), ('The Field of Triumph (the arena)', 'place', 612, 2250),
 ('The Trollyard', 'place', 887, 312), ('Northyard', 'place', 2133, 635), ('Fetlock Court', 'place', 1085, 3590),
 ('Hillock Court', 'place', 1935, 4213), ('Court of the White Bull', 'place', 2789, 4210),
 ("Virgin's Square", 'place', 2300, 4280), ('Caravan Court', 'place', 2915, 4728), ('Fishgut Court', 'place', 1667, 4936),
 ('Troll Gate', 'gate', 830, 290), ('North Gate', 'gate', 2160, 550), ('West Gate', 'gate', 425, 1745),
 ('River Gate', 'gate', 2946, 4393), ('South Gate', 'gate', 3020, 5990),
 # Open-air places of the guide to the wards, where they are guessed to be: not marked on the map of the city
 ('Dancing Court and the Moon Sphere', 'place', 2850, 5150), ('The Waymoot', 'place', 2850, 5650),
 ("The Warriors' Monument", 'monument', 2680, 3450), ("Ahghairon's Statue", 'monument', 2620, 3250),
 ('Mistshore', 'place', 1350, 5050), ('Queenspire Beach', 'place', 1000, 5060), ('The Great Harbor', 'outside', 1600, 5550),
 ('The Trollwall', 'wall', 1800, 450), ('The Breezeway', 'place', 2400, 800),
 ('Mud Flats', 'outside', 466, 970), ('Amendsfarm', 'outside', 2994, 645), ('Cliffwatch', 'outside', 3042, 2505),
 ('The slopes of Mount Waterdeep', 'outside', 700, 4300), ('Stormhaven Island', 'outside', 380, 5850),
 ('Deepwater Isle', 'outside', 1300, 6800),
]

def tile_of(x, y):
    return f"waterdeep-{'abcd'[int(x // TW)]}{int(y // TH) + 1}"

polys = {w['id']: Polygon(w['outline']) for w in WARDS}
for i, (a, pa) in enumerate(polys.items()):
    assert pa.is_valid, a
    for b, pb in list(polys.items())[i + 1:]:
        o = pa.intersection(pb).area
        if o > 2000: print('overlap', a, b, round(o), file=sys.stderr)

wards = []
for w in WARDS:
    p = polys[w['id']]
    shares = {}
    for r in range(ROWS):
        for c in range(COLS):
            a = p.intersection(box(c * TW, r * TH, (c + 1) * TW, (r + 1) * TH)).area / (TW * TH)
            if a >= 0.02: shares[f"waterdeep-{'abcd'[c]}{r + 1}"] = round(a, 2)
    wards.append({**w, 'outline': [list(map(int, q)) for q in w['outline']], 'tiles': shares})
    print(w['id'], len(shares), 'tiles', file=sys.stderr)

landmarks = []
for name, kind, x, y in LANDMARKS:
    ward = next((w['name'] for w in WARDS if polys[w['id']].contains(Point(x, y))), None)
    landmarks.append(dict(name=name, kind=kind, x=x, y=y, ward=ward, tile=tile_of(x, y)))
    print(f'{name}: {ward}', file=sys.stderr)

tiles = {}
for w in wards:
    for t, s in w['tiles'].items(): tiles.setdefault(t, []).append([w['id'], s])
tiles = {t: [i for i, _ in sorted(v, key=lambda e: -e[1])] for t, v in sorted(tiles.items())}

# The places the party can go into (see places.py), listed by ward
places = json.load(open(Path(__file__).resolve().parents[2] / 'src/lib/mocks/levels/waterdeep/places.json'))['places']
for w in wards:
    w['places'] = [p['id'] for p in places if p['ward'] == w['id']]

out = {
 'about': "The wards (neighbourhoods) of Waterdeep and its landmarks, read from the map of the city that the tiles were "
          "traced from. The ward borders are approximate, drawn by hand along the main streets; the summaries are "
          "for describing places and setting scenes. The places the party can go into are in places.json, listed "
          "here by ward; open-air places of the guide to the wards that the map does not mark are guessed.",
 'coordinates': "Pixels of the picture of the city (3560 x 7256), as in labels.json. On the tiles: tile column "
                "floor(x / 890) (a to d), row floor(y / 453.5) + 1; inside the tile x * 8 - column * 7120, "
                "y * 8 - (row - 1) * 3628.",
 'wards': wards,
 'landmarks': landmarks,
 'tileWards': tiles,
}
OUT = sys.argv[1] if len(sys.argv) > 1 else 'src/lib/mocks/levels/waterdeep/wards.json'
json.dump(out, open(OUT, 'w'), indent='\t', ensure_ascii=False)
open(OUT, 'a').write('\n')

if len(sys.argv) > 3:
    import cv2, numpy as np
    im = cv2.imread(sys.argv[2])
    colours = [(0,0,255),(255,0,0),(0,160,0),(0,200,255),(255,0,255),(255,255,0),(0,100,255),(128,0,128)]
    over = im.copy()
    for w, col in zip(WARDS, colours):
        cv2.fillPoly(over, [np.array(w['outline'], np.int32)], col)
    im = cv2.addWeighted(im, 0.55, over, 0.45, 0)
    for w in WARDS: cv2.polylines(im, [np.array(w['outline'], np.int32)], True, (0,0,0), 4)
    for name, kind, x, y in LANDMARKS: cv2.circle(im, (x, y), 22, (255,255,255), -1); cv2.circle(im, (x, y), 22, (0,0,0), 4)
    cv2.imwrite(sys.argv[3], cv2.resize(im, None, fx=0.2, fy=0.2, interpolation=cv2.INTER_AREA))
