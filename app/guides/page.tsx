import Breadcrumbs from '../breadcrumbs';
import BlogShell from '../blog/blog-shell';
import { pageMetadata } from '@/lib/seo';
import { guides } from '@/lib/guides';
export const metadata=pageMetadata('Destiny Matrix Guides | Your Matrix Destiny','Free guides to the Destiny Matrix chart: the 22 Arcana, karmic tail, love line, money line and a step-by-step method for reading your own chart.','/guides');
export default function GuidesIndex(){return <BlogShell><main className="info-page wrap"><Breadcrumbs title="Guides" path="/guides"/><p className="eyebrow">DESTINY MATRIX GUIDES</p><h1>Learn to read your matrix</h1><p className="info-intro">Clear, original explanations of the chart, its numbers and its most searched lines.</p><div className="info-content">{guides.map(g=><section key={g.slug}><h2><a href={`/guides/${g.slug}`}>{g.title}</a></h2><p>{g.description}</p></section>)}</div><a className="button secondary" href="/#calculator">Calculate your matrix</a></main></BlogShell>;}
