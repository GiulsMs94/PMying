// needs Playwright; run: node test/browser.test.js [screenshot folder]
const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),assert=require('assert');
const out=process.argv[2]||'/tmp/shots';fs.mkdirSync(out,{recursive:true});
const url='file://'+path.join(__dirname,'../index.html');
(async()=>{
 const b=await chromium.launch();let n=0;const ok=(c,m)=>{assert(c,m);n++;console.log('ok',m)};
 const errs=[],reqs=[];
 const open=async(opt={},q='?lang=it')=>{const c=await b.newContext({viewport:{width:1280,height:900},acceptDownloads:true,...opt});const p=await c.newPage();
  p.on('pageerror',e=>errs.push(String(e)));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));p.on('request',r=>{if(!/^(file|blob|data):/.test(r.url()))reqs.push(r.url())});await p.goto(url+q);return p};
 const over=p=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
 const st=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('cruscotto-commesse')));
 let p=await open();
 ok((await p.textContent('h1')).includes('App magazzino'),'home opens on the most urgent project');
 ok(await p.locator('.job').count()===6,'six sample projects');
 await p.screenshot({path:out+'/home.png',fullPage:true});
 await p.click('text=App magazzino >> nth=1').catch(()=>p.click('.job a[href^="#p-"]'));
 await p.waitForSelector('#sum');await p.screenshot({path:out+'/sheet.png',fullPage:true});
 // live edit, comma, invalid
 await p.fill('[data-f=used]','90,5');ok((await p.textContent('#sum')).includes('181 ore'),'live forecast with decimal comma');
 await p.fill('[data-f=used]','abc');await p.press('[data-f=used]','Tab');ok(await p.inputValue('[data-f=used]')==='90,5'&&(await p.textContent('.sheet .err >> nth=0')).length>5,'bad value explained and restored');
 await p.fill('[data-f=used]','120');await p.reload();ok((await p.inputValue('[data-f=used]'))==='120'&&(await st(p)).demo===false,'edit and address survive reload');
 // lists
 await p.click('[data-do=addItem][data-kind=risks]');ok(await p.evaluate(()=>document.activeElement.dataset.f?.endsWith('.name')),'new item takes focus');
 await p.keyboard.type('<img src=x onerror=alert(1)>');await p.locator('#main .items >> nth=1').locator('select').last().selectOption('high');
 await p.fill('[data-f=name]','<img src=x>');
 ok((await p.textContent('#sum h1'))==='<img src=x>'&&(await p.textContent('#sum')).includes('2 rischi alti')&&await p.locator('#main img').count()===0,'HTML in names stays text');await p.fill('[data-f=name]','App magazzino');
 await p.locator('[data-do=del][data-kind=risks]').last().click();ok((await st(p)).projects[0].risks.length===1,'delete item');
 await p.click('#toast button');ok((await st(p)).projects[0].risks.length===2,'undo restores item');
 await p.locator('[data-do=del][data-kind=risks]').last().click();
 // change requests
 await p.click('nav a[href="#c"]');await p.waitForSelector('#pick');ok(await p.inputValue('#pick')==='demo1','evaluator starts from the most urgent project');
 await p.selectOption('#pick','demo3');await p.waitForFunction(()=>location.hash==='#c-demo3');ok((await p.textContent('.items')).includes('Accesso con doppio codice'),'project selection shows its requests');
 await p.goto(url+'?lang=it#c-demo1-c1');await p.reload();await p.waitForSelector('.options');await p.screenshot({path:out+'/change.png',fullPage:true});
 const mail=await p.textContent('#mail pre');console.log(mail);ok(!/margine|budget|40,8|20%/.test(mail)&&mail.includes('Esportazione semplice'),'client message leaves internal data out');
 await p.fill('[data-f="changes.c1.options.o1.hours"]','50');ok((await p.textContent('[data-effect=o1]')).includes('60 ore'),'option effect updates live');
 await p.fill('[data-f="changes.c1.options.o1.hours"]','34');
 const pre=await st(p);await p.click('[data-do=approve][data-id=o2]');
 let s=await st(p);ok(s.projects[0].changes[0].status==='approved'&&s.projects[0].progress<50,'approval updates project');
 await p.screenshot({path:out+'/approved.png',fullPage:true});
 await p.click('#toast button');ok(JSON.stringify(await st(p))===JSON.stringify(pre),'undo approval is exact');
 await p.click('[data-do=approve][data-id=o2]');await p.click('[data-do=again]');ok((await st(p)).projects[0].progress===50,'reopen restores progress');
 await p.click('text=Tutte le richieste');await p.click('[data-do=addItem]');await p.waitForSelector('.options');ok(await p.locator('[data-do=approve]:disabled').count()===2,'empty options cannot be approved');
 await p.fill('.options input >> nth=0','Prova');await p.click('[data-do=addOpt]');ok(await p.locator('.options .sheet').count()===3&&await p.locator('[data-do=addOpt]').count()===0,'three options at most');
 await p.click('[data-do=refuse]');ok((await st(p)).projects[0].changes[1].status==='rejected','reject request');
 // report
 await p.click('nav a[href="#report"]');await p.waitForSelector('article');ok(await p.locator('article').count()===6,'report lists active projects');await p.screenshot({path:out+'/report.png',fullPage:true});
 await p.context().grantPermissions(['clipboard-read','clipboard-write']);await p.click('[data-do=copy]');await p.waitForSelector('#toast:not([hidden])');
 const clip=await p.evaluate(()=>navigator.clipboard.readText());ok(clip.includes('App magazzino: Da gestire subito'),'report copied');fs.writeFileSync(out+'/report.txt',clip);
 await p.pdf({path:out+'/report.pdf',format:'A4'});
 // backup round trip
 await p.click('nav a[href="#backups"]');const [d]=await Promise.all([p.waitForEvent('download'),p.click('[data-do=backup]')]);const file=out+'/b.json';await d.saveAs(file);
 const q=await open();await q.setInputFiles('#file',file);await q.waitForSelector('#toast:not([hidden])');
 ok(JSON.stringify((await st(q)).projects)===JSON.stringify((await st(p)).projects),'backup round trip is identical');
 fs.writeFileSync(out+'/bad.json','{"x":1}');const h=JSON.stringify(await st(q));await q.setInputFiles('#file',out+'/bad.json');await q.waitForFunction(()=>document.querySelector('#toast').textContent.includes('non è un backup'));ok(JSON.stringify(await st(q))===h,'wrong file changes nothing');
 // project add, delete, undo, close, empty
 await q.click('[data-do=add]');await q.waitForSelector('#new');await q.fill('[data-f=name]','Mia');await q.click('[data-do=addJob]');await q.waitForSelector('#sum');await q.click('[data-do=delJob]');await q.waitForSelector('#projects');ok((await st(q)).projects.length===6,'delete project');
 await q.click('#toast button');await q.waitForSelector('#sum');ok((await st(q)).projects.length===7,'undo delete project');
 await q.click('[data-do=toggle]');await q.waitForSelector('#projects');ok(await q.locator('.job').count()===6,'closed project leaves the list');
 await q.evaluate(()=>{const s=JSON.parse(localStorage['cruscotto-commesse']);s.projects=[];localStorage['cruscotto-commesse']=JSON.stringify(s)});await q.reload();ok((await q.textContent('h1')).includes('Aggiungi'),'empty state');
 await q.click('nav a[href="#c"]');await q.waitForSelector('[data-do=add]');await q.click('nav a[href="#report"]');await q.waitForSelector('text=Non ci sono');n++;
 await q.evaluate(()=>localStorage['cruscotto-commesse']='{broken');await q.reload();ok(await q.evaluate(()=>localStorage['cruscotto-commesse-recovery'])==='{broken','unreadable data kept aside');
 // storage blocked
 const c=await b.newContext();await c.addInitScript(()=>{Storage.prototype.setItem=()=>{throw new Error('x')}});const z=await c.newPage();await z.goto(url+'?lang=it');ok((await z.textContent('main')).includes('non permette di salvare'),'warns when saving is blocked');
 // language and small screens
 for(const w of [320,390]){const m=await open({viewport:{width:w,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true},'?lang=en');
  for(const [k,x] of [['home','#home'],['sheet','#p-demo1'],['crlist','#c'],['change','#c-demo1-c1'],['report','#report'],['gantt','#gantt'],['backups','#backups']]){await m.evaluate(x=>location.hash=x,x);await m.waitForTimeout(80);ok(await over(m)<=0,`${w}px ${k}: no sideways scroll`);if(k==='gantt')await m.click('.gantt summary >> nth=0');if(w===390)await m.screenshot({path:`${out}/m-${k}.png`,fullPage:true})}
  if(w===390){const t=await m.evaluate(()=>document.body.innerText);ok(!/undefined|NaN|commess|scadenz/i.test(t),'English has no Italian leftovers');await m.click('[data-do=lang]');ok((await m.textContent('h1')).includes('Backup automatici'),'language switch')}}
 // 0.2.0: English first, old data, automatic backups, Gantt
 {const v=await open({locale:'it-IT'},'');ok((await v.textContent('h1')).startsWith('Start with'),'opens in English on an Italian browser');
  await v.evaluate(()=>{localStorage.clear();localStorage['cruscotto-commesse']=JSON.stringify({schema:1,demo:false,lang:'it',projects:[{id:'k1',name:'Mia',budget:10,used:3,progress:30,milestones:[],risks:[],changes:[]}]})});await v.reload();
  ok((await v.textContent('#projects')).includes('Mia')&&(await v.textContent('nav')).includes('Projects'),'0.1.0 data still opens, in English');
  await v.click('.job a[href^="#p-"]');await v.waitForSelector('#sum');await v.locator('[data-f=used]').fill('');await v.locator('[data-f=used]').pressSequentially('123');await v.click('nav a[href="#backups"]');await v.waitForSelector('#bk');
  ok(await v.locator('[data-do=restore]').count()===1,'one typed edit makes one backup');await v.screenshot({path:out+'/backups.png',fullPage:true});
  await v.click('[data-do=restore]');ok((await st(v)).projects[0].used===3,'restore brings back the old value');ok(await v.locator('[data-do=restore]').count()===2,'restoring also makes a backup');
  await v.click('#toast button');ok((await st(v)).projects[0].used===123,'restore can be undone');
  await v.evaluate(()=>{const big='x'.repeat(4.9e6-JSON.stringify(localStorage).length);localStorage.filler=big});await v.click('nav a[href="#home"]');await v.click('.job a[href^="#p-"]');await v.waitForSelector('#sum');await v.fill('[data-f=used]','5');ok((await st(v)).projects[0].used===5,'full storage drops old backups, not the data');}
 {const v=await open({},'#gantt');ok(await v.locator('.g-job').count()===6&&await v.locator('.mile').count()===11,'Gantt shows six projects and every milestone');ok(/Test build\s+\d+ \w+, in 6 days/.test(await v.locator('.mile').nth(1).innerText())&&await v.locator('.mile time').count()===11,'each milestone has its name and date');
  ok(await v.isVisible('text=Barcode reading')&&!(await v.isVisible('text=Warehouse handbook')),'deliverables of the next milestone are open, the others are closed');await v.click('.out:not([open]) summary >> nth=1');ok(await v.isVisible('text=Warehouse handbook'),'the others open with a click');
  const f=await v.evaluate(()=>{const b=document.querySelectorAll('.mile')[1].querySelector('.bar');return b.firstChild.getBoundingClientRect().width/b.getBoundingClientRect().width});ok(Math.abs(f-2/3)<.02,'the bar fills with the deliverables');
  ok(await v.evaluate(()=>[...document.querySelectorAll('.lane .at')].every(e=>{const a=e.getBoundingClientRect(),l=e.closest('.lane');return[...l.querySelectorAll('.bar,.dia')].every(x=>{const b=x.getBoundingClientRect();return a.right<=b.left+1||a.left>=b.right-1})})),'date labels never cover bars or diamonds');ok(await v.evaluate(()=>[...document.querySelectorAll('.lane .at')].every(e=>e.getBoundingClientRect().right<=innerWidth)),'date labels stay on the page');
  await v.evaluate(()=>scrollTo(0,1500));await v.waitForTimeout(100);ok(await v.evaluate(()=>Math.abs(document.querySelector('.axis').getBoundingClientRect().top)<1),'dates stay in view while scrolling');await v.evaluate(()=>scrollTo(0,0));
  const pos=await v.evaluate(()=>[...document.querySelectorAll('.gantt .now')].filter(e=>e.offsetParent).map(e=>Math.round(e.getBoundingClientRect().x)));ok(new Set(pos).size===1,'today line is aligned on every row');
  const box=await v.evaluate(()=>[...document.querySelectorAll('.gantt .bar,.gantt .dia')].filter(e=>e.offsetParent).every(e=>{const a=e.getBoundingClientRect(),b=e.closest('.lane').getBoundingClientRect();return a.left>=b.left-7&&a.right<=b.right+7}));ok(box,'bars stay inside the chart');
  await v.screenshot({path:out+'/gantt.png',fullPage:true});await v.pdf({path:out+'/gantt.pdf',format:'A4'});}
 // 0.3.0: urgency groups, one straight budget line, new project starts from its name
 for(const w of [320,390,768,1280]){ // open any project, add from the corner
  const v=await open({viewport:{width:w,height:700},hasTouch:w<700},'?lang=en');ok(await v.locator('.jobs .go').count()===5&&await over(v)<=0,'every other project shows how to open it '+w);
  for(let i=0;i<5;i++){const c=v.locator('.jobs .job').nth(i),name=(await c.locator('h3').innerText()).trim();await c.scrollIntoViewIfNeeded();const g=c.locator(i%2?'.go':'.why');await g.evaluate(e=>e.scrollIntoView({block:'center'}));const x=await g.boundingBox();await v.mouse.click(x.x+20,x.y+x.height/2);await v.waitForSelector('#sum');ok((await v.textContent('#sum h1'))===name,'tapping the card opens '+name+' '+w);await v.goBack();await v.waitForSelector('#projects')}
  const box=()=>v.locator('.add').boundingBox(),a=await box();await v.evaluate(()=>scrollTo(0,1e6));await v.waitForTimeout(100);const e=await box();ok(a.y===e.y&&a.y+a.height<=700&&a.x+a.width<=w&&a.x>w/3,'add stays bottom right '+w);
  ok(await v.evaluate(()=>{const y=document.querySelector('.add').getBoundingClientRect().top;return[...document.querySelectorAll('#projects details')].at(-1).getBoundingClientRect().bottom<=y}),'nothing stays covered at the end of the page '+w);
  await v.click('.add');await v.waitForSelector('#new');ok(await v.locator('.add').count()===0,'and is gone inside the form '+w);await v.fill('[data-f=name]','A project with quite a long name');await v.click('[data-do=cancelJob]');await v.waitForSelector('#toast:not([hidden])');await v.waitForSelector('.add');
  const t1=await v.locator('#toast').boundingBox(),b1=await box();ok(t1.y+t1.height<=b1.y&&await over(v)<=0,'message and button do not overlap '+w);await v.click('#toast button');await v.waitForSelector('#new');ok(await v.inputValue('[data-f=name]')==='A project with quite a long name','undo can be tapped '+w);await v.context().close()}
 { // a new project is confirmed, or not added at all
  const v=await open({},'?lang=en'),n=async()=>(await st(v)).projects.length,bk=()=>v.evaluate(()=>localStorage['cruscotto-commesse']);const was=await bk();await v.click('[data-do=add]');await v.waitForSelector('#new');await v.click('[data-do=addJob]');
  ok(await v.isVisible('text=Enter the project name.')&&await v.evaluate(()=>document.activeElement.dataset.f==='name')&&await n()===6,'a missing name is explained');
  await v.fill('[data-f=name]','My job');ok(await v.textContent('#nameErr')==='','and the message goes away');await v.selectOption('[data-f=unit]','d');ok(await v.inputValue('[data-f=name]')==='My job','changing unit keeps what was written');
  await v.fill('[data-f=budget]','25');await v.fill('[data-f=used]','15');await v.fill('[data-f=progress]','50');const pre=await v.textContent('#pre');ok(/15 of 25 working days used, 50% of the work done\. Forecast: 30 working days, 20% over budget\./.test(pre)&&/15 working days ÷ 50% of the work done = 30 working days/.test(pre),'the forecast is in days and shows its sum before adding');
  ok(await bk()===was,'the saved data does not change until the button is pressed');
  await v.click('nav a[href="#gantt"]');await v.waitForSelector('.gantt');await v.click('nav a[href="#home"]');await v.click('[data-do=add]');await v.waitForSelector('#new');ok(await v.inputValue('[data-f=budget]')==='25','leaving the page keeps the draft');
  await v.click('[data-do=cancelJob]');await v.waitForSelector('#projects');ok(await bk()===was&&/Project not added/.test(await v.textContent('#toast')),'cancel adds nothing and says so');await v.click('#toast button');await v.waitForSelector('#new');ok(await v.inputValue('[data-f=used]')==='15','a cancelled form can be brought back');
  await v.fill('[data-f=progress]','abc');await v.click('[data-do=addJob]');ok(await n()===6&&(await v.textContent('#new')).includes('Enter a number between 0 and 100'),'a refused number stops the confirmation');await v.waitForTimeout(800);await v.click('[data-do=addJob]');await v.waitForSelector('#sum');
  ok(await n()===7&&/Project added: My job/.test(await v.textContent('#toast')),'the button adds the project and says so');const j=(await st(v)).projects[6];ok(j.budget===200&&j.used===120&&j.progress===50&&j.unit==='d','the saved values are hours');
  await v.click('#toast button');await v.waitForSelector('#new');ok(await n()===6&&await v.inputValue('[data-f=name]')==='My job','undo takes it out and gives the form back');await v.click('[data-do=addJob]');await v.waitForSelector('#sum');
  // working days, everywhere
  const days=async(sel,what)=>{const x=await v.innerText(sel);ok(!/\b\d+(\.\d+)? ?(hours?\b|h\b)/.test(x.replace(/= [\d.,]+ hours?/g,'')),'no hours in '+what+': '+(x.match(/.{20}\d ?(hours?|h)\b/)||''))};
  await days('#sum','the project page');ok(/30 d.*forecast/s.test(await v.textContent('.rings')),'the drawing is in days');await v.click('[data-kind=changes][data-do=addItem]');await v.waitForSelector('.options');await v.locator('[data-f$=".hours"]').first().fill('2');ok(/2 working days \+ 10% margin = 2\.2 working days/.test(await v.locator('.effect').first().innerText()),'margin in days');await days('.effect >> nth=0','the effect of a request');
  await v.locator('[data-f$=".hours"]').nth(1).fill('3');await days('.effect >> nth=1','a request we absorb');await v.locator('[data-do=approve]').nth(1).click();await v.click('.lead a');await v.waitForSelector('#sum');ok(/We absorb it, 3\.3 working days/.test(await v.textContent('.log'))&&/Absorbed so far: 3\.3 working days/.test(await v.textContent('.gave')),'diary and absorbed work in days');await days('main','the whole project page');
  await v.fill('[data-f=used]','30');ok(/Already 5 working days over budget/.test(await v.textContent('#sum')),'going over budget is told in days');await v.click('nav a[href="#report"]');await v.waitForSelector('.report');const art=await v.locator('article',{hasText:'My job'}).innerText();ok(/30 of 25 working days used/.test(art)&&!/\d hours?/.test(art),'the report is in days for this project');ok(/hours used/.test(await v.locator('article',{hasText:'Warehouse app'}).innerText()),'and in hours for the others');
  await v.click('nav a[href="#home"]');await v.waitForSelector('#projects');ok(/30 of 25 working days used/.test(await v.textContent('#projects')),'the list too');
  await v.evaluate(()=>location.hash='#new');await v.waitForSelector('#new');for(const w of [320,390,768]){await v.setViewportSize({width:w,height:800});ok(await over(v)<=0,'new project fits at '+w)}}
 { // deliverables
  const v=await open({},'?lang=en#p-demo1'),ms=()=>st(v).then(s=>s.projects[0].milestones);await v.locator('[data-do=addDel]').nth(1).click();await v.keyboard.type('Release notes');await v.keyboard.press('Enter');await v.keyboard.type('Second');const m=(await ms())[1];ok(m.deliverables.map(d=>d.name).slice(3).join()==='Release notes,Second','deliverables are written one after the other with Enter');
  ok(/2 of 5 deliverables ready/.test(await v.locator('.dn').nth(1).textContent()),'they are counted');await v.locator('.ms li.edit').nth(1).locator('.del input[type=checkbox]').nth(2).check();ok(/3 of 5/.test(await v.locator('.dn').nth(1).textContent())&&/Deliverable ready: Barcode reading \(Test build\)/.test(await v.textContent('.log')),'a tick updates the count and the diary');
  await v.locator('.ms li.edit').nth(1).locator('.tick input').check();ok(/2 deliverables are not ready/.test(await v.locator('.dn').nth(1).textContent()),'reached with something missing is pointed out');await v.locator('.ms li.edit').nth(1).locator('.tick input').uncheck();
  await v.locator('.ms li.edit').nth(1).locator('[data-do=delDel]').last().click();ok((await ms())[1].deliverables.length===4,'a deliverable can be deleted');await v.click('#toast button');ok((await ms())[1].deliverables.length===5,'and brought back');
  await v.click('nav a[href="#report"]');await v.waitForSelector('.report');ok(/Test build, \d+ \w+, 3 of 5 deliverables ready/.test(await v.textContent('main'))&&!/Barcode reading/.test(await v.textContent('main')),'the report has the count, not the names');}
 { // optional password on downloaded backups
  const v=await open({},'?lang=en#p-demo1');await v.fill('[data-draft=text]','SECRETNOTE è');await v.click('[data-do=addNote]');await v.click('nav a[href="#backups"]');const data=JSON.stringify((await st(v)).projects),count=()=>v.evaluate(()=>JSON.parse(localStorage['cruscotto-commesse-history']).length);
  await v.fill('#pass','short');await v.click('[data-do=backup]');ok((await v.textContent('#passErr')).includes('at least 8'),'a short password is refused');
  await v.fill('#pass','perché no 12');await v.click('[data-do=backup]');ok((await v.textContent('#passErr')).includes('not the same'),'the password must be repeated');
  await v.fill('#pass2','perché no 12');const [d]=await Promise.all([v.waitForEvent('download'),v.press('#pass2','Enter')]);const f=out+'/locked.json';await d.saveAs(f);const raw=fs.readFileSync(f,'utf8');
  ok(/-protected\.json$/.test(d.suggestedFilename())&&!/SECRETNOTE|Warehouse|perch|projects/.test(raw),'a protected file shows no data');ok(await v.inputValue('#pass')===''&&!(await v.evaluate(()=>JSON.stringify(localStorage))).includes('perch'),'the password is not kept');
  const w=await open({},'?lang=en#backups'),h=JSON.stringify(await st(w));await w.setInputFiles('#file',f);await w.fill('#passOpen','wrong password');await w.click('[data-do=unlock]');await w.waitForFunction(()=>document.querySelector('#openErr').textContent);ok(JSON.stringify(await st(w))===h,'a wrong password changes nothing');
  await w.click('[data-do=cancelOpen]');ok(await w.isVisible('[data-do=load]'),'opening can be cancelled');
  await w.setInputFiles('#file',f);await w.fill('#passOpen','perche\u0301 no 12');await w.press('#passOpen','Enter');await w.waitForSelector('.hero');await w.waitForFunction(()=>/Backup loaded/.test(document.querySelector('#toast').textContent));ok(JSON.stringify((await st(w)).projects)===data,'the right password gives back identical data, whatever the keyboard writes for è');
  await w.click('#toast button');ok(JSON.stringify((await st(w)).projects)===JSON.stringify(JSON.parse(h).projects),'and it can be undone');
  const j=JSON.parse(raw);for(const [n,x] of Object.entries({changed:{...j,locked:{...j.locked,data:'A'+j.locked.data.slice(1,-8)+'AAAAAAA='}},cut:{...j,locked:{...j.locked,data:j.locked.data.slice(0,40)}},notBase64:{...j,locked:{...j.locked,data:'%%%'}}})){fs.writeFileSync(out+'/x.json',JSON.stringify(x));await w.goto(url+'?lang=en#backups');const b4=JSON.stringify((await st(w)).projects);await w.setInputFiles('#file',out+'/x.json');await w.fill('#passOpen','perché no 12');await w.click('[data-do=unlock]');await w.waitForFunction(()=>document.querySelector('#openErr').textContent);ok(JSON.stringify((await st(w)).projects)===b4,'damaged protected file is refused: '+n)}
  fs.writeFileSync(out+'/x.json',JSON.stringify({...j,locked:{...j.locked,rounds:1e12}}));await w.goto(url+'?lang=en#home');await w.goto(url+'?lang=en#backups');await w.setInputFiles('#file',out+'/x.json');await w.waitForFunction(()=>/not a dashboard backup/.test(document.querySelector('#toast').textContent));ok(true,'a file asking for endless work is refused');
  const [e]=await Promise.all([w.waitForEvent('download'),w.click('[data-do=backup]')]);const g=out+'/plain.json';await e.saveAs(g);ok(JSON.parse(fs.readFileSync(g,'utf8')).projects.length>0,'without a password the file is as before');
  const u=await open({},'?lang=en#backups');await u.evaluate(()=>{crypto.subtle.encrypt=()=>Promise.reject(new Error('no'))});await u.fill('#pass','long enough');await u.fill('#pass2','long enough');let got=false;u.on('download',()=>{got=true});await u.click('[data-do=backup]');await u.waitForFunction(()=>document.querySelector('#passErr').textContent);ok(!got,'if protection fails nothing readable is downloaded');}
 { // days, reason, scope and diary
  const v=await open({},'?lang=en#c-demo1-c1');const oh='[data-f$="hours"]';ok((await v.textContent('.scope')).includes('Exports and statistics'),'scope is next to the request');
  await v.selectOption('[data-f=unit]','d');ok(await v.locator(oh).first().inputValue()==='4.25'&&(await v.textContent('.options .eq')).includes('= 34 hours'),'34 hours are written as 4.25 days');
  await v.locator(oh).first().fill('5');ok((await st(v)).projects[0].changes[0].options[0].hours===40&&(await v.textContent('.options .eq')).includes('= 40 hours'),'5 days are saved as 40 hours');
  await v.locator(oh).first().fill('x');await v.keyboard.press('Tab');ok(await v.locator(oh).first().inputValue()==='5','a wrong value goes back to days');
  await v.selectOption('[data-f=perDay]',{label:'7.5'});ok((await st(v)).projects[0].changes[0].options[0].hours===40&&await v.locator(oh).first().inputValue()==='5.33','a shorter day does not change saved hours');
  await v.locator(oh).first().fill('5.33');ok((await st(v)).projects[0].changes[0].options[0].hours===40,'writing the same rounded days does not change the hours');
  await v.fill('[data-f$=".why"]','SECRETWHY');ok(!(await v.textContent('#mail')).includes('SECRETWHY'),'reason stays out of the client message');
  await v.locator('[data-do=approve]').nth(1).click();const s1=(await st(v)).projects[0];ok(s1.diary.at(-1).why==='SECRETWHY'||s1.diary.some(e=>e.code==='approved'&&e.why==='SECRETWHY'),'approval enters the diary with its reason');
  ok(await v.isEnabled('[data-f$=".why"]'),'reason can be edited after the decision');await v.fill('[data-f$=".why"]','SECRETWHY later');const s2=(await st(v)).projects[0];ok(s2.changes[0].why==='SECRETWHY later'&&s2.diary.some(e=>e.why==='SECRETWHY later')&&!errs.length,'and the diary follows it without errors');await v.click('nav a[href="#home"]');await v.click('.hero a[href^="#p-"]');
  ok(/Absorbed so far: 1.7 working days, 6.3% of the initial budget/.test(await v.textContent('.gave')),'absorbed hours are added up');
  const n=(await st(v)).projects[0].diary.length;await v.click('[data-do=addNote]');ok((await v.textContent('#noteErr'))&&(await st(v)).projects[0].diary.length===n,'an empty note is not added');
  await v.fill('[data-draft=text]','Client agreed <b>by phone</b>');await v.selectOption('[data-draft=kind]','agreement');await v.selectOption('[data-f=unit]','h');ok(await v.inputValue('[data-draft=text]')==='Client agreed <b>by phone</b>','a note being written survives a redraw');
  await v.click('[data-do=addNote]');ok((await v.textContent('.log li')).includes('Client agreed <b>by phone</b>')&&await v.inputValue('[data-draft=text]')==='','a note is added on top, as text');
  await v.goto(url+'?lang=en#report');ok(!/by phone|SECRETWHY/.test(await v.textContent('main')),'notes stay out of the report');await v.goBack();
  await v.locator('.log .mine input[type=checkbox]').first().check();await v.click('nav a[href="#report"]');ok(/by phone/.test(await v.textContent('main')),'a ticked note enters the report');await v.goBack();await v.waitForSelector('#diary');
  await v.locator('[data-do=editNote]').first().click();await v.locator('.log textarea').fill('Changed');await v.click('[data-do=doneNote]');ok((await v.textContent('.log li')).includes('Changed'),'a note can be edited');
  await v.locator('[data-do=delNote]').first().click();ok(!(await v.textContent('.log')).includes('Changed'),'a note can be deleted');await v.click('#toast button');ok((await v.textContent('.log')).includes('Changed'),'and brought back');
  const facts=()=>st(v).then(s=>s.projects[0].diary.filter(e=>e.code==='moved'&&e.name==='Test build').length);await v.locator('.ms li.edit input[type=date]').nth(3).fill('2027-02-20');ok(await facts()===1&&/Deadline moved from .* to 20 February/.test(await v.textContent('.log')),'a moved deadline is written at once');
  await v.click('[data-do=allNotes]');ok(await v.locator('.log li').count()>6,'the whole diary opens');await v.click('[data-do=lang]');ok(/Scadenza spostata/.test(await v.textContent('.log')),'facts follow the language');}
 for(const w of [1280,390]){const v=await open({viewport:{width:w,height:800}},'');ok((await v.locator('.group h2').allTextContents()).join()==='Act now,Watch,On track'&&(await v.textContent('.hero h1')).includes('Warehouse app'),'the most urgent project opens the page, the others follow by urgency '+w);
  const xs=await v.evaluate(()=>[...document.querySelectorAll('.track')].map(e=>{const a=e.getBoundingClientRect(),b=e.querySelector('.limit').getBoundingClientRect();return Math.round((b.x+b.width/2-a.x)/a.width*100)}));ok(xs.length===5&&xs.every(x=>x===67),'budget line stands at the same share of every bar '+w);
  const rg=await v.evaluate(()=>{const r=k=>+document.querySelector('.rings .'+k).getAttribute('r');return[r('fore')**2/r('budget')**2,r('used')**2/r('budget')**2]});ok(Math.abs(rg[0]-1.2)<.02&&Math.abs(rg[1]-.6)<.02,'circle areas follow the hours '+w);
  ok(await v.evaluate(()=>{const h=document.querySelector('.hero h1').getBoundingClientRect(),g=document.querySelector('.rings').getBoundingClientRect();return h.right<=g.left||h.bottom<=g.top}),'circles never cover the title '+w);
  ok(await v.locator('.guess').count()===2&&await v.locator('.fore.guess').evaluate(e=>getComputedStyle(e).backgroundImage.includes('repeating')),'early forecast looks different '+w);
  ok(await v.evaluate(async()=>{await document.fonts.ready;return document.fonts.size===2&&[...document.fonts].every(f=>f.status==='loaded')}),'built-in font loads '+w);
  await v.click('[data-do=add]');await v.waitForFunction(()=>document.activeElement.dataset.f==='name');await v.keyboard.type('Fresh');ok((await st(v)).projects.length===6,'nothing is added before confirming '+w);await v.keyboard.press('Enter');await v.waitForSelector('#sum');ok((await st(v)).projects[6].name==='Fresh','new project starts from its name '+w);}
 // connected version, against stand-ins for Google, Jira and ClickUp
 {const w=require('./gas-fake')();Object.assign(w.props,{JIRA_SITE:'https://demo.atlassian.net',JIRA_EMAIL:'a@b.c',JIRA_TOKEN:'JT'});w.g.setup();
  w.web.jira=[1,2].map(n=>({key:'WEB-'+n,fields:{summary:'Task '+n,status:{statusCategory:{key:n===1?'done':'new'}},duedate:'2027-01-2'+n,timeoriginalestimate:36000,timespent:18000}}));
  const mk=async()=>{const c=await b.newContext({viewport:{width:1280,height:900}});await c.exposeFunction('gas',(n,a)=>{try{return{ok:w.g[n](...a)}}catch(e){return{no:e.message}}});
   await c.addInitScript(()=>{const run=(s,f)=>new Proxy({},{get:(_,k)=>k==='withSuccessHandler'?x=>run(x,f):k==='withFailureHandler'?x=>run(s,x):(...a)=>{window.gas(k,a).then(r=>'no'in r?f(new Error(r.no)):s(r.ok))}});window.google={script:{run:run()}}});
   const v=await c.newPage();v.on('pageerror',e=>errs.push(String(e)));await v.route('https://dash.test/**',r=>r.fulfill({contentType:'text/html',body:w.g.doGet().html}));await v.goto('https://dash.test/');await v.waitForSelector('h1');return v};
  const v=await mk();ok((await v.textContent('h1')).includes('Add your first'),'connected version starts empty');
  await v.click('main [data-do=add]');await v.waitForSelector('#new');await v.fill('[data-f=name]','Website');await v.click('[data-do=addJob]');await v.waitForSelector('#srcType');await v.click('[data-do=connect]');ok((await v.textContent('#srcErr')).length>5,'missing key is explained');
  await v.selectOption('#srcType','jira');await v.fill('#srcKey','web');await v.click('[data-do=connect]');await v.waitForSelector('text=WEB-2');
  ok(w.doc().state.projects[0].used===10&&w.doc().state.projects[0].progress===50,'connecting reads Jira at once');ok(await v.locator('[data-f=used]').count()===0,'hours from Jira are not editable');await v.screenshot({path:out+'/connected.png',fullPage:true});
  await v.fill('[data-f=note]','Hello');await v.waitForFunction(()=>document.querySelector('#sync').textContent==='Saved');ok(w.doc().state.projects[0].note==='Hello','edits are saved to Google');
  w.web.jira[1].fields.status.statusCategory.key='done';w.g.sync();await v.evaluate(()=>{document.activeElement.blur();return refresh()});ok((await v.textContent('#sum')).includes('100%'),'open page picks up a background update');
  const z=await mk();await z.click('.job a[href^="#p-"]');await z.waitForSelector('#sum');await z.fill('[data-f=client]','Second device');await z.waitForFunction(()=>document.querySelector('#sync').textContent==='Saved');
  await v.fill('[data-f=note]','Late');await v.waitForSelector('.warn');ok(w.doc().state.projects[0].client==='Second device'&&w.backups().some(f=>f.text.includes('Late')),'clash between devices keeps both versions');
  await v.click('nav a[href="#backups"]');await v.waitForSelector('[data-do=restore]');ok(await v.locator('[data-do=restore]').count()===w.backups().length,'Drive backups are listed');
  await v.locator('[data-do=restore]').last().click();await v.waitForFunction(()=>document.querySelector('#toast').textContent.includes('restored'));await v.waitForFunction(()=>document.querySelector('#sync').textContent==='Saved');ok(w.doc().state.projects.length===0,'Drive backup restores');}
 // inside a sandboxed frame, as in an online preview
 const fc=await b.newContext();const fp=await fc.newPage();fp.on('pageerror',e=>errs.push(String(e)));await fp.setContent('<iframe sandbox="allow-scripts" style="width:900px;height:800px"></iframe>');
 await fp.evaluate(h=>{document.querySelector('iframe').srcdoc=h},fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'));
 const fr=fp.frameLocator('iframe');await fr.locator('.job').first().waitFor();await fr.locator('nav a[href="#backups"]').click();await fr.locator('#bk').waitFor();ok(await fr.locator('[data-do=backup]').count()===0,'works in a sandboxed frame without storage');
 const w=await open({},'?lang=it#c-demo1-c1');await w.click('[data-do=approve][data-id=o1]');await w.click('text=Tutte le richieste');await w.click('[data-do=del]');
 {const x=(await st(w)).projects[0];ok(x.progress===50&&x.changes.length===0,'deleting an approved request removes its effect')}
 ok(!errs.length,'no console errors '+errs);ok(!reqs.length,'no network requests '+reqs);
 console.log(n,'checks passed');await b.close()})().catch(e=>{console.error('FAIL',e);process.exit(1)});
