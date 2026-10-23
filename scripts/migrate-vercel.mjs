import {createClient} from '@libsql/client';
import {readFile,readdir} from 'node:fs/promises';
const url=process.env.TURSO_DATABASE_URL;
if(!url){
 if(process.argv.includes('--if-configured')){console.log('Database not connected: public preview only; admin saves require Turso.');process.exit(0);}
 throw new Error('TURSO_DATABASE_URL is required.');
}
const client=createClient({url,authToken:process.env.TURSO_AUTH_TOKEN});
try {
 await client.execute('CREATE TABLE IF NOT EXISTS matrix_migrations (name TEXT PRIMARY KEY NOT NULL)');
 const applied=new Set((await client.execute('SELECT name FROM matrix_migrations')).rows.map(row=>row.name));
 const directory=new URL('../drizzle/',import.meta.url);
 for(const name of (await readdir(directory)).filter(name=>/^\d+_.*\.sql$/.test(name)).sort()){
  if(applied.has(name))continue;
  const source=await readFile(new URL(name,directory),'utf8');
  // Existing D1 exports can be imported before the first migration run.
  const statements=source.replace(/--> statement-breakpoint/g,'').split(';').map(sql=>sql.trim()).filter(Boolean).map(sql=>({sql:sql.replace(/CREATE TABLE (?!IF NOT EXISTS)/g,'CREATE TABLE IF NOT EXISTS ').replace(/CREATE (UNIQUE )?INDEX (?!IF NOT EXISTS)/g,'CREATE $1INDEX IF NOT EXISTS '),args:[]}));
  await client.batch([...statements,{sql:'INSERT INTO matrix_migrations(name) VALUES (?)',args:[name]}],'write');
  console.log('Applied '+name);
 }
}finally{client.close();}
