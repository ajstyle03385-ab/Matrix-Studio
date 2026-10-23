import { createClient, type Client } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import * as schema from './schema';
let client:Client|undefined;
export function getDatabaseClient(){
 if(!client){
  const url=process.env.TURSO_DATABASE_URL;
  if(!url)throw new Error('Connect a Turso database and set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN.');
  if(process.env.VERCEL && (!url.startsWith('libsql://')&&!url.startsWith('https://')))throw new Error('Vercel requires a remote database URL.');
  client=createClient({url,authToken:process.env.TURSO_AUTH_TOKEN});
 }
 return client;
}
export function getDb(){return drizzle(getDatabaseClient(),{schema});}
