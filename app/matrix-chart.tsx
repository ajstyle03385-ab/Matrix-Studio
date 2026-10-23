'use client';
import {archetypes,type Matrix} from '@/lib/matrix';
export function Chart({matrix,decorative=false,onSelectPosition,selectedPositions=[],locale='en',titles}:{matrix:Matrix;decorative?:boolean;onSelectPosition?:(id:string)=>void;selectedPositions?:string[];locale?:'en'|'es';titles?:Record<number,string>}){
 const positions=[[65,260],[123,123],[260,65],[397,123],[455,260],[397,397],[260,455],[123,397]];
 const inner=positions.map(([x,y])=>[260+(x-260)*.52,260+(y-260)*.52]);
 const interactive=(id:string,n:number)=>onSelectPosition?{role:'button' as const,tabIndex:0,'aria-label':`${locale==='es'?id.replace('outer','exterior').replace('inner','interior').replace('center','centro').replace('-',' '):id.replace('-', ' ')}: ${n}. ${locale==='es'?'Explorar esta posici?n':'Explore this position'}`,'aria-pressed':selectedPositions.includes(id),onClick:()=>onSelectPosition(id),onKeyDown:(e:React.KeyboardEvent<SVGGElement>)=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onSelectPosition(id);}}}:{};
 const colors=['#c4b1d7','#91a9c6','#9283b0','#a6b796','#d1ab84','#c69a9e','#c6a886','#baa4be'];
 return <svg className="matrix-svg" viewBox="0 0 520 520" role={onSelectPosition?'group':'img'} aria-label={locale==='es'?`Matriz simb?lica. Centro ${matrix.center}. N?meros exteriores ${matrix.outer.join(', ')}.`:decorative?'Illustrative numerology chart':`Your symbolic matrix. Center ${matrix.center}. Outer numbers ${matrix.outer.join(', ')}.`} xmlns="http://www.w3.org/2000/svg">
 <circle className="matrix-orbit" cx="260" cy="260" r="222" fill="none" stroke="#d8d0c6" strokeDasharray="2 8"/>
 <circle className="matrix-inner-orbit" strokeDasharray={decorative?'3 13':undefined} cx="260" cy="260" r="188" fill="none" stroke="#e2dbd3"/>
 <path d="M65 260 260 65 455 260 260 455Z M123 123H397V397H123Z" fill="none" stroke="#9c909f" strokeWidth="1.2"/>
 <path d="M65 260H455M260 65V455M123 123 397 397M397 123 123 397" fill="none" stroke="#c1b4c4" strokeWidth="1"/>
 <path d="M260 361 361 260" stroke="#b8aaa0" strokeDasharray="4 5" fill="none"/>
 {positions.map(([x,y],i)=><g key={i} {...interactive(`outer-${i}`,matrix.outer[i])}><title>{String(matrix.outer[i])+' / '+(titles?.[matrix.outer[i]]||archetypes[matrix.outer[i]]?.title)}</title><circle className="matrix-node" style={decorative?{animationDelay:`${i*-.65}s`}:undefined} cx={x} cy={y} r={i%2?22:28} fill={i%2?'#f8f5ef':colors[i]} stroke={colors[i]} strokeWidth="1.5"/><text x={x} y={y+1} textAnchor="middle" dominantBaseline="middle" fill="#3d3543" fontFamily="Arial,sans-serif" fontSize={i%2?17:22}>{matrix.outer[i]}</text></g>)}
 {inner.map(([x,y],i)=><g key={i} {...interactive(`inner-${i}`,matrix.inner[i])}><title>{String(matrix.inner[i])+' / '+(titles?.[matrix.inner[i]]||archetypes[matrix.inner[i]]?.title)}</title><circle cx={x} cy={y} r="15" fill="#f8f5ef" stroke="#c6bbc7"/><text x={x} y={y+1} textAnchor="middle" dominantBaseline="middle" fill="#6d6076" fontFamily="Arial,sans-serif" fontSize="12">{matrix.inner[i]}</text></g>)}
 <g {...interactive('center',matrix.center)}><title>{String(matrix.center)+' / '+(titles?.[matrix.center]||archetypes[matrix.center]?.title)}</title><circle className="matrix-core-aura" cx="260" cy="260" r="43" fill="#ede2bd" stroke="#cbb477"/><circle cx="260" cy="260" r="34" fill="none" stroke="#d4c18f"/>
 <text x="260" y="263" textAnchor="middle" dominantBaseline="middle" fill="#594a29" fontSize="33" fontFamily="Georgia,serif">{matrix.center}</text></g>
 <text x="315" y="318" fill="#a77c87" fontSize="19">♡</text>
 {[['0',26,264],['10',93,91],['20',260,25],['30',428,91],['40',491,264],['50',428,435],['60',260,497],['70',92,435]].map(([n,x,y])=><text key={n} x={x} y={y} textAnchor="middle" fill="#a0959f" fontSize="10" fontFamily="Arial,sans-serif">{n}</text>)}
 </svg>
}
