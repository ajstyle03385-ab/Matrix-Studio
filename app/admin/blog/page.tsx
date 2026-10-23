import { redirect } from 'next/navigation';
import { isBlogAdmin } from '@/lib/blog-auth';
import BlogAdmin from './editor';
import BlogShell from '@/app/blog/blog-shell';
export const dynamic='force-dynamic';
export const metadata={title:'Blog Admin — Matrix Studio',robots:{index:false,follow:false}};
export default async function Admin(){if(!await isBlogAdmin())redirect('/admin/login');return <BlogShell admin><BlogAdmin/></BlogShell>;}
