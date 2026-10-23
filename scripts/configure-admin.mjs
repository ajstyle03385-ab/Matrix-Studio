import {randomBytes,pbkdf2Sync} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
import {createInterface} from 'node:readline/promises';
import {Writable} from 'node:stream';
// Mask password entry; never write credentials to console or Git.
let mask=false;
const output=new Writable({write(chunk,encoding,done){if(!mask)process.stdout.write(chunk,encoding);done();}});
const input=createInterface({input:process.stdin,output,terminal:true});
try{
 const username=(await input.question('Admin username: ')).trim();
 process.stdout.write('Admin password (hidden): ');mask=true;
 const password=await input.question('');mask=false;process.stdout.write('\n');
 if(!username||password.length<10)throw new Error('Use a username and a password of at least 10 characters.');
 const salt=randomBytes(16).toString('hex');
 const values={BLOG_ADMIN_USERNAME:username,BLOG_ADMIN_PASSWORD_HASH:'base64:'+Buffer.from(['pbkdf2',100000,salt,pbkdf2Sync(password,salt,100000,32,'sha256').toString('hex')].join('$')).toString('base64'),BLOG_SESSION_SECRET:randomBytes(32).toString('hex')};
 let existing='';try{existing=await readFile('.env.local','utf8');}catch(e){if(e.code!=='ENOENT')throw e;}
 const lines=existing.split(/\r?\n/).filter(line=>!Object.keys(values).some(key=>line.startsWith(key+'=')));
 await writeFile('.env.local',lines.join('\n').trimEnd()+'\n'+Object.entries(values).map(([k,v])=>k+'='+JSON.stringify(v)).join('\n')+'\n',{mode:0o600});
 console.log('Admin settings saved to ignored .env.local. Import this file into Vercel environment variables.');
}finally{input.close();}
