export const SESSION_REQUIRED_MESSAGE='Your site session could not be confirmed. Open the site in a new tab, sign in if asked, then try again.';
/** API calls must never parse an authentication/error HTML document as JSON. */
export async function requestJson<T>(url:string,init?:RequestInit):Promise<T>{
 const headers=new Headers(init?.headers);headers.set('Accept','application/json');
 const response=await fetch(url,{...init,headers,credentials:'same-origin'});
 const type=response.headers.get('content-type')||'';
 if(!/\bapplication\/(?:[\w.-]+\+)?json\b/i.test(type)){
  if(response.status>=500)throw new Error('The server is temporarily unavailable. Please try again in a moment.');
  if(response.redirected||response.status===401||response.status===403||/text\/html/i.test(type))throw new Error(SESSION_REQUIRED_MESSAGE);
  throw new Error(`The server returned an unexpected response (${response.status}). Please refresh the site and try again.`);
 }
 let data:T&{error?:unknown};
 try{data=await response.json();}catch{throw new Error('The server returned incomplete data. Please try again.');}
 if(!response.ok){if(response.status===401)throw new Error(SESSION_REQUIRED_MESSAGE);throw new Error(typeof data?.error==='string'?data.error:`The request could not be completed (${response.status}).`);}
 return data;
}
