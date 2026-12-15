import { build } from 'esbuild';
await build({
  entryPoints: ['src/main.ts'],
  bundle: true,
  external: ['obsidian'],
  platform: 'node',
  format: 'cjs',
  target: 'es2021',
  outfile: 'main.js',
  logLevel: 'info'
});
