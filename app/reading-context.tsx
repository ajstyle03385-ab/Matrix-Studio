import { baseMatrix, type Report } from '@/lib/matrix';
import { ageAt } from '@/lib/age';

export default function ReadingContext({report,today}:{report:Report;today:string}){
 const dates=[report.input.dob,...(report.input.partnerDob?[report.input.partnerDob]:[])];
 const age=today?ageAt(report.input.dob,today):null;
 const stage=age===null||age>=18?null:age<6?{label:'0–5 · Play together',text:'Follow their lead in play, offer simple choices, and help put feelings into words.'}:age<10?{label:'6–9 · Explore together',text:'Offer varied activities, notice effort, and invite them to describe what they enjoyed.'}:age<14?{label:'10–13 · Listen together',text:'Make space for changing interests and friendships. Ask before offering solutions.'}:{label:'14–17 · Make room for independence',text:'Agree on boundaries together and respect privacy. Let their own goals guide the conversation.'};
 return <div className="reading-context">
  {report.input.mode==='child'&&stage&&<aside className="stage-note"><p className="eyebrow">A GENTLE START FOR THIS AGE</p><h3>{stage.label}</h3><p>{stage.text}</p><small>General conversation ideas, not chart-derived milestones. Adapt to this child’s actual needs.</small></aside>}
  <details className="calculation-trace"><summary>See where your numbers come from</summary><p>Our draft method uses digit sums until a value is between 1 and 22. Names do not change the numbers. These steps document this studio’s formula; they do not certify another calculator’s method.</p>
   {dates.map((dob,i)=>{const m=baseMatrix(dob);const [year,month,day]=dob.split('-');return <div key={`${i}-${dob}`}><h3>{i===0?report.input.name:report.input.partnerName}</h3><dl><div><dt>Day {day} → left</dt><dd>{m.outer[0]}</dd></div><div><dt>Month {month} → top</dt><dd>{m.outer[2]}</dd></div><div><dt>Digits of {year} → right</dt><dd>{m.outer[4]}</dd></div><div><dt>Left + top + right → bottom</dt><dd>{m.outer[6]}</dd></div><div><dt>Left + top + right + bottom → center</dt><dd>{m.center}</dd></div></dl></div>;})}
   <p>Diagonal positions reduce the sum of their neighboring outer points. Inner positions reduce the outer point plus the center.{report.input.mode==='compatibility'?' For the pair, corresponding values from the two individual charts are added and reduced. This is a symbolic combination, not a compatibility score.':''}</p>
   <small>Calculation: {report.method} · Content: {report.contentVersion||'Original saved edition'}. Saved readings retain the edition created when they were saved.</small>
  </details>
 </div>;
}
