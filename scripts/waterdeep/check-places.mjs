// Runs check-places.ts through Vite, for its $lib imports and import.meta.glob:
// node scripts/waterdeep/check-places.mjs [place ids...]
import { createServer } from 'vite';
process.env.PLACES = process.argv.slice(2).join(' ');
const server = await createServer({
	// A cache of its own: sharing the dev server's would leave it serving outdated dependencies
	cacheDir: 'node_modules/.vite-scripts',
	root: process.cwd(), logLevel: 'error', server: { middlewareMode: true }, appType: 'custom' });
try {
	await server.ssrLoadModule('/scripts/waterdeep/check-places.ts');
} catch (error) {
	console.error(error);
	process.exitCode = 1;
}
await server.close();
