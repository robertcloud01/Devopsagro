import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { Module } from 'node:module';
import { renderToString } from 'react-dom/server';
import { createElement } from 'react';
const require=createRequire(import.meta.url);
const shared={bundle:true,jsx:'automatic',alias:{'motion/react':'framer-motion'},define:{'process.env.NODE_ENV':'"production"'}};
await build({...shared,entryPoints:['src/home-entry.jsx'],outfile:'dist/inicio.js',minify:true,legalComments:'eof'});
// Keep React shared between the server renderer and the pre-rendered page.
const ssr=await build({...shared,entryPoints:['src/home.jsx'],platform:'node',format:'cjs',external:['react','react-dom','react/jsx-runtime','framer-motion','gsap'],write:false});
const compiled=new Module('devopsagro-home',import.meta);
compiled.require=require;
compiled._compile(ssr.outputFiles[0].text,'home.cjs');
const page=renderToString(createElement(compiled.exports.default));
const html=await readFile('src/home-template.html','utf8');
await writeFile('dist/index.html',html.replace('<!--PAGE-->',()=>page));
