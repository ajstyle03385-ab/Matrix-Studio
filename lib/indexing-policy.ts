type IndexingEnvironment={NODE_ENV?:string;VERCEL_ENV?:string;SEO_INDEXABLE?:string;SEO_NOINDEX?:string};
export function searchIndexingAllowed(env:IndexingEnvironment){
 if(env.NODE_ENV!=='production')return false;
 if(env.VERCEL_ENV && env.VERCEL_ENV!=='production')return false;
 if(env.SEO_NOINDEX==='true'||env.SEO_INDEXABLE==='false')return false;
 return env.VERCEL_ENV==='production'||env.SEO_INDEXABLE==='true';
}
