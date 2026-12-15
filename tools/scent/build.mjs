// Bundle the 3D bottle into one small file. Needs esbuild: node tools/scent/build.mjs <path to esbuild's main.js>
import { pathToFileURL } from 'node:url';
import { statSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
const { default: esbuild } = await import(process.argv[2] ? pathToFileURL(process.argv[2]).href : 'esbuild');
for (const [from, to] of [['scene', 'scent']]) {
  const outfile = `assets/js/${to}.js`;
  await esbuild.build({ entryPoints: [`tools/scent/${from}.js`], bundle: true, minify: true, format: 'esm', target: 'es2021', outfile, banner: { js: '/* Includes three.js r160, MIT licence, (c) 2010-2023 three.js authors */' } });
  console.log(outfile, statSync(outfile).size, 'bytes,', gzipSync(readFileSync(outfile)).length, 'gzipped');
}
