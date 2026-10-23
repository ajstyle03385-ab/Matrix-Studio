import {createSession,verifySession} from './admin-crypto';
export const READER_COOKIE='matrix_reader';
export const READER_LIFETIME=365*24*60*60;
export function readerSecret(){const secret=process.env.BLOG_SESSION_SECRET;return secret&&secret.length>=32?secret+':reader':null;}
export async function readerId(token:string|undefined){const secret=readerSecret();return token&&secret&&await verifySession(token,secret,Date.now(),READER_LIFETIME)?token.split('.')[1]:null;}
export async function newReaderSession(){const secret=readerSecret();return secret?createSession(secret,Date.now(),READER_LIFETIME):null;}
