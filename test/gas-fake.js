// A small stand-in for Google Apps Script, Jira, ClickUp and Confluence.
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
module.exports=()=>{
 let seq=0;const props={},trashed=[],calls=[],triggers=[];
 const mkFile=(name,text)=>{const f={id:'f'+(++seq),name,text,at:new Date(Date.now()+seq),getId:()=>f.id,getName:()=>f.name,getDateCreated:()=>f.at,getBlob:()=>({getDataAsString:()=>f.text}),setContent:x=>{f.text=x},setTrashed:()=>{f.gone=true;trashed.push(f)}};all[f.id]=f;return f};
 const all={},mkFolder=name=>{const d={id:'d'+(++seq),name,files:[],getId:()=>d.id,createFolder:mkFolder,createFile:(n,t)=>{const f=mkFile(n,t);d.files.push(f);return f},getFiles:()=>{const l=d.files.filter(f=>!f.gone);let i=0;return{hasNext:()=>i<l.length,next:()=>l[i++]}}};all[d.id]=d;return d};
 const web={jira:[],clickup:[],page:{id:'77',title:'Status',version:{number:3},body:{storage:{value:'<p />'}}},fail:null};
 const g={console,DriveApp:{createFolder:mkFolder,getFolderById:i=>all[i],getFileById:i=>all[i]},
  PropertiesService:{getScriptProperties:()=>({getProperty:k=>props[k]??null,setProperty:(k,v)=>{props[k]=v},setProperties:o=>Object.assign(props,o)})},
  LockService:{getScriptLock:()=>({waitLock(){if(g.locked)throw new Error('lock');g.locked=true},releaseLock(){g.locked=false}})},
  ScriptApp:{getProjectTriggers:()=>triggers.slice(),deleteTrigger:t=>triggers.splice(triggers.indexOf(t),1),newTrigger:h=>({timeBased:()=>({everyMinutes:m=>({create:()=>triggers.push({getHandlerFunction:()=>h,m})})})})},
  Session:{getScriptTimeZone:()=>'Europe/Rome'},
  Utilities:{base64Encode:x=>Buffer.from(x).toString('base64'),computeDigest:(a,x)=>[...crypto.createHash('sha256').update(x).digest()],DigestAlgorithm:{SHA_256:1},Charset:{UTF_8:1},formatDate:(d,z,f)=>f==='yyyy-MM-dd'?new Intl.DateTimeFormat('en-CA',{timeZone:z}).format(d):d.toISOString().slice(0,19).replace(/:/g,'.')},
  HtmlService:{createHtmlOutputFromFile:n=>({getContent:()=>fs.readFileSync(path.join(__dirname,'..',n+'.html'),'utf8')}),createHtmlOutput:h=>({html:h,setTitle(){return this},addMetaTag(){return this}})},
  UrlFetchApp:{fetch:(u,o)=>{calls.push({u,o});const url=new URL(u),r=(c,b)=>({getResponseCode:()=>c,getContentText:()=>JSON.stringify(b)});
   if(web.fail&&u.includes(web.fail[0]))return r(web.fail[1],{});
   if(url.pathname.endsWith('/rest/api/3/field'))return r(200,[{id:'customfield_10015',name:'Start date'}]);
   if(url.pathname.endsWith('/search/jql')){const s=Number(url.searchParams.get('nextPageToken')||0),l=web.jira.slice(s,s+100);return r(200,s+100<web.jira.length?{issues:l,nextPageToken:String(s+100)}:{issues:l,isLast:true})}
   if(url.host==='api.clickup.com'){const p=Number(url.searchParams.get('page'));return r(200,{tasks:web.clickup.slice(p*100,p*100+100),last_page:(p+1)*100>=web.clickup.length})}
   if(url.pathname.includes('/wiki/api/v2/pages/')){if(o.method==='put'){const b=JSON.parse(o.payload);if(b.version.number!==web.page.version.number+1)return r(409,{});web.page={...web.page,title:b.title,version:b.version,body:{storage:{value:b.body.value}}}}return r(200,web.page)}
   return r(404,{})}}};
 vm.createContext(g);vm.runInContext(fs.readFileSync(path.join(__dirname,'../connected/Code.gs'),'utf8'),g);
 return{g,props,web,calls,triggers,trashed,backups:()=>all[props.BACKUP_ID].files.filter(f=>!f.gone),doc:()=>JSON.parse(all[props.FILE_ID].text)};
};
