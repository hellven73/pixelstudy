import {readFile,readdir,stat} from 'node:fs/promises';
import {join} from 'node:path';
const root='pages-dist';let count=0;
for(const file of await readdir(root)){if(!file.endsWith('.html'))continue;const html=await readFile(join(root,file),'utf8');if(/https?:\/\/[^\s"<>]+\.chatgpt\.site/.test(html))throw Error('Retired hosting link in '+file);for(const match of html.matchAll(/<(?:script|link)\b[^>]*(?:src|href)="([^\"]+)"/g)){const href=match[1];if(!href.startsWith('./'))continue;await stat(join(root,href.slice(2).split(/[?#]/)[0]));count++}}
const app=await readFile(root+'/app.js','utf8');if(!app.includes('window.pixelStudyStorageKey'))throw Error('User-scoped progress key is missing');if(!(await readFile(root+'/app.html','utf8')).includes('api-transport.js'))throw Error('Secure API transport is missing');console.log('Validated '+count+' frontend asset references, account storage scope and secure transport.');
