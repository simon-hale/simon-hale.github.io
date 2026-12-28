import {profile as p,notes,work,research as r,book,record} from './data.js'
import {icon,$,$$,no,motion,contactLinks} from './ui.js'
import {sample} from './samples.js'
import {sheet} from './objects.js'
import {architecture,client,workspace,bindDrive} from './drive.js'
import {horizontal,clamp,animate,release} from './motion.js'

const modes=['original','prediction','truth'],labels=['原图','预测','真值']
const bar=(items,idx,key,label)=>`<div class="tabs" role="group" aria-label="${label}">${items.map((v,i)=>`<button data-${key}="${i}" aria-pressed="${idx===i}">${v}</button>`).join('')}</div>`
const jumps=(page,items)=>`<nav class="jumps" aria-label="本页章节">${items.map(([id,title])=>`<a href="#${page}/${id}">${title}</a>`).join('')}</nav>`
const open=(type,label='放大查看')=>`<button class="text-action" data-view="${type}">${icon('zoom')}${label}</button>`
const ext=(url,label)=>`<a class="action" href="${url}" rel="noopener noreferrer" target="_blank">${label}</a>`
const intro=(n,title,subtitle,body,actions='')=>`<div class="heading">
 <div class="eyebrow">${no(n)} <i></i> ${n===0?work[n].meta:work[n].label}</div>
 <h1>${title}</h1><h2>${subtitle}</h2>${body}<div class="actions">${actions}</div></div>`
const section=(id,title,cap,body)=>`<section class="chapter" id="${id}">
 <div class="section-label"><h2>${title}</h2>${cap}</div><div class="section-body">${body}</div></section>`
const next=n=>`<a class="next-project" href="#${work[n].id}"><small>下一项作品</small><strong>${work[n].title}</strong><span>${work[n].text}</span>${icon('right')}</a>`
function comparison(s){
 const a=r.samples[s.animal],i=modes.indexOf(s.mode)
 return `<div class="compare" style="--cut:${s.split}%" data-mode="${s.mode}" role="group" aria-label="${a.name}，${labels[i]}">
 ${sample(a)}
 ${i?`<div class="after">${sample(a,s.mode)}</div><span class="tag right">${labels[i]}</span>
 <div class="handle"><i>${icon('compare')}</i></div>
 <input type="range" min="0" max="100" value="${s.split}" aria-label="原图显示比例" aria-valuetext="${s.split}% 原图">`:''}
 <span class="tag">原图</span></div>`
}
const illustration=(src,alt)=>`<img class="illustration" loading="lazy" src="${src}" alt="${alt}">`
const method=()=>illustration(r.method,r.project.title+' 结构图，冻结的 DINOv2 提取特征，经 FRMG、FMFM 和后处理得到预测掩码')
const session=()=>illustration(r.conferencePhoto,r.project.title+' 现场海报展示 · '+r.conference)
function resultRow(label,venue,training,cells){
 return `<tr${label===r.project.title?' class="ours"':''}><th scope="row">${label}<small><span>${venue}</span> <span>${training}</span></small></th>${cells}</tr>`
}
function metrics(s){
 const [name,count,rows]=r.datasets[s.dataset]
 const headers=r.metrics.map(([symbol,sub,sup,meaning,arrow])=>`<th scope="col" title="${meaning}"><i>${symbol}</i>${sub?`<sub>${sub}</sub>`:''}${sup?`<sup>${sup}</sup>`:''} ${arrow}</th>`).join('')
 function score(value,j){
   const column=rows.map(row=>row[j])
   const higher=r.metrics[j][4]==='↑'
   const rank=1+column.filter(v=>higher?v>value:v<value).length
   const tied=column.indexOf(value)!==column.lastIndexOf(value)
   const text=(tied?'并列':'')+'第 '+rank+' 名'
   const number=value.toFixed(3)
   return `<td class="score rank-${rank}" title="${text}" aria-label="${number}，${text}">${number}</td>`
 }
 return `<div class="condition">${name} · ${count.toLocaleString('en-US')} 张图像</div>
 <table class="performance" aria-label="${name} 定量对比"><thead><tr><th scope="col">方法</th>${headers}</tr></thead>
 <tbody>${rows.map((row,i)=>resultRow(...r.rows[i],row.map(score).join(''))).join('')}</tbody></table>`
}
function efficiency(){
 return `<h3>计算效率</h3><p>${r.efficiency.condition}</p>
 <table class="efficiency" aria-label="计算效率对比"><thead><tr><th scope="col">方法</th>
 <th scope="col">参数量 ↓<small>百万</small></th><th scope="col">显存 ↓<small>MB</small></th><th scope="col">帧率 ↑<small>FPS</small></th></tr></thead>
 <tbody>${r.efficiency.rows.map(([label,venue,training,...values])=>
   resultRow(label,venue,training,values.map(v=>`<td>${v.toFixed(3)}</td>`).join(''))).join('')}</tbody></table>`
}
const authors=r.authors.map(({name,corresponding})=>
 `<span>${name}${corresponding?'<sup lang="zh-CN" title="通讯作者" aria-label="通讯作者">*</sup>':''}</span>`)
function research(s){
 const current=r.samples[s.animal]
 const backboneNote=text=>`<p class="micro backbone-note">${text}</p>`
 return `<article class="reader">
 <div class="lead">
 ${intro(0,r.project.title,r.project.text,`<p class="question">${r.question}</p>
 <p class="contrib">${r.summary}</p>`,
 ext(r.url,r.project.action)+open('poster','查看海报'))}
 <figure class="lab" style="--sample-width:${current.width}px">
 <div class="lab-controls"><div class="thumbnails">${r.samples.map((a,i)=>`<button aria-label="切换至${a.name}" title="${a.name}" data-animal="${i}" aria-pressed="${s.animal===i}">${sample(a)}</button>`).join('')}</div>
 ${bar(labels,modes.indexOf(s.mode),'mode','对比图层')}<button class="expand" data-view="sample" aria-label="放大当前样本">${icon('expand')}</button></div>
 <div id="sample-frame">${comparison(s)}</div>
 <figcaption class="micro sample-caption" aria-live="polite">${hint(s)}</figcaption>
 </figure>
 </div>
 ${jumps('research',[['abstract','论文概览'],['method','方法与结构'],['results','定量结果'],['poster','现场海报']])}
 ${section('abstract','论文概览',`<a class="text-action" href="${r.url}" rel="noopener noreferrer" target="_blank">${icon('file')}CVF Open Access</a>`,`<h3 class="paper-title" lang="en">${r.title}</h3>
 <div class="authors-line" lang="en">${authors.join('')}</div>
 <p class="affiliation">${r.affiliation}</p>
 ${r.abstract.map(text=>`<p>${text}</p>`).join('')}`)}
 ${section('method','方法与结构',open('method','放大结构图'),`<button class="method-image" data-view="method" aria-label="查看完整结构图">${method()}</button>
 <div class="method-steps">${r.steps.map(([name,title,body])=>`<div><h3>${name}<span>${title}</span></h3><p>${body}</p></div>`).join('')}</div>`)}
 ${section('results','定量结果','',`<h3>分割性能</h3><p>${r.condition}</p>
 ${bar(r.datasets.map(d=>d[0]),s.dataset,'dataset','选择数据集')}
 <div id="metrics" aria-live="polite">${metrics(s)}</div>
 ${backboneNote(r.backboneNote)}
 <p class="micro">↑ 越高越好，↓ 越低越好。每列以<strong>粗体</strong>标出第一名，以<span class="rank-2">下划线</span>标出第二名，数值相同则并列。</p>
 <p class="micro metric-key">${r.metrics.map(([symbol,,,meaning])=>`<span><i>${symbol}</i> · ${meaning}</span>`).join('')}</p>
 ${efficiency()}
 ${backboneNote(r.efficiency.backboneNote)}`)}
 ${section('poster','现场海报',`<a class="text-action" href="${r.posterPdf.src}" download="${r.posterPdf.name}">${icon('file')}下载海报 PDF</a>`,`
 <button class="poster-button" data-view="session" aria-label="放大现场照片">${session()}</button>
 <div class="figline"><span>${r.conference}<small>${r.dates}</small></span>${open('poster','阅读海报')}</div>`)}
 ${next(1)}</article>`
}
function hint(s){
 const a=r.samples[s.animal]
 return `${a.name} · ${a.width} × ${a.height}　${s.mode==='original'?'选择预测或真值查看掩码':'拖动分界线比较'}`
}
function engineering(s){
 return `<article class="reader">
 <div class="lead engineering">${intro(1,work[1].title,work[1].text,
 `<p class="question">${notes.summary}</p><p class="tech">${notes.tech}</p>`,
 `<a class="action" href="#notes/experience">${icon('play')} ${work[1].action}</a><a class="text-action" href="#notes/architecture">${icon('layers')}查看架构</a>`)}
 <figure class="product"><div class="device-slot" role="img" aria-label="${notes.project.title} 网站的桌面与移动布局"></div></figure></div>
 ${jumps('notes',[['experience','网盘演示'],['architecture','系统架构'],['source','项目源码']])}
 <section class="lab-notes" id="experience">
 <div class="experience-header"><h2>网盘演示</h2><div class="notes-tools">${bar(['桌面端','移动端'],s.noteTab,'client','网页布局')}${open('client','放大界面')}</div></div>
 ${workspace(s)}
 </section>
 ${section('architecture','系统架构',open('architecture','放大架构图'),`
 ${architecture()}
 ${notes.architecture.map(text=>`<p>${text}</p>`).join('')}`)}
 ${section('source','项目源码','',`<div class="notes-source">${notes.sources.map(([title,tech,url])=>`<div><h3>${title}</h3><small>${tech}</small>
 <a class="text-action" href="${url}" target="_blank" rel="noopener noreferrer">${url.split('/').pop()} · GitHub ${icon('right')}</a></div>`).join('')}</div>`)}
 ${next(2)}</article>`
}
function preface(){
 const [first,[credit,...closing]]=book.preface
 const paragraphs=lines=>lines.map(text=>`<p>${text}</p>`).join('')
 return `<section class="chapter preface-page" id="preface">
 <div class="preface-rail"><div class="section-label">
  <h2>图书前言</h2>
  <div class="preface-originals" role="group" aria-label="前言原页">
   ${[1,2].map(n=>`<button class="original-page" data-view="page${n}" aria-label="放大前言第 ${n} 页原图">
    ${sheet(n)}<span class="text-action">${icon('zoom')}第 ${n} 页</span>
   </button>`).join('')}
  </div>
 </div></div>
 <div class="preface-text">${paragraphs(first)}</div>
 <div class="preface-text">
  <figure class="credit" id="credit">
   <p class="credit-paragraph"><strong>${credit.replace(p.name,`<mark>${p.name}</mark>`)}</strong></p>
   <figcaption>校订署名</figcaption>
  </figure>
  ${paragraphs(closing)}
  <footer>${book.signature.join('<br>')}</footer>
 </div></section>`
}
function publication(s){
 return `<article class="reader">
 <div class="lead publication-hero">
 ${intro(2,book.project.title,`${book.title}<span>（${book.edition}）</span>`,
 `<p class="question">${book.contribution}</p>
 <p class="contrib">主编　${book.editors.join('、')}</p>
 <p class="tech">${book.publisher} · ${book.year} 年</p>`,
 `<a class="action" href="#book/credit">${icon('book')}${book.project.action}</a>
 <a class="text-action" href="${book.url}" rel="noopener noreferrer" target="_blank">出版社书目 ${icon('external')}</a>`)}
 <figure class="book-show">
 <button id="book-view" data-view="page" aria-label="放大当前书页"></button>
 <figcaption>${bar(['封面','前言 1','前言 2'],s.page,'page','翻页')}${open('page','放大阅读')}</figcaption>
 </figure></div>
 ${preface()}
 ${next(0)}</article>`
}
function stats(){
 return `<div class="stats"><div>本科 GPA<strong>${p.gpa}<small> / ${p.scale}</small></strong></div>
 <div>专业排名<strong>${p.rank}<small> / ${p.cohort}</small></strong></div></div>`
}
function awards(){
 return `<ul class="awards">${record.awards.map(({year,icon:glyph,title,result,detail})=>`<li>
  <time datetime="${year}">${year}</time>${icon(glyph)}
  <div><strong>${title}${result?`<em>${result}</em>`:''}</strong>${detail?`<small>${detail}</small>`:''}</div>
 </li>`).join('')}</ul>`
}
function courses(){
 return `<div class="course-list">${record.coursework.map(group=>`<div class="course-group">
  <h3>${group.name}</h3>
  <ul class="courses">${group.courses.map(([name,score])=>`<li><span>${name}</span><b>${score}</b></li>`).join('')}</ul>
 </div>`).join('')}</div>`
}
function academic(){
 return `<article class="reader academic-reader">
 <div class="academic-lead"><div class="heading"><div class="eyebrow">${p.years}<i></i>${p.degree}</div>
 <h1>学业与荣誉</h1><p>${p.university} · ${p.major}</p></div>${stats()}</div>
 ${section('courses','本科成绩','<p class="micro">部分课程 · 百分制</p>',courses())}
 ${section('awards','荣誉奖项','',awards())}
 </article>`
}
function resume(){
 const external=(url,title)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${title}${icon('external')}</a>`
 const highlights=items=>`<ul class="cv-project">${items.map(text=>`<li><p>${text}</p></li>`).join('')}</ul>`
 const repos=notes.sources.map(([side,,url])=>external(url,side)).join('')
 return `<article class="cv">
 <header><div><h1>${p.name}<span lang="en">${p.englishName}</span></h1>
 <a class="text-action cv-download" href="${p.resume}" download="个人简历.pdf">${icon('download')}下载 PDF</a></div>
 <address class="contacts">${contactLinks(p)}</address></header>
 <h2>教育背景</h2>
 <div class="edu"><strong>${p.university}</strong><span>${p.major} · ${p.degree}</span><time>${p.years}</time></div>
 <p class="cv-metrics"><span>GPA　<b>${p.gpa}</b> / ${p.scale}</span><span>专业排名　<b>${p.rank}</b> / ${p.cohort}</span></p>
 ${courses()}
 <h2>学术论文<small>${r.project.meta}</small></h2>
 <h3 lang="en">${external(r.url,r.title)}</h3>
 <p class="authors-line" lang="en">${authors.join(', ')}</p>
 ${highlights(r.resumeHighlights)}
 <h2>项目经历</h2>
 <div class="cv-title"><h3>${notes.project.title} ${notes.project.text}</h3><div class="cv-sources">${repos}</div></div>
 <p class="cv-tech">${notes.tech}</p>
 ${highlights(notes.resumeHighlights)}
 <h2>教材校订<small>${book.project.meta}</small></h2>
 <h3>${external(book.url,'《'+book.project.text+'》')}</h3>
 <p>${book.resumeContribution}</p>
 <h2>荣誉奖项</h2>${awards()}</article>`
}
export const render=(page,s)=>({research,notes:engineering,book:publication,academic,resume})[page](s)
export function preview(type,s){
 if(type==='sample'){
   const a=r.samples[s.animal]
   return `<div class="sample-preview">${sample(a,s.mode)}<p>${a.name} · ${labels[modes.indexOf(s.mode)]}</p>
   ${s.mode==='original'?'':sample(a,s.mode,labels[modes.indexOf(s.mode)]+'掩码')}</div>`
 }
 if(type==='poster')return illustration(r.poster,r.project.title+' 论文海报 · '+r.conference)
 if(type==='session')return session()
 if(type==='method')return method()
 if(type==='client')return `<div class="drive-preview ${s.noteTab?'compact':''}">${client(s,true)}</div>`
 if(type==='architecture')return architecture()
 if(type.startsWith('page'))return `<div class="page-sheet">${sheet(Number(type.slice(4)||s.page))}</div>`
}
function select(key,i){
 $$('[data-'+key+']').forEach(b=>b.setAttribute('aria-pressed',Number(b.getAttribute('data-'+key))===i))
}
function setupCompare(s){
 const range=$('#sample-frame > .compare input')
 if(!range)return
 const area=range.parentElement
 function move(value){
   s.split=Math.round(Math.min(100,Math.max(0,value)))
   area.style.setProperty('--cut',s.split+'%')
   range.value=s.split
   range.setAttribute('aria-valuetext',s.split+'% 原图')
 }
 range.oninput=()=>{area.parentElement.classList.remove('arrived');move(range.value)}
 range.onpointerdown=e=>{
   area.parentElement.classList.remove("arrived")
   if(e.button!==0)return
   range.setPointerCapture(e.pointerId)
   const box=range.getBoundingClientRect()
   const place=e=>move((e.clientX-box.left)/box.width*100)
   place(e);range.onpointermove=place
 }
 range.onlostpointercapture=()=>range.onpointermove=null
}
function wipe(parent,html,dir,kind='panel'){
 const previous=parent.firstElementChild
 parent.replaceChildren()
 parent.insertAdjacentHTML('afterbegin',html)
 const fresh=parent.firstElementChild
 if(!previous||motion.matches)return
 previous.getAnimations().forEach(animation=>animation.cancel())
 previous.inert=true
 previous.classList.add('departing')
 previous.setAttribute('aria-hidden','true')
 parent.append(previous)
 const edge=dir>0?'0 100% 0 0':'0 0 0 100%'
 const a=animate(fresh,[{clipPath:'inset('+edge+')'},{clipPath:'inset(0 0 0 0)'}],kind==='sample'?395:360)
 a.onfinish=a.oncancel=()=>previous.remove()
}
function setupBook(s,stage){
 const view=$('#book-view')
 let start,progress,drag=false,origin,rect
 function setPage(n){
   s.page=clamp(n,0,2);select('page',s.page)
   stage.turn.goal=s.page;stage.corner.goal=0
   view.setAttribute('aria-label','放大'+(['封面','前言第 1 页','前言第 2 页'][s.page]))
   stage.wake()
 }
 horizontal(view,{
   start(){
     drag=true;start=progress=stage.turn.value;origin=Math.round(start)
     stage.turn.set(start);stage.corner.goal=0
   },
   move(dx){
     progress=clamp(start+dx*1.82,Math.max(0,origin-1),Math.min(2,origin+1))
     if(!motion.matches)stage.turn.set(progress)
     select('page',Math.round(progress))
     stage.wake()
   },
   end(v,abort){
     drag=false
     stage.turn.speed=clamp(v,-2.5,2.5)
     setPage(abort?origin:release(origin,progress,v))
   }
 })
 view.onpointerenter=()=>{rect=view.getBoundingClientRect()}
 view.onpointermove=e=>{
   if(!rect||drag||e.pointerType!=='mouse'||motion.matches)return
   const u=(e.clientX-rect.left)/rect.width,v=(e.clientY-rect.top)/rect.height
   stage.corner.goal=s.page<2?clamp((u-.64)*5)*clamp((v-.55)*3):0
   stage.wake()
 }
 view.onpointerleave=()=>{stage.corner.goal=0;stage.wake()}
 view.onkeydown=e=>{
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();setPage(s.page+(e.key==='ArrowRight'?1:-1))}
 }
 setPage(s.page)
 return setPage
}
export function bind(page,s,stage){
 if(page==='notes')return bindDrive(s)
 if(page==='research')setupCompare(s)
 const changePage=page==='book'?setupBook(s,stage):null
 function interact(e){
   const btn=e.target.closest('button')
   if(!btn)return
   const d=btn.dataset
   if('animal'in d||'mode'in d){
     const animal='animal'in d
     const old=animal?s.animal:modes.indexOf(s.mode),next=animal?+d.animal:+d.mode
     if(next===old)return
     if(animal){s.animal=next;select('animal',next)}
     else{s.mode=modes[next];select('mode',next)}
     if(s.split===100||s.split===0)s.split=48
     const frame=$('#sample-frame')
     frame.classList.remove('arrived')
     if(animal){
       frame.parentElement.style.setProperty('--sample-width',r.samples[next].width+'px')
       frame.innerHTML=comparison(s)
       animate(frame,[{opacity:.55},{opacity:1}],220)
     }else wipe(frame,comparison(s),next-old,'sample')
     setupCompare(s)
     $('.sample-caption').textContent=hint(s)
   }else if('dataset'in d){
     if(s.dataset===+d.dataset)return
     s.dataset=+d.dataset;select('dataset',s.dataset)
     $('#metrics').innerHTML=metrics(s)
     $$('#metrics tbody tr').forEach((row,i)=>animate(row,[{opacity:.25,transform:'translateY(6px)'},{opacity:1,transform:'none'}],275,{delay:i*38,fill:'backwards'}))
   }else if('page'in d)changePage(+d.page)
 }
 const main=$('main')
 main.addEventListener('click',interact)
 return ()=>main.removeEventListener('click',interact)
}
