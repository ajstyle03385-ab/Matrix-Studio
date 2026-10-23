const encoder = new TextEncoder();
export const SESSION_SECONDS = 8 * 60 * 60;
const hex = (bytes: ArrayBuffer) => Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('');
export async function verifyPassword(password: string, stored: string) {
 if(stored.startsWith('base64:')){try{stored=atob(stored.slice(7));}catch{return false;}}
 const [version, rounds, salt, expected] = stored.split('$');
 if(version !== 'pbkdf2' || Number(rounds) !== 100000 || !/^[a-f0-9]{32}$/.test(salt) || !/^[a-f0-9]{64}$/.test(expected)) return false;
 const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
 const actual = hex(await crypto.subtle.deriveBits({name:'PBKDF2',salt:encoder.encode(salt),iterations:Number(rounds),hash:'SHA-256'},key,256));
 let difference=0; for(let i=0;i<actual.length;i++) difference |= actual.charCodeAt(i)^expected.charCodeAt(i);
 return difference===0;
}
async function signingKey(secret:string){return crypto.subtle.importKey('raw',encoder.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);}
export async function createSession(secret:string,now=Date.now(),lifetime=SESSION_SECONDS) {
 const payload=`${Math.floor(now/1000)+lifetime}.${crypto.randomUUID()}`;
 const signature=hex(await crypto.subtle.sign('HMAC',await signingKey(secret),encoder.encode(payload)));
 return `${payload}.${signature}`;
}
export async function verifySession(token:string,secret:string,now=Date.now(),lifetime=SESSION_SECONDS) {
 const parts=token.split('.'); if(parts.length!==3 || !/^\d+$/.test(parts[0]) || !/^[a-f0-9-]{36}$/.test(parts[1]) || !/^[a-f0-9]{64}$/.test(parts[2]))return false;
 const expires=Number(parts[0]),seconds=Math.floor(now/1000); if(expires<=seconds || expires>seconds+lifetime)return false;
 const signature=Uint8Array.from(parts[2].match(/../g)!,part=>parseInt(part,16));
 return crypto.subtle.verify('HMAC',await signingKey(secret),signature,encoder.encode(parts.slice(0,2).join('.')));
}
