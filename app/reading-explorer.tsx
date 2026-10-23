'use client';
import { useRef, useState } from 'react';
import { ChevronDown, Download, Search, X } from 'lucide-react';
import type { Report } from '@/lib/matrix';

export default function ReadingExplorer({report,number,onNumberChange}:{report:Report;number:number|null;onNumberChange:(value:number|null)=>void}) {
  const [query,setQuery]=useState('');
  const container=useRef<HTMLDivElement>(null);
  const normalized=query.trim().toLowerCase();
  const matches=(s:Report['sections'][number])=>(number===null||s.number===number)&&`${s.label} ${s.title} ${s.text} ${s.question} ${s.practice}`.toLowerCase().includes(normalized);
  const count=report.sections.filter(matches).length;
  const numbers=[...new Set(report.sections.map(s=>s.number))].sort((a,b)=>a-b);
  function expand(open:boolean){container.current?.querySelectorAll<HTMLDetailsElement>('details').forEach(el=>{if(!el.hidden)el.open=open;});}
  function download(){
    const text=[`Matrix Studio — ${report.input.name}${report.input.partnerName?` & ${report.input.partnerName}`:''}`,`${report.input.mode} reading | ${report.input.dob}${report.input.partnerDob?` + ${report.input.partnerDob}`:''}`,`Method: ${report.method}. Symbolic reflection, not a prediction.`,...report.sections.map((s,i)=>`${i+1}. ${s.label}\n${s.number} — ${s.title}\n${s.text}\n\nReflect: ${s.question}\nTry: ${s.practice}`)].join('\n\n');
    const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
    const link=document.createElement('a');link.href=url;link.download='matrix-studio-reading.txt';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  return <div className="reading-sections" ref={container}>
    <div className="reading-tools">
      <p className="eyebrow">YOUR READING LIBRARY · {report.sections.length} TOPICS</p>
      <h3>Follow your curiosity.</h3>
      <p>Search a topic, or select a number on your chart to explore its reflections.</p>
      <label className="reading-search"><Search size={17} aria-hidden="true"/><span className="sr-only">Search your reading</span><input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Try relationships, work, feelings…"/></label>
      <div className="reading-filters" role="group" aria-label="Filter reading by chart number"><button type="button" aria-pressed={number===null} onClick={()=>onNumberChange(null)}>All topics</button>{numbers.map(n=><button type="button" key={n} aria-label={`Show reflections for number ${n}`} aria-pressed={number===n} onClick={()=>onNumberChange(number===n?null:n)}>{n}</button>)}</div>
      <div className="reading-tool-actions"><span role="status" aria-live="polite">{count} of {report.sections.length} topics</span><button type="button" onClick={()=>expand(true)}>Expand results</button><button type="button" onClick={()=>expand(false)}>Collapse</button><button type="button" onClick={download}><Download size={14}/>Save text</button></div>
      {count===0&&<div className="reading-empty"><p>No matching reflections. Try another word or show all topics.</p><button className="text-button" onClick={()=>{setQuery('');onNumberChange(null);}}><X size={14}/>Clear filters</button></div>}
    </div>
    {report.sections.map((s,i)=><details hidden={!matches(s)} className="reading-detail" key={s.id} open={i===0}><summary><span className="section-number">{String(i+1).padStart(2,'0')}</span><span>{s.label}</span><ChevronDown size={17}/></summary><div className="detail-body"><span className="energy-tag">{s.number} · {s.title}</span><p>{s.text}</p><div className="reflection-box"><span>A QUESTION TO SIT WITH</span><p>{s.question}</p></div><p className="practice"><strong>A small practice</strong>{s.practice}</p></div></details>)}
    <p className="reading-disclaimer">Original reflection prompts using {report.method}. Topic associations are editorial, not independently verified chart positions. Your lived experience comes first.</p>
  </div>;
}
