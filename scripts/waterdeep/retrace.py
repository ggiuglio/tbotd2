"""Traces the map of Waterdeep again after a fix in openings.json, and keeps the result only for the tiles named.

    python3 scripts/waterdeep/retrace.py waterdeep-d14 [waterdeep-d13 ...]

Needs what trace.py needs, and node. Runs trace.py on waterdeep.jpg, then puts every other tile back as git has it,
and draws the backgrounds of the tiles named again (draw.mjs). Tracing the whole city again would otherwise change
every tile a little: the outlines of the city are traced as a whole, so a fix in one place can cut the walls of
another into different pieces, the same walls all the same. Name every tile a fix touches, those on both sides of
an edge it crosses too. The overview of the minimap is kept as traced.
"""

import re
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
TILES = ROOT / 'src/lib/mockSources/level/waterdeep/tiles'


def main(ids):
    if not ids or not all(re.fullmatch(r'waterdeep-[a-d]\d+', i) for i in ids):
        sys.exit(__doc__)
    missing = [i for i in ids if not (TILES / f'{i}.json').exists()]
    if missing:
        sys.exit(f'No such tiles: {", ".join(missing)}')
    subprocess.run([sys.executable, str(HERE / 'trace.py'), str(HERE / 'waterdeep.jpg')], check=True, stdout=subprocess.DEVNULL)
    others = [str(p.relative_to(ROOT)) for p in sorted(TILES.glob('*.json')) if p.stem not in ids]
    subprocess.run(['git', 'checkout', '--', *others], cwd=ROOT, check=True)
    subprocess.run(['node', str(HERE / 'draw.mjs'), *ids], cwd=ROOT, check=True)
    print('Traced and drawn again:', ', '.join(ids))


if __name__ == '__main__':
    main(sys.argv[1:])
