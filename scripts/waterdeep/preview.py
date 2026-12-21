"""Shows what the tracing makes of a part of the map of Waterdeep, to review it and fix it with openings.json.

    python3 scripts/waterdeep/preview.py waterdeep-d14 out.png              the whole tile
    python3 scripts/waterdeep/preview.py waterdeep-d14 out.png 800 300 1400 700   part of it, in the tile's map pixels
    python3 scripts/waterdeep/preview.py --picture 2700 5800 3000 6050 out.png    in picture pixels

Needs what trace.py needs. Draws the picture with what cannot be walked on in red, the openings of openings.json in
green with their number, and a grid in picture pixels (every 20, numbered every 100): the coordinates openings.json
takes. A street that should go on but is red where it should join another wants an opening: a line of points down
its middle, from well inside one street to well inside the other. Then run trace.py and draw.mjs for the tile.
"""

import json
import re
import sys
from pathlib import Path

import cv2
import numpy as np

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import trace  # noqa: E402

# How much larger than the picture to draw it: at most this wide, so a whole tile fits on a screen
MAX_WIDTH = 1800


def usage():
    sys.exit(__doc__)


def picture_area(args):
    """The area to show, in picture pixels, and the file to write"""
    if args[0] == '--picture':
        if len(args) != 6:
            usage()
        return [int(a) for a in args[1:5]], args[5]
    tile, out, *rect = args
    match = re.fullmatch(r'waterdeep-([a-d])(\d+)', tile)
    if not match or len(rect) not in (0, 4):
        usage()
    col, row = ord(match[1]) - ord('a'), int(match[2]) - 1
    tile_w, tile_h = 7120, 3628
    x0, y0, x1, y1 = (0, 0, tile_w, tile_h) if not rect else [int(r) for r in rect]
    ox, oy = col * tile_w, row * tile_h
    area = [(ox + x0) / trace.SCALE, (oy + y0) / trace.SCALE, (ox + x1) / trace.SCALE, (oy + y1) / trace.SCALE]
    return [round(a) for a in area], out


def main(args):
    if len(args) < 2:
        usage()
    (x0, y0, x1, y1), out = picture_area(args)
    picture = cv2.imread(str(HERE / 'waterdeep.jpg'))
    blocked, _ = trace.masks(picture)
    view = picture[y0:y1, x0:x1].copy()
    red = np.zeros_like(view)
    red[..., 2] = 255
    hidden = blocked[y0:y1, x0:x1] == 1
    view[hidden] = (view[hidden] * 0.45 + red[hidden] * 0.55).astype(np.uint8)

    f = max(1, min(4, MAX_WIDTH // max(1, x1 - x0)))
    view = cv2.resize(view, None, fx=f, fy=f, interpolation=cv2.INTER_NEAREST)
    at = lambda x, y: (round((x - x0) * f), round((y - y0) * f))

    for x in range(x0 - x0 % 20 + 20, x1, 20):
        major = x % 100 == 0
        cv2.line(view, at(x, y0), at(x, y1), (255, 0, 0) if major else (255, 215, 190), 1)
        if major:
            cv2.putText(view, str(x), (at(x, y0)[0] + 2, 12), cv2.FONT_HERSHEY_SIMPLEX, 0.4, (255, 0, 0), 1)
    for y in range(y0 - y0 % 20 + 20, y1, 20):
        major = y % 100 == 0
        cv2.line(view, at(x0, y), at(x1, y), (255, 0, 0) if major else (255, 215, 190), 1)
        if major:
            cv2.putText(view, str(y), (2, at(x0, y)[1] - 2), cv2.FONT_HERSHEY_SIMPLEX, 0.4, (255, 0, 0), 1)

    for number, opening in enumerate(json.loads((HERE / 'openings.json').read_text())):
        points = [at(x, y) for x, y in opening['points']]
        cv2.polylines(view, [np.array(points, np.int32)], False, (0, 170, 0), 2)
        for p in points:
            cv2.circle(view, p, 3, (0, 120, 0), -1)
        cv2.putText(view, str(number), (points[0][0] + 4, points[0][1] - 4), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 120, 0), 2)

    cv2.imwrite(out, view)
    print(f'{out}: picture pixels {x0},{y0} to {x1},{y1}, drawn {f}x')


if __name__ == '__main__':
    main(sys.argv[1:])
