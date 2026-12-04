import { build } from 'esbuild';
await build({
  entryPoints: ['src/experience.jsx'],
  outfile: 'dist/experience.js',
  bundle: true,
  minify: true,
  jsx: 'automatic',
  legalComments: 'eof',
  alias: { 'motion/react': 'framer-motion' },
  define: { 'process.env.NODE_ENV': '"production"' }
});

await build({entryPoints:['src/workspace.jsx'],outfile:'dist/workspace.js',bundle:true,minify:true,jsx:'automatic',legalComments:'eof',define:{'process.env.NODE_ENV':'"production"'}});

await import('./build-home.mjs');
