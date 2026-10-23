import { es } from './es';
import { en, type Messages } from './en';
// Register a language only after its interface AND page/report content are ready.
// No empty locale URLs or hreflang aliases are generated for unreviewed translations.
export const locales = { en: { name:'English', direction:'ltr', ogLocale:'en_US', messages:en }, es:{name:'Espa?ol',direction:'ltr',ogLocale:'es_ES',messages:es} } as const;
export type Locale=keyof typeof locales;
export const defaultLocale:Locale='en';
export function isLocale(value:string):value is Locale {return Object.hasOwn(locales,value);}
export function getMessages(locale:Locale):Messages{return locales[locale].messages;}
export function localizedPath(path:string,locale:Locale){return locale===defaultLocale?path:`/${locale}${path==='/'?'':path}`;}
export function languageAlternates(path:string,available:readonly Locale[]=[defaultLocale]){return Object.fromEntries(available.map(locale=>[locale,localizedPath(path,locale)]));}
