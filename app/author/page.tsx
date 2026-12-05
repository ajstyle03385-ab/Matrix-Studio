import BlogShell from '../blog/blog-shell';
import {pageMetadata} from '@/lib/seo';
import {getDb} from '@/db';
import {authorProfiles} from '@/db/schema';
import {eq} from 'drizzle-orm';
export const dynamic='force-dynamic';
export const metadata={...pageMetadata('Authors | Your Matrix Destiny','Meet the people behind Your Matrix Destiny and explore their published articles.','/author'),robots:{index:false,follow:true}};
export default async function Authors(){const profiles=await getDb().select({name:authorProfiles.name,slug:authorProfiles.slug,bio:authorProfiles.bio}).from(authorProfiles).where(eq(authorProfiles.published,true));return <BlogShell><main className="info-page wrap"><p className="eyebrow">THE PEOPLE BEHIND THE WORDS</p><h1>Our authors</h1><div className="info-content">{profiles.length?profiles.map(profile=><section key={profile.slug}><h2><a href={`/author/${profile.slug}`}>{profile.name}</a></h2><p>{profile.bio}</p></section>):<section><h2>Profiles are being prepared</h2><p>Verified names, biographies and genuine photographs will appear after the authors publish their profiles. No qualifications or professional experience are implied by this placeholder.</p></section>}</div><a className="button secondary" href="/contact-us">Contact the website</a></main></BlogShell>;}
