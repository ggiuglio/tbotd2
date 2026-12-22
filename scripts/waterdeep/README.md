# Fixing the streets of Waterdeep

The city is traced from `waterdeep.jpg` by `trace.py` and drawn by `draw.mjs`. Where the tracing gets a street wrong
(most often where a name written over a street hides where it joins another), the fix is an opening in
`openings.json`: a line of points, in picture pixels, down the middle of the street, from well inside one street to
well inside the other, with a note saying what it is and an optional width (16 by default, 9 to 12 for a lane).

1. Look: `python3 scripts/waterdeep/preview.py waterdeep-d14 out.png [x0 y0 x1 y1]` draws the tile (or part of it,
   in the tile's map pixels) with what cannot be walked on in red, the openings in green and a grid in picture
   pixels.
2. Fix: add or change an opening in `openings.json`, and preview again until the street is clear.
3. Apply: `python3 scripts/waterdeep/retrace.py waterdeep-d14 [more tiles]` traces again, keeps the result for the
   tiles named only, and redraws their backgrounds. Name every tile the fix touches, both sides of an edge it crosses.
4. Publish: `node scripts/build-mocks.mjs` writes the traced tiles (in `src/lib/mockSources`) to the maps the game
   reads (in `src/lib/mocks`). Until then the game still shows the old streets.

The Python scripts need numpy, opencv-python-headless and shapely, e.g. in a virtual environment:
`python3 -m venv .venv && .venv/bin/pip install numpy opencv-python-headless shapely`, then run them with
`.venv/bin/python`.
