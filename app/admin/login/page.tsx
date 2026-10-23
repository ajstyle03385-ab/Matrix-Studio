import { redirect } from 'next/navigation';
import { isBlogAdmin } from '@/lib/blog-auth';
import LoginForm from './login-form';
import BlogShell from '@/app/blog/blog-shell';
export const dynamic='force-dynamic';
export default async function Login(){if(await isBlogAdmin())redirect('/admin/blog');return <BlogShell><main className="wrap page-section"><h1>Admin login</h1><p>Sign in to manage articles and saved authors.</p><LoginForm/></main></BlogShell>;}
