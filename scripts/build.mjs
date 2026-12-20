import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises';
await mkdir('dist/server',{recursive:true});
for(const name of ['api','atlas','catalog'])await copyFile('backend/'+name+'.mjs','dist/server/'+name+'.mjs');
await copyFile('backend/worker.mjs','dist/server/index.js');
await writeFile('dist/server/assets.mjs','export const html='+JSON.stringify(await readFile('frontend/index.html','utf8'))+';\nexport const app='+JSON.stringify(await readFile('frontend/app.js','utf8'))+';\n');
