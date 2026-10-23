import { SESSION_REQUIRED_MESSAGE } from '@/lib/api-client';
export default function ApiError({message}:{message:string}){
 return <span>{message}{message===SESSION_REQUIRED_MESSAGE&&<a className="session-recovery-link" href="/" target="_blank" rel="noopener noreferrer">Open site in new tab ↗</a>}</span>;
}
