// Waterdeep, cut into a grid of maps 4 wide and 16 high, from waterdeep-a1 in the north-west corner to
// waterdeep-d16 in the south-east; the tiles that are only sea are left out

// How the tiles lie in the city, for the minimap: a grid of tiles of the same size, see waterdeepTile()
export const WATERDEEP = {
	cols: 4,
	rows: 16,
	tileWidth: 7120,
	tileHeight: 3628,
	// The whole city, small, its size that of the grid divided by the scale of the tracing (8)
	overview: '/maps/waterdeep/overview.svg'
};

// Where the level with this id lies in the grid of Waterdeep, from 0 at the north-west corner;
// undefined when it is not a level of Waterdeep
export function waterdeepTile(id: string): { col: number; row: number } | undefined {
	const match = /^waterdeep-([a-d])(\d+)$/.exec(id);
	if (!match) return undefined;
	return { col: match[1].charCodeAt(0) - 'a'.charCodeAt(0), row: Number(match[2]) - 1 };
}
