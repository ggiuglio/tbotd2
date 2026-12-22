// Writes the mocks (src/lib/mocks) from their sources (src/lib/mockSources), through Vite for their $lib imports
// and import.meta.glob: node scripts/build-mocks.mjs
import { createServer } from 'vite';
const server = await createServer({
	// A cache of its own: sharing the dev server's would leave it serving outdated dependencies
	cacheDir: 'node_modules/.vite-scripts',
	root: process.cwd(), logLevel: 'error', server: { middlewareMode: true }, appType: 'custom' });
try {
	await server.ssrLoadModule('/scripts/build-mocks.ts');
} catch (error) {
	console.error(error);
	process.exitCode = 1;
}
await server.close();
