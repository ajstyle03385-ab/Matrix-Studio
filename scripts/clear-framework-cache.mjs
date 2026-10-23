import {realpath,rm,lstat} from 'node:fs/promises';
import path from 'node:path';
const root=await realpath(process.cwd());
const clear=process.argv.includes('--clear');
if(process.argv.slice(2).some(arg=>arg!=='--clear'))throw new Error('Usage: node scripts/clear-framework-cache.mjs [--clear]');
// Generated framework caches only. Never touch .wrangler (D1/R2), uploads or env.
for(const relative of ['node_modules/.vite','.next/cache']){
 const target=path.resolve(root,relative);
 try{const info=await lstat(target);const resolved=await realpath(target);const within=path.relative(root,resolved);if(info.isSymbolicLink()||within.startsWith('..')||path.isAbsolute(within))throw new Error('Refusing cache path outside workspace: '+relative);
 console.log((clear?'Clearing ':'Would clear ')+relative);if(clear)await rm(target,{recursive:true,force:true});
 }catch(error){if(error.code!=='ENOENT')throw error;console.log('Not present: '+relative);}
}
if(!clear)console.log('Dry run only. Stop local servers, then pass --clear to remove these generated caches.');
