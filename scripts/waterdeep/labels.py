"""Reads the names written on the map of Waterdeep: streets, squares, inns.

    python3 scripts/waterdeep/labels.py path/to/waterdeep.jpg

Needs numpy and opencv-python-headless, and macOS for its text recognition (ocr.swift, built with swiftc).
Writes scripts/waterdeep/labels.json: each name with where it is written, in picture pixels: its middle, its angle
(degrees, clockwise from the right) and the height of its letters. trace.py wipes the lettering off before tracing,
and draw.mjs writes the names back in the same places, along the middle of their streets.
"""

import json
import math
import subprocess
import sys
import tempfile
from pathlib import Path

import cv2
import numpy as np

HERE = Path(__file__).resolve().parent
OUT = HERE / 'labels.json'
# The picture is read in squares of this many pixels, overlapping, each enlarged twice for the small lettering
PIECE, OVERLAP, ENLARGE = 900, 160, 2


def read(picture_path):
    picture = cv2.imread(picture_path)
    height, width = picture.shape[:2]
    work = Path(tempfile.mkdtemp())
    binary = work / 'ocr'
    subprocess.run(['swiftc', '-O', str(HERE / 'ocr.swift'), '-o', str(binary)], check=True)
    pieces = {}
    step = PIECE - OVERLAP
    for y in range(0, height - OVERLAP, step):
        for x in range(0, width - OVERLAP, step):
            crop = picture[y : y + PIECE, x : x + PIECE]
            path = work / f'{x}_{y}.png'
            cv2.imwrite(str(path), cv2.resize(crop, None, fx=ENLARGE, fy=ENLARGE, interpolation=cv2.INTER_CUBIC))
            pieces[str(path)] = (x, y, crop.shape[1], crop.shape[0])
    result = subprocess.run([str(binary), *pieces], check=True, capture_output=True, text=True)

    found = []
    for line in result.stdout.splitlines():
        page = json.loads(line)
        x0, y0, w, h = pieces[page['path']]
        for item in page['found']:
            corners = [(x0 + cx / ENLARGE, y0 + cy / ENLARGE) for cx, cy in item['corners']]
            xs = [c[0] - x0 for c in corners]
            ys = [c[1] - y0 for c in corners]
            # Cut off by the edge of its square: another square has it whole
            cut = min(xs) < 4 or min(ys) < 4 or max(xs) > w - 4 or max(ys) > h - 4
            found.append({'text': item['text'].strip(), 'confidence': item['confidence'], 'corners': corners, 'cut': cut})
    return found


def shape(corners):
    """The middle, angle, length and height of a piece of text from its corners"""
    (tlx, tly), (trx, try_), (brx, bry), (blx, bly) = corners
    cx = (tlx + trx + brx + blx) / 4
    cy = (tly + try_ + bry + bly) / 4
    angle = math.degrees(math.atan2(((try_ - tly) + (bry - bly)) / 2, ((trx - tlx) + (brx - blx)) / 2))
    length = (math.hypot(trx - tlx, try_ - tly) + math.hypot(brx - blx, bry - bly)) / 2
    height = (math.hypot(blx - tlx, bly - tly) + math.hypot(brx - trx, bry - try_)) / 2
    return cx, cy, angle, length, height


# Names the text recognition gets wrong, as it reads them and as they are written
FIXES = {
    'Blackhorh Alley': 'Blackhorn Alley',
    'Paifrey Lane': 'Palfrey Lane',
    'Gelthoon Streef': 'Gelthoon Street',
    "Staghunter's Was": "Staghunter's Way",
    "Sighing Maider's Wallk": "Sighing Maiden's Walk",
    'Leanwall Alley': 'Leanwall Alley',
    'Leanwall ley': 'Leanwall Alley',
    'Tanner lles': 'Tanner Mles',
    'The Breez eway': 'The Breezeway',
    'The Beaconm narch': 'The Beaconmarch',
    'Coachlan ane': 'Coachlamp Lane',
    'Juibuck Aley': 'Juibuck Alley',
    'Street or Casks': 'Street of Casks',
    'Candle Lane': 'Candle Lane',
    'Whaelgond Way': 'Whaelgond Way',
    'tone treet': 'Stone Street',
    'Lamp Street': 'Lamp Street',
    # Cut short where the picture is read in pieces
    'Redcl': 'Redcloak Lane',
    'Wastre': 'Wastrel Alley',
    'Watchrun': 'Watchrun Alley',
    'Coachlan': 'Coachlamp Lane',
    'Cat Al': 'Cat Alley',
    'Scroll Stri': 'Scroll Street',
    'The Beaconm': 'The Beaconmarch',
    "Smuggier's Run": "Smuggler's Run",
    'Trader': "Trader's Way",
    # Not names at all
    'Sahty': '',
    'Tarni': '',
    'Slipst': '',
}


def clean(text):
    """Only letters, apostrophes, hyphens and single spaces, with the slips of the recognition put right"""
    kept = ''.join(c if c.isalpha() or c in "' -" else ' ' for c in text.replace('’', "'"))
    kept = ' '.join(kept.split()).replace("'S ", "'s ").replace("'S", "'s")
    kept = ''.join(c for c in kept if c.isascii() or c.isalpha() and c.lower() in 'äöüé')
    return FIXES.get(kept, kept)


def worth_showing(label):
    """A name to write on the map: a word or more of a name, not a fragment, nor the big name of a ward"""
    text = label['text']
    return bool(text and len(text) >= 4 and text[0].isupper() and not text.isupper() and label['height'] <= 55)


def measure(f, ink):
    """Where the lettering really runs: the main axis of the ink inside the box Vision gives, which for slanting
    text is sometimes upright. Sets the middle, angle, length and height of the text from it"""
    xs = [c[0] for c in f['corners']]
    ys = [c[1] for c in f['corners']]
    x0, y0 = max(0, int(min(xs))), max(0, int(min(ys)))
    x1, y1 = min(ink.shape[1], int(max(xs)) + 1), min(ink.shape[0], int(max(ys)) + 1)
    py, px = np.nonzero(ink[y0:y1, x0:x1])
    if len(px) < 20:
        return
    points = np.stack([px + x0, py + y0], axis=1).astype(float)
    middle = points.mean(axis=0)
    _, _, axes = np.linalg.svd(points - middle, full_matrices=False)
    ux, uy = axes[0]
    along = (points - middle) @ axes[0]
    across = (points - middle) @ axes[1]
    a0, a1 = np.percentile(along, [1, 99])
    c0, c1 = np.percentile(across, [2, 98])
    length, height = a1 - a0, (c1 - c0) * 1.3
    # Trusted only when it looks like a line of these many letters: about half as wide as high each
    letters = max(1, len(f['text']))
    if not (0.25 <= length / (letters * height) <= 1.1 and height < 40):
        return
    f['angle'] = math.degrees(math.atan2(uy, ux))
    f['x'], f['y'] = middle + axes[0] * (a0 + a1) / 2 + axes[1] * (c0 + c1) / 2
    f['length'], f['height'] = length, height


def tidy(found, picture):
    lab = cv2.cvtColor(picture, cv2.COLOR_BGR2LAB).astype(np.int16)
    chroma = np.hypot(lab[..., 1] - 128, lab[..., 2] - 128)
    # The ink of the lettering: dark and grey, where the roofs are dark and red
    # The ink of the lettering: near black and grey, right against the pale halo printed around it, where the
    # roofs are dark and red, and away from anything pale
    halo = cv2.dilate((lab[..., 0] > 175).astype(np.uint8), np.ones((5, 5), np.uint8))
    ink = ((lab[..., 0] < 95) & (chroma < 14) & (halo == 1)).astype(np.uint8)
    # Only real words, read with some confidence, and not cut off by the edge of a square
    found = [f for f in found if not f['cut'] and f['confidence'] >= 0.5 and sum(c.isalpha() for c in f['text']) >= 3]
    for f in found:
        f['x'], f['y'], f['angle'], f['length'], f['height'] = shape(f['corners'])
        measure(f, ink)
        f['text'] = clean(f['text'])
    found = [f for f in found if sum(c.isalpha() for c in f['text']) >= 3]
    # The same text read in two overlapping squares, or a piece of it: kept once, the longest and surest reading
    found.sort(key=lambda f: (-len(f['text']), -f['confidence']))
    kept = []

    def covered(f, k):
        ux, uy = math.cos(math.radians(k['angle'])), math.sin(math.radians(k['angle']))
        along = (f['x'] - k['x']) * ux + (f['y'] - k['y']) * uy
        across = -(f['x'] - k['x']) * uy + (f['y'] - k['y']) * ux
        return abs(along) <= k['length'] / 2 + 2 and abs(across) <= k['height'] * 0.6

    for f in found:
        if any(covered(f, k) for k in kept):
            continue
        kept.append(f)
    # A name read in two pieces on the same line, e.g. "Leera" and "'s Alley": joined
    joined = True
    while joined:
        joined = False
        for a in kept:
            for b in kept:
                if a is b or abs(((a['angle'] - b['angle'] + 90) % 180) - 90) > 12 or abs(a['height'] - b['height']) > 0.4 * a['height']:
                    continue
                ux, uy = math.cos(math.radians(a['angle'])), math.sin(math.radians(a['angle']))
                along = (b['x'] - a['x']) * ux + (b['y'] - a['y']) * uy
                across = -(b['x'] - a['x']) * uy + (b['y'] - a['y']) * ux
                gap = along - a['length'] / 2 - b['length'] / 2
                if along > 0 and -4 < gap < a['height'] * 1.2 and abs(across) < a['height'] * 0.5:
                    text = a['text'] + ('' if b['text'].startswith("'") else ' ') + b['text']
                    start_x, start_y = a['x'] - ux * a['length'] / 2, a['y'] - uy * a['length'] / 2
                    end_x, end_y = b['x'] + ux * b['length'] / 2, b['y'] + uy * b['length'] / 2
                    a.update(text=text, x=(start_x + end_x) / 2, y=(start_y + end_y) / 2, length=math.hypot(end_x - start_x, end_y - start_y))
                    kept.remove(b)
                    joined = True
                    break
            if joined:
                break
    # Upside down when read the other way round: turned so it reads from left to right
    for f in kept:
        if f['angle'] > 90:
            f['angle'] -= 180
        elif f['angle'] < -90:
            f['angle'] += 180
    return [
        {
            'text': f['text'],
            'x': round(float(f['x']), 1),
            'y': round(float(f['y']), 1),
            'angle': round(float(f['angle']), 1),
            'length': round(float(f['length']), 1),
            'height': round(float(f['height']), 1),
            'show': worth_showing(f),
        }
        for f in sorted(kept, key=lambda f: (f['y'], f['x']))
    ]


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    labels = tidy(read(sys.argv[1]), cv2.imread(sys.argv[1]))
    OUT.write_text(json.dumps(labels, indent=1, ensure_ascii=False))
    print(f'{OUT}: {len(labels)} pieces of lettering, {sum(l["show"] for l in labels)} names to show')
