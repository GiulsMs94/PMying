const fs=require('fs'),path=require('path'),assert=require('assert'),{test}=require('node:test');
const src=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8').match(/<script id="logic">([\s\S]*?)<\/script>/)[1];
const M=new Function(src+';return{assess,evaluate,approve,reopen,rank,normalise,demo,parseAmount,validDay,addDays,daysBetween,applySync,keepSynced,recompute,ganttData,ticks,confluenceHtml,journal,noteState,diaryOf,absorbed,toDays,toHours,use:(st)=>{state=st;t=T[st.lang]},F,euro,day}')();
const D='2026-12-29';
const P=(o={})=>M.normalise({projects:[{id:'a',name:'x',budget:200,used:120,progress:50,rate:50,...o}]}).projects[0];
const near=(a,b,e=.02)=>assert(Math.abs(a-b)<=e,`${a} != ${b}`);
test('forecast 120h at 50% = 240h, 20% over, red',()=>{const a=M.assess(P(),D);near(a.forecast,240);near(a.over,20);assert.equal(a.level,2)});
test('thresholds are strict: exactly 5% green, 15% amber',()=>{
 assert.equal(M.assess(P({budget:100,used:52.5}),D).level,0);
 assert.equal(M.assess(P({budget:100,used:53}),D).level,1);
 assert.equal(M.assess(P({budget:100,used:57.5}),D).level,1);
 assert.equal(M.assess(P({budget:100,used:58}),D).level,2)});
test('zero progress, zero budget, early estimate, budget spent',()=>{
 let a=M.assess(P({progress:0}),D);assert.equal(a.forecast,null);assert.equal(a.reasons[0].code,'noprogress');
 assert.equal(M.assess(P({budget:0}),D).reasons[0].code,'nobudget');
 assert.equal(M.assess(P({progress:5,used:20}),D).level,0);
 assert.equal(M.assess(P({progress:5,used:201}),D).reasons[0].code,'spent')});
test('deadlines: today is not late, 7 days is soon, 8 is not, done ignored',()=>{
 const m=(date,done)=>P({used:80,milestones:[{name:'m',date,done}]});
 assert.equal(M.assess(m(D),D).reasons[0].code,'soon');
 assert.equal(M.assess(m('2027-01-05'),D).reasons[0].code,'soon');
 assert.equal(M.assess(m('2027-01-06'),D).level,0);
 const l=M.assess(m('2026-12-28'),D);assert.equal(l.level,2);assert.equal(l.reasons[0].days,1);
 assert.equal(M.assess(m('2026-12-28',true),D).level,0)});
test('days across daylight saving and leap year',()=>{assert.equal(M.daysBetween('2027-03-27','2027-03-29'),2);assert.equal(M.addDays('2028-02-28',1),'2028-02-29');assert(!M.validDay('2027-02-30'))});
const opt=o=>({id:'o1',name:'o',hours:30,risk:'high',days:8,paid:true,...o});
const withC=(o,p={})=>P({milestones:[{id:'m1',name:'a',date:'2027-01-10'},{id:'m2',name:'b',date:'2027-02-01'}],changes:[{id:'c1',name:'c',options:[opt(o)]}],...p});
test('option: 30h high risk = 36h; paid raises budget, absorbed does not',()=>{
 let p=withC(),e=M.evaluate(p,p.changes[0].options[0],D);near(e.total,36);assert.equal(e.cost,1800);near(e.after,(276/236-1)*100);assert.equal(e.newDate,'2027-02-09');
 p=withC({paid:false});e=M.evaluate(p,p.changes[0].options[0],D);near(e.after,38)});
for(const paid of [true,false]) for(const [progress,used] of [[50,120],[5,6],[0,0],[100,190]])
test(`dashboard after approval matches preview (paid ${paid}, ${progress}%), reopen restores`,()=>{
 const p=withC({paid},{progress,used}),c=p.changes[0],before=JSON.stringify(p),e=M.evaluate(p,c.options[0],D);
 M.approve(p,c,c.options[0],D);const a=M.assess(p,D);
 near(a.budget,e.budget);if(progress>=10){near(a.forecast,e.forecast,.1);near(a.over,e.after,.1)}
 assert.equal(p.milestones[0].date,'2027-01-10');assert.equal(p.milestones[1].date,'2027-02-09');
 M.reopen(p,c);assert.equal(JSON.stringify(p),before)});
test('rank: level, then overrun; closed left out',()=>{const s=M.demo('it',D);s.projects[5].closed=true;assert.deepEqual(M.rank(s.projects,D).map(x=>x.p.id+x.a.level),['demo12','demo22','demo31','demo41','demo50'])});
test('normalise: rejects junk, cleans hostile values, keeps ids, is stable',()=>{
 for(const x of [null,1,[],{},{projects:1}])assert.equal(M.normalise(x),null);
 const n=M.normalise({schema:2,projects:[null,{id:'"><img>',budget:-5,used:'9',progress:900,milestones:[{date:'2027-99-99'}],risks:'x'}]}).projects;
 assert.equal(n.length,1);assert(/^[a-z0-9]+$/.test(n[0].id));assert.deepEqual([n[0].budget,n[0].used,n[0].progress,n[0].milestones[0].date],[0,0,100,'']);
 const d=M.demo('en',D);assert.deepEqual(M.normalise(JSON.parse(JSON.stringify(d))),d)});
test('amounts',()=>{assert.equal(M.parseAmount('12,5'),12.5);assert.equal(M.parseAmount(' 3 '),3);for(const x of ['','-1','1e3','abc','1,2,3'])assert.equal(M.parseAmount(x),null);assert.equal(M.parseAmount('101',100),null)});

const task=(key,o={})=>({key,name:key,start:'',date:'2027-01-10',done:false,est:10,spent:0,url:'https://x.y/'+key,...o});
const linked=(o={})=>P({budget:0,used:0,progress:0,link:{type:'jira',key:'WEB'},milestones:[{id:'mine',name:'mine',date:'2027-02-01'}],...o});
test('sync: hours, weighted progress, first budget, own tasks kept, ids stable',()=>{
 const p=linked();M.applySync(p,[task('A',{done:true,est:30,spent:25}),task('B',{est:70,spent:5}),task('C',{date:''})],'2026-12-29T10:00:00Z');
 assert.equal(p.used,30);assert.equal(p.budget,110);near(p.progress,27.27);assert.deepEqual(p.milestones.map(m=>m.key),['','A','B']);
 const id=p.milestones[1].id;p.budget=150;M.applySync(p,[task('A',{date:'2027-03-01'})],'2026-12-29T10:15:00Z');
 assert.equal(p.budget,150);assert.equal(p.milestones[1].id,id);assert.equal(p.milestones[1].date,'2027-03-01');assert.equal(p.milestones.length,2)});
test('sync without estimates counts tasks; empty project is zero',()=>{const p=linked();M.applySync(p,[task('A',{est:0,done:true}),task('B',{est:0})],'x');assert.equal(p.progress,50);M.applySync(p,[],'x');assert.equal(p.progress,0)});
test('approved request survives the next sync, and is not counted twice once in the tool',()=>{
 const p=linked({changes:[{id:'c1',name:'c',options:[opt()]}]}),T1=[task('A',{done:true,est:100,spent:120}),task('B',{est:100})];M.applySync(p,T1,'x');
 const e=M.evaluate(p,p.changes[0].options[0],D);M.approve(p,p.changes[0],p.changes[0].options[0],D);const after=p.progress;near(M.assess(p,D).forecast,e.forecast,.1);
 M.applySync(p,T1,'y');near(p.progress,after,.01);
 p.changes[0].inTool=true;M.applySync(p,[...T1,task('CR',{est:36})],'z');near(p.progress,100/236*100,.01);
 M.reopen(p,p.changes[0]);near(p.progress,100/236*100,.01)});
test('a stale page save cannot overwrite synced data',()=>{
 const s=M.normalise({schema:2,projects:[linked()]});const old=JSON.parse(JSON.stringify(s));M.applySync(s.projects[0],[task('A',{done:true,spent:9})],'x');
 old.projects[0].note='edited';const m=M.keepSynced(old,s).projects[0];assert.equal(m.note,'edited');assert.equal(m.used,9);assert.equal(m.progress,100);assert.equal(m.milestones.length,2)});
test('old 0.1.0 data opens in English with nothing lost',()=>{const n=M.normalise({schema:1,lang:'it',demo:false,projects:[{id:'k1',name:'Mia',used:3,milestones:[{id:'m',name:'x',date:'2027-01-01',done:true}]}]});assert.equal(n.lang,'en');assert.equal(n.projects[0].id,'k1');assert.equal(n.projects[0].milestones[0].done,true)});
test('gantt: range covers everything, bad start ignored, undated listed',()=>{
 const s=M.normalise({schema:2,projects:[P({id:'a',start:'2026-12-01',milestones:[{name:'x',start:'2027-05-01',date:'2027-02-01'}]}),P({id:'b'})]});const g=M.ganttData(s,D);
 assert.equal(g.rows.length,1);assert.equal(g.undated.length,1);assert.equal(g.rows[0].tasks[0].start,'');assert.equal(g.rows[0].end,'2027-02-01');assert(g.from<'2026-12-01'&&g.to>'2027-02-01')});
test('ticks: one to six labels, inside the range, for any span',()=>{for(const n of [11,30,60,84,85,120,200,365,800,2000,5000]){const to=M.addDays('2026-11-17',n),k=M.ticks('2026-11-17',to);assert(k.length>=1&&k.length<=7,n+':'+k.length);assert(k.every(x=>x.d>='2026-11-17'&&x.d<=to))}});
test('numbers and dates by language',()=>{M.use({lang:'en'});assert.equal(M.F(2040.55,1),'2,040.6');assert.equal(M.euro(2040),'€2,040');assert.equal(M.day('2027-02-01',true),'1 February 2027');M.use({lang:'it'});assert.equal(M.F(12.5,1),'12,5');assert.equal(M.F(2040),'2040');assert.equal(M.F(12040),'12.040');assert.equal(M.day('2027-02-01'),'1° febbraio')});
test('Confluence content is escaped',()=>{const h=M.confluenceHtml(M.normalise({schema:2,projects:[P({name:'<script>&'})]}));assert(h.includes('&lt;script&gt;&amp;')&&!h.includes('<script>'))});

/* ---------- diary, scope, days ---------- */
const one=o=>M.normalise({schema:2,projects:[P(o)]}).projects[0],copy=x=>JSON.parse(JSON.stringify(x));
const codes=p=>p.diary.map(e=>e.code).join();
test('diary: a moved deadline is one entry a day, and moving it back removes it',()=>{const a=one({milestones:[{id:'m',name:'Go',date:'2027-03-01'}]});M.noteState(a,D);const p=copy(a);
 for(const d of ['2027-03-05','2027-03-09']){const o=copy(p);p.milestones[0].date=d;M.journal(o,p,D)}
 assert.equal(codes(p),'moved');assert.equal(p.diary[0].from,'2027-03-01');assert.equal(p.diary[0].to,'2027-03-09');
 let o=copy(p);p.milestones[0].date='2027-04-01';M.journal(o,p,M.addDays(D,1));assert.equal(p.diary.length,2);assert.equal(p.diary[1].from,'2027-03-09');
 o=copy(p);p.milestones[0].date='2027-03-09';M.journal(o,p,M.addDays(D,1));assert.equal(p.diary.length,1)});
test('diary: a decision keeps its reason, reopening the same day cancels it, later it is a fact',()=>{const p=one({changes:[{id:'c',name:'Export',options:[{id:'o',name:'A',hours:10,risk:'low',paid:false}]}]});M.noteState(p,D);
 let o=copy(p);M.approve(p,p.changes[0],p.changes[0].options[0],D);p.changes[0].why='Small';M.journal(o,p,D);let e=p.diary.find(x=>x.code==='approved');assert.equal(e.why,'Small');assert.equal(e.hours,10.5);assert.equal(M.absorbed(p),10.5);
 o=copy(p);p.changes[0].why='Small and useful';M.journal(o,p,D);assert.equal(p.diary.find(x=>x.code==='approved').why,'Small and useful');
 const q=copy(p);o=copy(q);M.reopen(q,q.changes[0]);M.journal(o,q,D);assert(!codes(q).includes('approved')&&!codes(q).includes('reopened'));assert.equal(M.absorbed(q),0);
 o=copy(p);M.reopen(p,p.changes[0]);M.journal(o,p,M.addDays(D,3));assert(codes(p).includes('approved')&&codes(p).includes('reopened'))});
test('diary: a change of state is written with its reason, also when only time passes',()=>{const p=one({used:10,progress:20,budget:100,milestones:[{id:'m',name:'Go',date:M.addDays(D,20)}]});M.noteState(p,D);assert.equal(p.diary.length,0);
 M.noteState(p,M.addDays(D,21));assert.equal(p.diary[0].from,0);assert.equal(p.diary[0].to,2);assert.equal(p.diary[0].reason.code,'late');assert.equal(p.diary[0].reason.item.name,'Go');M.noteState(p,M.addDays(D,22));assert.equal(p.diary.length,1)});
test('diary: risks, tasks, budget and closing',()=>{const p=one({budget:100,used:1,progress:1,milestones:[{id:'m',name:'Go',date:M.addDays(D,30)}],risks:[{id:'r',name:'Old',level:'low'}]});M.noteState(p,D);const o=copy(p);
 p.risks[0].closed=true;p.risks.push({id:'n',name:'New',level:'low',action:'',closed:false});p.milestones[0].done=true;p.budget=150;p.closed=true;M.journal(o,p,D);assert.deepEqual(codes(p).split(',').sort(),['budget','closed','done','riskClosed','riskNew']);
 const back=copy(p);Object.assign(back,{...copy(o),diary:back.diary});M.journal(p,back,D);assert.equal(back.diary.length,0,'undoing by hand on the same day leaves nothing')});
test('diary survives a backup and drops what it does not know',()=>{const n=M.normalise(copy(M.normalise({schema:2,projects:[P({diary:[{id:'a1',date:D,kind:'decision',text:'Yes',report:true},{kind:'auto',code:'hack',name:'x'},{kind:'auto',code:'state',from:9,to:2,reason:{code:'constructor'}},{date:'nope',kind:'zzz',text:5}]})]}))).projects[0].diary;
 assert.equal(n.length,3);assert.deepEqual(n[0],{id:'a1',date:D,kind:'decision',text:'Yes',report:true});assert.equal(n[1].from,0);assert.equal(n[1].reason,null);assert.equal(n[2].kind,'note');assert.equal(n[2].date,'')});
test('newest first, same day in reverse order of writing',()=>{const p=one({diary:[{date:'2026-01-02',text:'b'},{date:'2026-01-01',text:'a'},{date:'2026-01-02',text:'c'}]});assert.equal(M.diaryOf(p).map(e=>e.text).join(''),'cba')});
test('sync: first reading is silent, later ones are written and survive an older page',()=>{const s=M.normalise({schema:2,projects:[P({budget:100,used:0,progress:0,milestones:[],link:{type:'jira',key:'WEB'}})]}),p=s.projects[0],T=(date,done)=>[{key:'W-1',name:'Go',start:'',date,done,est:10,spent:1,url:'https://x.atlassian.net/browse/W-1'}];
 M.applySync(p,T('2099-01-01',false),'2026-01-01T00:00:00Z');assert.equal(p.diary.length,0);const page=copy(s);M.applySync(p,T('2099-02-01',true),'2026-01-02T00:00:00Z');const c=codes(p);assert(c.includes('moved')&&c.includes('done'));
 page.projects[0].diary.push({id:'mine',date:D,kind:'note',text:'hi',report:false});const m=M.keepSynced(page,s).projects[0].diary;assert(m.some(e=>e.id==='mine')&&m.some(e=>e.code==='moved'))});
test('private fields never reach Confluence, except ticked notes',()=>{const st=()=>M.normalise({schema:2,projects:[P({about:'SECRET1',inScope:'SECRET2',outScope:'SECRET3',changes:[{id:'c',name:'x',status:'approved',hours:1,why:'SECRET4'}],diary:[{date:D,kind:'note',text:'SECRET5'},{date:D,kind:'decision',text:'SHOWN',report:true},{date:D,kind:'auto',code:'approved',name:'x',why:'SECRET6',report:true}]})]});const h=M.confluenceHtml(st());assert(!/SECRET/.test(h)&&h.includes('SHOWN'))});
test('days and hours',()=>{assert.equal(M.toHours(2.5,8),20);assert.equal(M.toDays(10,7.5),1.33);const p=one({unit:'d',perDay:7.5});assert.equal(p.unit,'d');assert.equal(p.perDay,7.5);assert.equal(one({}).perDay,8);assert.equal(one({perDay:0}).perDay,8);assert.equal(one({perDay:99}).perDay,24);assert.equal(one({unit:'x'}).unit,'h')});
test('deliverables: old data has none, unknown fields go, Jira tasks and backups keep the shape',()=>{const m=one({milestones:[{id:'m',name:'Go',date:D},{id:'n',name:'B',date:D,deliverables:[{name:'x',done:1,evil:2},null,{name:5,done:true}]}]}).milestones;assert.deepEqual(m[0].deliverables,[]);assert.equal(m[1].deliverables.length,2);assert.deepEqual(Object.keys(m[1].deliverables[0]),['id','name','done']);assert.equal(m[1].deliverables[0].done,false);assert.equal(m[1].deliverables[1].name,'')});
test('diary: a deliverable ready is a fact with its milestone, ticked back the same day it goes',()=>{const p=one({milestones:[{id:'m',name:'Go',date:'2027-05-01',deliverables:[{id:'d',name:'Plan'}]}]});M.noteState(p,D);let o=copy(p);p.milestones[0].deliverables[0].done=true;M.journal(o,p,D);const e=p.diary[0];assert.equal(e.code,'ready');assert.equal(e.of,'Go');assert.deepEqual(M.normalise({schema:2,projects:[copy(p)]}).projects[0].diary[0],e);o=copy(p);p.milestones[0].deliverables[0].done=false;M.journal(o,p,D);assert.equal(p.diary.length,0)});
