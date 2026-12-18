import {build} from 'esbuild';
await build({entryPoints:['discord-entry.js'],bundle:true,format:'esm',outfile:'public/discord-sdk.js',minify:true});
