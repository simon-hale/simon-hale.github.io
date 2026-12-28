import {notes} from './data.js'
import {icon,$,$$,motion} from './ui.js'

export function createDisk(){
 const entries=notes.entries()
 return {entries,folder:0,dark:typeof document!=='undefined'&&document.documentElement.dataset.theme==='dark',view:'list',sort:'name',reverse:false,current:entries.find(f=>f.text)?.id,recent:null,serial:Math.max(0,...entries.map(f=>f.id))}
}

const safe=text=>String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const size=n=>n>=1048576?(n/1048576).toFixed(2)+' MiB':n>=1024?(n/1024).toFixed(1)+' KiB':n+' B'
const button=(op,name,glyph,body='',extra='')=>`<button type="button" data-disk="${op}" title="${name}" aria-label="${name}" ${extra}>${glyph?icon(glyph):''}${body}</button>`
const glyphs={
 cloudUp:'M6 17a5 5 0 01.8-10 6 6 0 0111.5 2H19a4 4 0 010 8h-1M12 21V10m-4 4 4-4 4 4',
 refresh:'M20 10A8.2 8.2 0 005 8M5 4v4h4M4 14a8.2 8.2 0 0015 2m0 4v-4h-4',
 upload:'M4 16v4h16v-4M12 15V3m-5 5 5-5 5 5',
 folder:'M2.5 6a2 2 0 012-2H10l3 3h6.5a2 2 0 012 2v9a2 2 0 01-2 2h-15a2 2 0 01-2-2z',
 sort:'M17 20V5m-3 3 3-3 3 3M4 4h5v5H4zM4 15h5v5H4z',
 trash:'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3M10 10v7m4-7v7',
 moon:'M20 14A9 9 0 0110 4 9 9 0 1020 14Z',
 edit:'M12 5H6a3 3 0 00-3 3v10a3 3 0 003 3h10a3 3 0 003-3v-5M10 12l9-9a2 2 0 013 3l-9 9H9zM17 5l3 3',
 up:'M12 20V4m-7 7 7-7 7 7'
}
const mark=name=>`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${glyphs[name]}"/></svg>`
const tool=(op,text,type,extra='')=>button(op,text,'',mark(type),extra)
const find=(d,id)=>d.entries.find(f=>f.id===id)
function rows(d){
 const list=d.entries.filter(f=>!f.trash&&f.parent===d.folder)
 list.sort((a,b)=>{
   if(!!a.folder!==!!b.folder)return a.folder?-1:1
   if(!d.sort)return 0
   const value=f=>f[d.sort]||(d.sort==='modified'?f.date:'')||''
   return value(a).localeCompare(value(b),'zh-CN')*(d.reverse?-1:1)
 })
 const labels=[['name','Name'],['date','Creation Time'],['modified','Last Modified']]
 return `<div class="disk-list">
 <div class="disk-row disk-columns">${labels.map(([key,text])=>button('sort:'+key,'Sort by '+text,'',text+(d.sort===key?(d.reverse?' ↓':' ↑'):' ↕'),'aria-pressed="'+(d.sort===key)+'"')).join('')}<span>ACTIONS</span></div>
 ${list.map(f=>{
    const type=f.folder?mark('folder'):`<b>${safe(f.name.includes('.')?f.name.split('.').pop().slice(0,5).toUpperCase():'FILE')}</b>`
    const name=type+'<span>'+safe(f.name)+'</span>'
    const actions=tool('rename:'+f.id,'Rename','edit')+tool('remove:'+f.id,f.folder?'Delete folder':'Move to trash','trash')
    return `<div class="disk-row${d.recent===f.id?' recent':''}${f.folder?' directory':''}">
      ${button('open:'+f.id,safe(f.name),'',name,'class="disk-item"')}
      <small>${f.date?'<em>Created</em>'+f.date:''}</small><small>${f.modified||f.date?'<em>Updated</em>'+(f.modified||f.date):''}</small>
      <div class="disk-tools">${actions}</div></div>`
 }).join('')||`<p class="disk-empty">${button('upload','Upload','',mark('upload')+'Upload files')}</p>`}
 </div>`
}
function reading(d){
 const file=find(d,d.current)
 if(!file||file.trash)return `<p class="disk-empty">Select a file in Disk.</p>`
 const body=file.image?`<button class="disk-paper" data-view="${file.view}" aria-label="放大图片"><img src="${file.image}" alt="${safe(file.name)}"></button>`:
 file.local?`<p>${size(file.size)} · 本地文件</p>`:
 file.text.map(line=>`<p>${safe(line)}</p>`).join('')
 return `<div class="disk-reading"><h4>${safe(file.name)}</h4>${body}</div>`
}
function directory(d,parent){
 const path=[]
 for(let dir=find(d,parent);dir;dir=find(d,dir.parent))path.unshift(dir)
 return path
}
const pathName=(d,parent)=>'/'+directory(d,parent).map(dir=>dir.name).join('/')
function timestamp(){
 const now=new Date()
 return now.getFullYear()+'-'+[now.getMonth()+1,now.getDate()].map(n=>String(n).padStart(2,'0')).join('-')+' '+now.toTimeString().slice(0,8)
}
function matchesFile(name,query){
 name=name.toLowerCase()
 if(name.includes(query))return 1
 const letters=Array.from(query)
 if(letters.length<2||letters.length>5)return 0
 let from=0
 for(const c of letters){
   const index=name.indexOf(c,from)
   if(index<0)return 0
   from=index+c.length
 }
 return 2
}
function libraryResults(d,t){
 const search=t.panel==='search',query=t.query.trim().toLowerCase()
 if(search&&!query)return ''
 function group(trash){
   const files=d.entries.filter(f=>!f.folder&&!!f.trash===trash)
     .map(f=>({f,match:matchesFile(f.name,query)})).filter(row=>row.match).sort((a,b)=>a.match-b.match)
   const items=files.map(({f,match})=>{
     const path=pathName(d,f.parent),name=safe(f.name)
     const info=`<strong dir="auto">${name}</strong>${match===2?'<small>Fuzzy</small>':''}
     <small>${trash?'Original '+safe(f.original):safe(path)}</small>
     ${trash&&f.original!==path?'<small>Restore to '+safe(path)+'</small>':''}
     ${trash?'<small>'+f.deleted+'</small>':''}`
     return `<div class="library-item">
      ${trash?'<div class="library-file">'+info+'</div>':button('locate:'+f.id,name,'',info,'class="library-file"')}
      <div class="library-actions">${trash?
        button('restore:'+f.id,'Restore &amp; locate','','Restore &amp; locate')+(search?'':button('purge:'+f.id,'Delete forever','','Delete forever','class="purge"')):
        button('locate:'+f.id,'Locate','','Locate')}</div>
     </div>`
   })
   return `<div class="library-group">${search?'<h4>'+(trash?'Trash':'My files')+'</h4>':''}
   ${items.join('')||'<p class="library-empty">'+(search?'No matching files':'Trash is empty')+'</p>'}</div>`
 }
 return search?group(false)+group(true):group(true)
}
function library(d,t){
 const search=t.panel==='search',file=find(d,t.purge),title=search?'Search files':file?'Delete forever':'Trash'
 return `<div class="disk-shade library-shade"><div class="library${search?' search-library':''}" role="dialog" lang="en" aria-label="${title}">
 <div class="disk-title"><strong>${title}</strong>${button(file?'keep':'cancel','Close','close')}</div>
 ${file?`<strong class="library-name">${safe(file.name)}</strong><p>This action cannot be undone.</p>
 <div class="library-actions">${button('keep','Cancel','','Cancel')}${button('confirm','Delete forever','','Delete forever','class="purge"')}</div>`:`
 ${search?`<label class="library-query">${icon('search')}<input type="search" data-search placeholder="Enter a file name" aria-label="Enter a file name" autocomplete="off" maxlength="100" value="${safe(t.query)}"></label>`:''}
 <div class="library-results" aria-live="polite">${libraryResults(d,t)}</div>`}
 </div></div>`
}
function pathBar(d){
 if(d.view==='read')return `<div class="disk-toolbar">${button('list','Back to Disk','left','Disk')}Read</div>`
 const parent=tool('parent','Up one level','up',d.folder?'':'disabled')
 const path=directory(d,d.folder)
 return `<div class="disk-toolbar">
 ${parent}${button('root','Home','home')}<div class="disk-path">
 ${button('root','root','','root')}${path.map(f=>'<i>›</i>'+button('open:'+f.id,safe(f.name),'',safe(f.name))).join('')}</div>
 <div class="disk-tools">${tool('create','Open upload dialog','upload')}${button('search','Search','search')}${tool('order','Sort','sort')}${parent}${tool('trash','Trash','trash')}${tool('refresh','Refresh','refresh')}</div></div>`
}
function themeControl(dark){
 return button('theme',dark?'Light':'Dark','',(dark?icon('light'):mark('moon'))+'<span>'+(dark?'Light':'Dark')+'</span>')
}
export function syncDriveTheme(s,dark){
 if(s.disk)s.disk.dark=dark
 for(const screen of $$('.screen')){
   screen.classList.toggle('night',dark)
   $('.disk-user [data-disk="theme"]',screen).outerHTML=themeControl(dark)
 }
}

export function screen(mobile=false,d=createDisk(),still=false){
 const read=d.view==='read'
 return `<div lang="en" class="screen ${mobile?'mini':'wide'}${d.dark?' night':''}" ${still?'inert aria-hidden="true"':''}>
 <div class="disk-shell">
 <div class="disk-top">
   <span class="disk-brand"><i>${notes.brand[0]}</i><b>${notes.brand}</b></span>
 <div class="disk-tabs">${button('list','Disk','','Disk','aria-pressed="'+!read+'"')}${button('read','Read','','Read','aria-pressed="'+read+'"')}</div>
 <div class="disk-user">${themeControl(d.dark)}<div><i>${notes.account[0].toUpperCase()}</i><span>${notes.account}</span></div></div></div>
 <div class="disk-body">${pathBar(d)}${read?reading(d):rows(d)}</div>
 </div></div>`
}

export function architecture(){
 return `<div class="notes-map" role="img" aria-label="Vue 3 网页向 Spring Boot 申请临时凭证，浏览器直传 OSS。后端在 OSS 发布文件，并在 MySQL 登记目录和文件记录。">
 <div class="map-cell">${icon('grid')}<b>Vue 3</b><small>桌面与移动网页</small></div>
 <div class="map-link across">申请凭证</div>
 <div class="map-cell">${icon('server')}<b>Spring Boot</b><small>鉴权与文件管理</small></div>
 <div class="map-link down">分片直传</div><div class="map-link diagonal">发布对象</div><div class="map-link down">登记文件</div>
 <div class="map-cell">${icon('cloud')}<b>阿里云 OSS</b><small>文件内容</small></div><div></div>
 <div class="map-cell">${icon('database')}<b>MySQL</b><small>用户、目录与文件</small></div>
 </div>`
}

function panel(d,t){
 if(!t.panel)return ''
 if(t.panel==='search'||t.panel==='trash')return library(d,t)
 const busy=t.phase>0,rename=t.panel==='rename',form=t.panel==='folder'||rename
 const heading=rename?'Rename':form?'Create':'Upload'
 const toggle=(op,title,on)=>button(op,title,'',title,'aria-pressed="'+on+'"')
 return `<div class="disk-shade"><div class="disk-dialog" role="dialog" aria-label="${heading}" lang="en">
 <div class="disk-title"><strong>${heading}</strong>${button('cancel','Close','close')}</div>
 ${rename||busy?'':`<div class="disk-switch">${toggle('folder','Folder',form)}${toggle('upload','File',!form)}</div>`}
 ${form?`<form data-name-form><input name="entry" aria-label="Name" placeholder="Folder Name" maxlength="100" required value="${safe(find(d,t.id)?.name||'')}"><p role="alert"></p><button class="action" ${rename?'':'disabled'}>${rename?'Confirm':'Create'}</button></form>`:
 busy?`<p class="disk-filename">${safe(t.file.name)}</p><progress aria-label="Upload progress" max="100" value="${t.progress}"></progress><p role="status">${stageText[t.phase]} · ${t.progress}%</p>`:
 `<input type="file" hidden data-local-file>
 <button class="disk-drop" data-disk="pick">${mark('cloudUp')}<strong>${t.file?safe(t.file.name):'Drop files here or click to upload'}</strong>${t.file?'<small>'+size(t.file.size)+' · Click to change</small>':''}</button>
 <div class="disk-status">${t.file?'Ready':'Idle'}</div>
 <div class="disk-submit">${button('clear','Clear','','Clear')}${button('start','Upload','','Upload','class="action"'+(t.file?'':' disabled'))}</div>`}
 </div></div>`
}
const stageText=['Idle','Requesting credentials','Uploading to cloud…','Finalizing file metadata…','Refreshing folder']
export function client(s,still=false){
 const d=s.disk??=createDisk()
 return screen(s.noteTab===1,d,still)
}

export function workspace(s){
 return `<div class="notes-play">
 <div class="drive-canvas"><div id="client"><div class="disk-viewport">${client(s)}</div></div></div>
 <aside><div id="sync">
 <h3>上传流程</h3>
 <p class="micro">本地演示只使用文件名和大小，文件留在设备上。</p>
 <div class="actions"><button class="action" data-disk="demo">${mark('upload')}上传海报</button>${button('reset','重置演示','replay','重置','class="text-action"')}</div>
 <p class="disk-message" role="status"></p>
 <small class="disk-hint">横滑查看完整界面</small></div>
 <ol class="disk-flow">${notes.steps.map(([title,desc],i)=>`<li><span>0${i+1}</span><div><b>${title}</b><p>${desc}</p></div></li>`).join('')}</ol>
 </aside></div>`
}
export function bindDrive(s){
 const outlet=$('#client'),main=$('main'),d=s.disk
 const message=$('.disk-message')
 let t={},timer
 function updateFlow(){
   $('[data-disk="demo"]').disabled=!!t.phase
   $$('.disk-flow li').forEach((li,i)=>{
     li.classList.toggle('current',i+1===t.phase)
     li.classList.toggle('done',i+1<t.phase||!!t.done)
   })
 }
 function paint(focus){
   outlet.innerHTML='<div class="disk-viewport">'+client(s)+'</div>'+panel(d,t)
   $('.screen',outlet).inert=!!t.panel
   updateFlow()
   if(focus)$(focus,outlet)?.focus({preventScroll:true})
   const path=$('.disk-path',outlet)
   if(path)path.scrollLeft=path.scrollWidth
 }
 function clear(){
   clearTimeout(timer)
   t={}
   message.textContent=''
 }
 function openPanel(type,file=null,id){
   clear()
   t={panel:type,file,id,query:''}
   paint(type==='search'?'[data-search]':type==='trash'?'[data-disk="cancel"]':type==='upload'?(file?'[data-disk="start"]':'.disk-drop'):'[name="entry"]')
   const rect=outlet.getBoundingClientRect()
   if(rect.top<80||rect.bottom>innerHeight)outlet.scrollIntoView({block:'center',behavior:motion.matches?'instant':'smooth'})
 }
 function pick(file){
   if(file&&!t.phase)openPanel('upload',{name:file.name,size:file.size,local:true})
 }
 function enter(id=0){
   d.folder=id;d.view='list';d.recent=null
 }
 function complete(){
   const {file,folder}=t
   const previous=d.entries.find(f=>!f.folder&&!f.trash&&f.parent===folder&&f.name===file.name)
   const date=timestamp().slice(0,16)
   const entry={...file,id:previous?.id??(++d.serial),parent:folder,date:previous?.date||date,modified:date}
   if(previous)d.entries.splice(d.entries.indexOf(previous),1)
   d.entries.unshift(entry)
   enter(folder);d.sort='';d.current=d.recent=entry.id
   t={done:true}
   message.textContent=file.name+(previous?' 已更新':' 已加入目录')
   reveal()
 }
 function reveal(){
   paint('.recent button')
   const row=$('.recent',outlet),list=$('.disk-list',outlet)
   if(row.getBoundingClientRect().bottom>list.getBoundingClientRect().bottom)list.scrollTop+=row.getBoundingClientRect().top-list.getBoundingClientRect().top
 }
 function transfer(){
   if(t.phase||!t.file)return
   t.folder=d.folder
   const frames=[[1,0],[2,18],[2,45],[2,73],[3,99],[4,100]]
   function frame(){
     if(!frames.length)return complete()
     ;[t.phase,t.progress]=frames.shift()
     if(t.phase===1)paint('[data-disk="cancel"]')
     else{
       $('progress',outlet).value=t.progress
       $('[role="status"]',outlet).textContent=stageText[t.phase]+' · '+t.progress+'%'
       updateFlow()
     }
     timer=setTimeout(frame,motion.matches?200:t.phase===3?840:420)
   }
   frame()
 }
 function order(field){
   d.reverse=field===d.sort&&!d.reverse
   d.sort=field
   message.textContent=({name:'名称',date:'创建时间',modified:'最后修改'})[field]+(d.reverse?'降序':'升序')
 }
 function click(e){
   const tab=e.target.closest('[data-client]')
   if(tab){
     s.noteTab=Number(tab.dataset.client)
     $$('[data-client]').forEach(b=>b.setAttribute('aria-pressed',b===tab))
     paint();return
   }
   const action=e.target.matches('.library-shade')?'cancel':e.target.closest('[data-disk]')?.dataset.disk
   if(!action)return
   const [op,key]=action.split(':'),f=find(d,Number(key))
   if(op==='reset'){
     clear();Object.assign(d,createDisk());paint();return
   }
   if(op==='cancel'){
     dismissPanel();return
   }
   if(t.phase)return
   if(op==='start')return transfer()
   if(op==='pick')return $('[data-local-file]',outlet).click()
   if(op==='create')return openPanel('folder')
   if(op==='clear')return openPanel('upload')
   if(op==='demo')return openPanel('upload',notes.upload)
   if(['upload','folder','rename','trash','search'].includes(op))return openPanel(op,null,f?.id)
   message.textContent=''
   if(op==='theme')d.dark=!d.dark
   if(op==='open'&&f){
     if(f.folder)enter(f.id)
     else{d.current=f.id;d.view='read'}
   }
   if(op==='read'||op==='list')d.view=op
   if(op==='root')enter()
   if(op==='parent')enter(find(d,d.folder)?.parent)
   if(op==='refresh'){d.recent=null;message.textContent='目录已刷新'}
   if(op==='sort')order(key)
   if(op==='order')order(!d.sort||d.reverse?(d.sort==='name'?'date':d.sort==='date'?'modified':'name'):d.sort)
   if(op==='remove'){
     if(f.folder){
       if(d.entries.some(x=>x.parent===f.id&&!x.trash))message.textContent='请先清空文件夹'
       else{
         d.entries=d.entries.filter(x=>x!==f)
         message.textContent='已删除文件夹'
       }
     }else{
       f.original=pathName(d,f.parent);f.deleted=timestamp();f.trash=true
       message.textContent='已移至回收站'
     }
   }
   if(op==='locate'||op==='restore'){
     const missing=f.parent&&!find(d,f.parent)
     if(op==='restore'){
       if(missing)f.parent=0
       const base=f.name
       let n=1
       while(d.entries.some(x=>!x.trash&&x.parent===f.parent&&x.name===f.name))f.name=base+' ('+(n++)+')'
       f.trash=false
     }
     clear();enter(f.parent);d.recent=f.id
     message.textContent=op==='locate'?'已定位到 '+f.name:missing?'原目录已删除，已恢复到根目录':'已恢复到 '+pathName(d,f.parent)
     reveal()
     return
   }
   if(op==='purge'){t.purge=f.id;paint('[data-disk="keep"]');return}
   if(op==='confirm'||op==='keep'){
     if(op==='confirm')d.entries=d.entries.filter(item=>!(item.trash&&item.id===t.purge))
     t.purge=null;paint('[data-disk="cancel"]');return
   }
   paint('[data-disk="'+action+'"]')
 }
 function submit(e){
   if(!e.target.matches('[data-name-form]'))return
   e.preventDefault()
   const name=e.target.elements.entry.value.trim()
   const f=find(d,t.id)
   const conflict=d.entries.some(x=>x!==f&&!x.trash&&x.parent===(f?.parent??d.folder)&&x.name===name)
   if(!name||/[\\/]/.test(name)||conflict){
     $('[role=alert]',e.target).textContent=conflict?'This name is already in use.':'Enter a valid name.';return
   }
   if(f)f.name=name
   else d.entries.unshift({id:++d.serial,name,folder:true,parent:d.folder})
   clear();paint('[data-disk="create"]')
 }
 function fileInput(e){if(e.target.matches('[data-local-file]'))pick(e.target.files[0])}
 function search(e){
   if(e.target.matches('[name="entry"]')){
     $('button.action',e.target.form).disabled=!e.target.value.trim()
     return
   }
   if(!e.target.matches('[data-search]'))return
   t.query=e.target.value
   const results=$('.library-results',outlet)
   results.innerHTML=libraryResults(d,t);results.scrollTop=0
 }
 function handleDrop(e){
   if(!e.dataTransfer.types.includes('Files'))return
   e.preventDefault()
   if(e.type==='drop'&&outlet.contains(e.target))pick(e.dataTransfer.files[0])
 }
 function dismissPanel(){
   if(t.purge){t.purge=null;paint('[data-disk="cancel"]');return}
   const target=['search','trash'].includes(t.panel)?t.panel:'create'
   clear();paint('[data-disk="'+target+'"]')
 }
 function escape(e){
   if(e.key==='Escape'&&!e.isComposing&&t.panel&&!$('dialog[open]'))dismissPanel()
 }
 const events={click,submit,input:search,change:fileInput,dragover:handleDrop,drop:handleDrop}
 for(const [key,fn] of Object.entries(events))main.addEventListener(key,fn)
 document.addEventListener('keydown',escape)
 return ()=>{
   clearTimeout(timer)
   for(const [key,fn] of Object.entries(events))main.removeEventListener(key,fn)
   document.removeEventListener('keydown',escape)
 }
}
