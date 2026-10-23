export type Mode = 'personal' | 'compatibility' | 'child';
export type Input = { mode: Mode; name: string; dob: string; partnerName?: string; partnerDob?: string };
export type Archetype = { title: string; quality: string; practice: string; question: string };
export const archetypes: Record<number, Archetype> = {
1:{title:'The Initiator',quality:'Independence, focus and the willingness to begin.',practice:'Choose one small idea and give it a clear first step.',question:'Where could you act without waiting for permission?'},
2:{title:'The Listener',quality:'Sensitivity, observation and a thoughtful inner life.',practice:'Leave a little space between a feeling and your response.',question:'What becomes clearer when you slow down and listen?'},
3:{title:'The Creator',quality:'Expression, care and the ability to nurture ideas.',practice:'Make something tangible, even if it is unfinished.',question:'What would you enjoy bringing into the world?'},
4:{title:'The Builder',quality:'Structure, responsibility and steady foundations.',practice:'Create a routine that supports you without becoming rigid.',question:'Which part of your life would benefit from a simple structure?'},
5:{title:'The Mentor',quality:'Learning, shared values and passing on experience.',practice:'Share a useful lesson while remaining open to another view.',question:'Which inherited belief still feels true to you?'},
6:{title:'The Connector',quality:'Connection, considered choices and appreciation of beauty.',practice:'Express one need clearly and listen to someone else’s.',question:'Are your current choices aligned with your values?'},
7:{title:'The Explorer',quality:'Direction, movement and purposeful ambition.',practice:'Define a destination before adding more activity.',question:'What is worth moving toward at your own pace?'},
8:{title:'The Balancer',quality:'Fairness, accountability and deliberate decisions.',practice:'Consider both your needs and the consequences for others.',question:'Where could a clearer agreement restore balance?'},
9:{title:'The Reflector',quality:'Depth, quiet study and insight developed over time.',practice:'Balance restorative solitude with meaningful connection.',question:'What have your experiences taught you recently?'},
10:{title:'The Navigator',quality:'Adaptability and awareness of changing circumstances.',practice:'Separate what you can influence from what you cannot.',question:'How could you respond constructively to a change?'},
11:{title:'The Courageous',quality:'Patience, resilience and strength expressed with care.',practice:'Approach a difficult conversation gently and directly.',question:'Where would compassion be stronger than force?'},
12:{title:'The Observer',quality:'Perspective, patience and openness to a different angle.',practice:'Reframe a familiar problem before deciding what to do.',question:'What might you see if you paused the usual response?'},
13:{title:'The Transformer',quality:'Letting go, renewal and making space for what comes next.',practice:'Release one commitment that no longer serves its purpose.',question:'What are you ready to outgrow?'},
14:{title:'The Harmonizer',quality:'Moderation, integration and sustainable rhythms.',practice:'Make a small adjustment instead of an all-or-nothing change.',question:'What would a more sustainable pace look like?'},
15:{title:'The Motivator',quality:'Drive, desire and awareness of powerful attachments.',practice:'Notice what energizes you and what leaves you depleted.',question:'Are you choosing this, or acting out of habit?'},
16:{title:'The Rebuilder',quality:'Honest reassessment and the courage to rethink foundations.',practice:'Test an assumption before investing more effort in it.',question:'Which foundation needs attention rather than decoration?'},
17:{title:'The Visionary',quality:'Hope, imagination and encouragement for the future.',practice:'Connect a long-term hope to one practical action.',question:'What possibility still feels meaningful to you?'},
18:{title:'The Intuitive',quality:'Imagination, emotional awareness and sensitivity to uncertainty.',practice:'Distinguish what you know from what you are assuming.',question:'Which feeling deserves attention without becoming a conclusion?'},
19:{title:'The Radiant',quality:'Warmth, openness and enjoyment of shared successes.',practice:'Recognize a small success and include someone in the moment.',question:'What helps you feel most present and alive?'},
20:{title:'The Integrator',quality:'Reflection on the past and a renewed sense of direction.',practice:'Turn a past lesson into a helpful present-day choice.',question:'Which old story are you ready to reinterpret?'},
21:{title:'The Unifier',quality:'A broad perspective, completion and connection across differences.',practice:'Finish one open loop before beginning the next.',question:'How does your current work fit into a larger picture?'},
22:{title:'The Free Spirit',quality:'Curiosity, experimentation and openness to new beginnings.',practice:'Try a small, reversible experiment with clear boundaries.',question:'What could you explore without needing to be an expert?'}
};
export const METHOD = 'studio-draft-v1';
export function reduce22(n: number): number {
  if (!Number.isInteger(n) || n < 1) throw new Error('A positive integer is required.');
  while(n > 22) n = String(n).split('').reduce((s,d)=>s+Number(d),0);
  return n;
}
export function validateDate(value:string, today=new Date()): string {
  if(!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error('Enter a valid date of birth.');
  const [y,m,d]=value.split('-').map(Number), date=new Date(Date.UTC(y,m-1,d));
  if(y<1900 || date.getUTCFullYear()!==y || date.getUTCMonth()!==m-1 || date.getUTCDate()!==d) throw new Error('Use a real date from 1900 onwards.');
  const end=new Date(Date.UTC(today.getUTCFullYear(),today.getUTCMonth(),today.getUTCDate()));
  if(date>end) throw new Error('Date of birth cannot be in the future.');
  return value;
}
export function validateInput(raw:unknown):Input {
  if(!raw || typeof raw!=='object') throw new Error('Enter your details to begin.');
  const r=raw as Record<string,unknown>;
  if(!['personal','compatibility','child'].includes(String(r.mode))) throw new Error('Choose a calculation type.');
  const name=typeof r.name==='string'?r.name.trim():'';
  if(!name || name.length>60) throw new Error('Enter a name of up to 60 characters.');
  const dob=validateDate(String(r.dob||''));
  const mode=r.mode as Mode;
  if(mode==='child') {
    const birth=new Date(dob+'T00:00:00Z'), today=new Date();
    let age=today.getUTCFullYear()-birth.getUTCFullYear();
    if(today.getUTCMonth()<birth.getUTCMonth() || (today.getUTCMonth()===birth.getUTCMonth()&&today.getUTCDate()<birth.getUTCDate()))age--;
    if(age>=18)throw new Error('Use Personal for someone aged 18 or older.');
  }
  if(mode==='compatibility') {
    const partnerName=typeof r.partnerName==='string'?r.partnerName.trim():'';
    if(!partnerName || partnerName.length>60) throw new Error('Enter your partner’s name (up to 60 characters).');
    return {mode,name,dob,partnerName,partnerDob:validateDate(String(r.partnerDob||''))};
  }
  return {mode,name,dob};
}
export function baseMatrix(dob:string) {
  const [y,m,d]=dob.split('-').map(Number);
  const a=reduce22(d), b=reduce22(m), c=reduce22(String(y).split('').reduce((s,x)=>s+Number(x),0));
  const bottom=reduce22(a+b+c), center=reduce22(a+b+c+bottom);
  const outer=[a,reduce22(a+b),b,reduce22(b+c),c,reduce22(c+bottom),bottom,reduce22(bottom+a)];
  return {outer,center,inner:outer.map(n=>reduce22(n+center))};
}
export type Matrix = ReturnType<typeof baseMatrix>;
// Editorial topics reuse existing draft positions; these are not additional validated formulas.
type Topic = [id:string, label:string, position:number, context:string, question:string, practice:string];
const personalTopics:Topic[] = [
 ['work','Work & contribution',4,'the environments in which you enjoy contributing','Which task leaves you satisfied, even without praise?','List three tasks you enjoyed this week and the conditions they shared.'],
 ['resources','Money habits',5,'your habits around resources and enoughness','Which spending habit reflects your values?','Review one routine expense without judging yourself.'],
 ['change','Responding to change',6,'how you adapt when plans shift','What can you influence in the situation in front of you?','Write down one controllable next step.'],
 ['inner-life','Inner life',2,'the space you give to your own thoughts','When do you hear your own preferences most clearly?','Take ten quiet minutes before making a small choice.'],
 ['family','Family stories',7,'the stories you learned about belonging','Which family expectation would you keep, revise or release?','Write one inherited rule in your own words, then rewrite it.'],
 ['boundaries','Healthy boundaries',0,'the difference between kindness and overextending','Where are you saying yes when you mean maybe?','Practise a respectful sentence that asks for more time.'],
 ['creativity','Creative expression',2,'making room for experimentation','What would you make if the result did not need to impress?','Spend fifteen minutes on an unfinished creative idea.'],
 ['learning','Learning style',3,'the conditions that support your learning','Does doing, watching or discussing help you with this particular task?','Try learning the same small skill in two different ways.'],
 ['voice','Speaking honestly',0,'expressing needs with clarity','What have you been hoping someone will guess?','Turn one assumption into a kind, direct request.'],
 ['rest','Rest & rhythm',6,'balancing effort with recovery','Which routine leaves you with more room to breathe?','Protect a short break in tomorrow’s schedule.'],
 ['trust','Trust & closeness',1,'building trust through everyday actions','What makes it easier for you to be honest with someone?','Name one agreement that would make a relationship clearer.'],
 ['values','Values in action',4,'aligning ordinary choices with your priorities','Which value is visible in how you spent your time?','Choose one small action that expresses a value you care about.'],
 ['confidence','Quiet confidence',-1,'recognizing strengths without needing certainty','What have you handled better than you give yourself credit for?','Record one specific example of effort and progress.'],
 ['conflict','Repair after conflict',1,'finding a way back to understanding','What part of a disagreement can you take responsibility for?','Prepare an apology that names an action, without excuses.'],
 ['community','Belonging & community',5,'how you give and receive support','Where can you show up as yourself?','Reach out to someone whose company feels mutual.'],
 ['habits','Patterns & habits',7,'noticing repeated choices without labeling yourself','What usually happens just before a habit you want to change?','Notice one trigger and try a small alternative response.'],
 ['priorities','Choosing priorities',4,'deciding what deserves your attention','What matters enough to receive a place in your calendar?','Choose one priority and postpone one less useful task.'],
 ['receiving','Receiving support',3,'allowing others to help','What makes asking for help difficult for you?','Make a small, specific request to someone you trust.'],
 ['celebration','Joy & celebration',2,'recognizing ordinary sources of enjoyment','Which simple moment would you like more of?','Repeat a low-pressure activity you recently enjoyed.'],
 ['uncertainty','Living with uncertainty',6,'keeping possibilities open while acting thoughtfully','What is a fact, and what is a guess?','Separate your observations from your interpretations on paper.'],
 ['legacy','What you pass on',7,'the example you set through everyday choices','Which quality would you like others to experience around you?','Express that quality in one conversation today.'],
 ['purpose','A personal sense of purpose',-1,'finding direction through lived experience','What feels meaningful in your life right now?','Connect one meaningful interest to an achievable next step.'],
 ['integration','Your next seven days',6,'turning reflection into a manageable experiment','Which single idea from this reading is worth testing?','Choose one practice, try it for a week, then review what actually helped.'],
];
const pairTopics:Topic[] = [
 ['affection','Affection & connection',1,'how each person likes to give and receive care','What makes each of you feel appreciated?','Each name one small gesture of care you would welcome.'],
 ['home','Home & daily life',6,'the routines and responsibilities you share','Which expectation have you never said aloud?','Agree on ownership of one shared task.'],
 ['resources','Shared resources',4,'your different attitudes to resources','What does enough mean to each of you?','Compare priorities without using the chart to decide financial choices.'],
 ['repair','Conflict & repair',7,'how you reconnect after misunderstandings','What helps each of you return to a calm conversation?','Agree on a pause signal and a time to resume a difficult discussion.'],
 ['independence','Together & individually',3,'making space for both connection and autonomy','Which shared activity and which solo activity nourish you?','Make room for one of each this week.'],
];
const childTopics:Topic[] = [
 ['learning','Learning through curiosity',3,'offering different ways to discover','What did they choose to investigate without being asked?','Offer a story, a hands-on activity and a conversation; follow their interest.'],
 ['feelings','Room for feelings',1,'listening before interpreting behavior','What might they want you to understand?','Name a feeling gently and leave room for them to correct you.'],
 ['friends','Friendship & belonging',5,'supporting connection at their own pace','Which interactions seemed comfortable for them?','Offer a low-pressure shared activity with someone they enjoy.'],
 ['play','Play & imagination',2,'letting play have its own purpose','What kind of play do they return to?','Let them lead a safe game without directing its outcome.'],
 ['voice','Their voice & choices',0,'making room for preferences','When did you last change your mind after listening to them?','Offer two suitable choices and respect their selection.'],
 ['routines','Predictable routines',6,'supporting transitions with clear expectations','Which transition seems to need more time?','Give a gentle advance notice before a routine change.'],
 ['encouragement','Encouragement that helps',4,'noticing effort rather than fixed labels','What strategy did they try when something was difficult?','Describe the effort you saw instead of calling them naturally talented.'],
 ['repair','Repair & reassurance',7,'showing that mistakes can be repaired','How can you model taking responsibility?','Acknowledge one small mistake and demonstrate a kind repair.'],
 ['growing','Growing independence',-1,'matching support to observed readiness','What would they like to try with a little less help?','Choose a safe task together and ask how much help they want.'],
];
export function calculate(input:Input) {
  const one=baseMatrix(input.dob);
  const two=input.mode==='compatibility'?baseMatrix(input.partnerDob!):null;
  const matrix:Matrix=two?{outer:one.outer.map((n,i)=>reduce22(n+two.outer[i])),inner:one.inner.map((n,i)=>reduce22(n+two.inner[i])),center:reduce22(one.center+two.center)}:one;
  const core=archetypes[matrix.center], expression=archetypes[matrix.outer[0]], talent=archetypes[matrix.outer[2]];
  const child=input.mode==='child', pair=input.mode==='compatibility';
  const sections=[
    {id:'overview',label:pair?'Your shared dynamic':child?'A lens for understanding':'Personal qualities',number:matrix.center,title:core.title,text:pair?`This symbolic pairing brings attention to ${core.quality.toLowerCase()} Use it as a conversation starter, rather than a measure of whether a relationship will succeed.`:child?`This theme invites you to notice ${core.quality.toLowerCase()} Watch what your child actually enjoys; a birth-date reading should never define their abilities or choices.`:`Your central theme is ${core.quality.toLowerCase()} Treat this as a reflection prompt and keep only what fits your lived experience.`,practice:core.practice,question:core.question},
    {id:'talents',label:pair?'Shared strengths':child?'Interests & exploration':'Talents & expression',number:matrix.outer[2],title:talent.title,text:child?`Offer different ways to explore ${talent.quality.toLowerCase()} Allow interests to change and follow the child’s own curiosity.`:`This theme explores ${talent.quality.toLowerCase()} Consider where these qualities already appear in everyday life.`,practice:talent.practice,question:talent.question},
    {id:'relationships',label:pair?'Communication':child?'Connection with parents':'Relationships',number:matrix.outer[0],title:expression.title,text:pair?`Discuss how each of you relates to ${expression.quality.toLowerCase()} Actual communication, consent and shared expectations matter more than symbolic numbers.`:child?'Make space for the child’s feelings without assuming that a chart explains them. Use shared activities and open questions to learn about their experience.':`In relationships, reflect on ${expression.quality.toLowerCase()} Ask rather than assume how another person feels.`,practice:child?'Set aside a few minutes of child-led play or conversation.':expression.practice,question:child?'What did your child show you about their interests today?':expression.question},
    {id:'direction',label:pair?'A shared next step':child?'Supportive next steps':'Direction & practice',number:matrix.outer[6],title:archetypes[matrix.outer[6]].title,text:child?'Choose supportive routines based on real needs, not predicted outcomes. Celebrate effort and leave room for play.':'Use this section to choose a practical experiment. A symbolic reading cannot determine a career, financial outcome or future event.',practice:archetypes[matrix.outer[6]].practice,question:archetypes[matrix.outer[6]].question}
  ];
  const topics=child?childTopics:pair?pairTopics:personalTopics;
  for(const [id,label,position,context,question,practice] of topics){
    const number=position===-1?matrix.center:matrix.outer[position];
    const theme=archetypes[number];
    sections.push({id,label,number,title:theme.title,text:`${child?'For a parent or caregiver':pair?'For a conversation together':'For your own reflection'}, this topic explores ${context}. The draft chart associates it with ${theme.quality.toLowerCase()} ${child?'Observe the child’s actual needs and interests; this theme is not a developmental assessment.':pair?'Each person can experience this differently; ask each other rather than treating the number as a verdict.':'Look for a real example that fits, and one that challenges the theme.'}`,question,practice});
  }
  const rows=['Crown','Third eye','Throat','Heart','Solar plexus','Sacral','Root'].map((label,i)=> {
    const physical= i===4?matrix.center:matrix.inner[(i+2)%8];
    const energy= i===4?matrix.center:matrix.outer[(i+2)%8];
    return {label,physical,energy,emotional:reduce22(physical+energy)};
  });
  return {input,matrix,sections,rows,method:METHOD,contentVersion:'studio-reflections-v2'};
}
export type Report = ReturnType<typeof calculate>;
