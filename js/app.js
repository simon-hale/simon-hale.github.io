import {profile as p,work,privacy,research} from './data.js'
import {$,$$,icon,motion} from './ui.js'
import {home,wireHome} from './home.js'
import {project} from './objects.js'
import {render,bind,preview} from './reader.js'
import {syncDriveTheme} from './drive.js'
import {theatre} from './stage.js'
import {animate,clamp} from './motion.js'

const root=$('#root'),dialog=$('#viewer')
const author=document.createElement('meta')
author.name='author'
author.content=`${p.name} / ${p.englishName}`
document.head.append(author)
const description=$('meta[name="description"]')
description.content=`${p.name}，${p.university}${p.major}专业。${description.content}`
for(const meta of $$('meta[property="og:title"],meta[property="og:description"]')){
 meta.content=`${p.name} · ${meta.content}`
}
const state={index:0,animal:0,mode:'prediction',split:48,dataset:0,noteTab:matchMedia('(max-width: 760px)').matches?1:0,page:0}
const nav=[...work.map(w=>[w.id,w.title]),['academic','本科成绩'],['academic/awards','荣誉奖项']]
const routes=['home',...work.map(w=>w.id),'academic','resume']
const stage=theatre(state)
const views=new Map()
let key=history.state?.key||0,sequence=key,homeY=0
let active='',clean=()=>{}, previousFocus
const privacyButton='<button class="text-action" data-privacy>隐私声明</button>'
const systemTheme=matchMedia('(prefers-color-scheme: dark)')
const themeKey='portfolio-theme'
let manual=false
try{manual=['dark','light'].includes(localStorage.getItem(themeKey))}catch{}
function updateThemeButton(){
 const dark=document.documentElement.dataset.theme==='dark'
 const button=$('[data-theme-toggle]')
 button.title=dark?'切换至浅色模式':'切换至深色模式'
 button.setAttribute('aria-label',button.title)
 button.innerHTML=icon(dark?'light':'moon')
}
function applyTheme(dark){
 const theme=dark?'dark':'light'
 document.documentElement.dataset.theme=theme
 $('meta[name="theme-color"]').content=dark?'#0d1524':'#f4f7fc'
 updateThemeButton()
 syncDriveTheme(state,dark)
}
systemTheme.addEventListener('change',e=>{
 if(!manual)applyTheme(e.matches)
})
function links(home=false){
 return (home?[['home','首页'],...nav.slice(-2)]:nav).map(([path,label])=>{
   const current=path===active||(path==='academic'?active==='academic/courses':active.startsWith(path+'/'))
   return `<a href="#${path}"${current?' class="selected" aria-current="page"':''}>${label}</a>`
 }).join('')
}
function header(page){
 const isHome=page==='home'
 return `<header class="sitebar"><div class="topline">
 <a href="#home" class="brand" aria-label="${p.name}，返回首页">${!isHome?icon('left'):''}<span lang="en">${p.englishName}</span></a>
 <nav class="topnav" aria-label="主导航">${links(isHome)}</nav>
 <div class="tools"><button class="theme-toggle" data-theme-toggle></button>${page==='resume'?`<button class="resume-link glass" data-print>${icon('print')}打印简历</button>`:`<a href="#resume" class="resume-link glass">${icon('file')}一页简历</a>`}
 <button class="menu-button" data-menu aria-label="打开导航">${icon('menu')}</button></div></div></header>`
}
function footer(page){
 return `<footer class="page-footer"><a href="#home">${icon('home')}返回首页</a>${privacyButton}<a href="#${page}">回到顶部</a></footer>`
}
let closing=false,opener,dialogAnimation
function endViewer(){
 closing=false
 dialogAnimation?.cancel()
 dialog.close()
 dialog.className=''
 dialog.innerHTML=''
 document.documentElement.style.overflow=''
 document.documentElement.classList.remove('locked')
 stage.pause(false)
 if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true})
}
function dismiss(immediate=false){
 if(!dialog.open)return
 if(motion.matches||immediate){endViewer();return}
 if(closing)return
 closing=true;dialog.classList.add('closing')
 const frame=getComputedStyle(dialog)
 const exit=animate(dialog,[{transform:frame.transform,opacity:frame.opacity},{transform:opener,opacity:.04}],225,{fill:'forwards',easing:'cubic-bezier(.4,0,.55,1)'})
 dialogAnimation?.cancel();dialogAnimation=exit;exit.onfinish=endViewer
}
dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss()})
function openViewer(type,origin=document.activeElement){
 const info=type==='privacy',menu=type==='menu'
 const pageIndex=type.startsWith('page')?Number(type.slice(4)||state.page):null
 const title=pageIndex!==null?['教材封面','前言第 1 页','前言第 2 页'][pageIndex]:{client:'网盘界面',architecture:'系统架构',sample:'样本对比',poster:'论文海报',method:'方法与结构',session:'现场照片'}[type]
 const contents=menu?`<div class="menu-list"><h2>导航</h2><a href="#home">首页</a>${links()}<a href="#resume">一页简历</a>${privacyButton}</div>`:
 type==='privacy'?`<div class="info-content"><h2>隐私声明</h2>${privacy.map(text=>`<p>${text}</p>`).join('')}</div>`:
 preview(type,state)
 if(!contents)return
 dialog.setAttribute('aria-label',menu?'导航':info?'隐私声明':title||'材料预览')
 if(!dialog.open)previousFocus=document.activeElement
 const src=origin?.getBoundingClientRect()
 stage.pause(true);closing=false;dialogAnimation?.cancel()
 dialog.className=menu?'menu':info?'info':'preview'
 if(type==='sample')dialog.style.setProperty('--photo-width',research.samples[state.animal].width+'px')
 dialog.innerHTML=`<div class="viewer-bar"><strong>${menu||info?'':title||'材料预览'}</strong>
 ${menu||info?'':`<button data-size="-1" aria-label="缩小">${icon('minus')}</button><button data-size="0" class="percent" aria-label="还原大小">100%</button><button data-size="1" aria-label="放大">${icon('plus')}</button>`}
 <button data-close aria-label="关闭">${icon('close')}</button></div>
 <div class="scroll-area"><div class="zoom-area">${contents}</div></div>`
 if(!dialog.open)dialog.showModal()
 document.documentElement.style.overflow=innerWidth>960?'':'hidden'
 if(innerWidth>960)document.documentElement.classList.add('locked')
 const dest=dialog.getBoundingClientRect()
 const dx=src?src.x+src.width/2-dest.x-dest.width/2:0
 const dy=src?src.y+src.height/2-dest.y-dest.height/2:0
 const scale=menu ? .86 : clamp((src?.width||0)/dest.width,.64,.92)
 opener=`translate3d(${dx*(menu ? .28 : .45)}px,${dy*(menu ? .35 : .45)}px,0) scale(${scale})`
 dialogAnimation=animate(dialog,[{opacity:.1,transform:opener},{opacity:1,transform:'none'}],menu?370:410)
 let zoom=100
 $$('[data-size]',dialog).forEach(button=>button.onclick=()=>{
   const n=+button.dataset.size, area=$('.scroll-area',dialog)
   const zoomArea=$('.zoom-area',dialog)
   const before=zoomArea.getBoundingClientRect()
   const keepTop=pageIndex!==null&&area.scrollTop===0
   const x=(area.scrollLeft+area.clientWidth/2)/area.scrollWidth,y=(area.scrollTop+area.clientHeight/2)/area.scrollHeight
   zoom=n?Math.max(75,Math.min(type==='poster'?1200:400,zoom+n*(type==='poster'?75:25))):100
   $('.zoom-area',dialog).style.width=zoom+'%'
   $('.percent',dialog).textContent=zoom+'%'
   area.scrollLeft=x*area.scrollWidth-area.clientWidth/2;area.scrollTop=keepTop?0:y*area.scrollHeight-area.clientHeight/2
   zoomArea.getAnimations().forEach(a=>a.cancel())
   const after=zoomArea.getBoundingClientRect()
   animate(zoomArea,[{transform:`translate(${before.x-after.x}px,${before.y-after.y}px) scale(${before.width/after.width})`},{transform:'none'}],240)
 })
 $('[data-close]',dialog).focus({preventScroll:true})
}
function underline(previous){
 const selected=$('.topnav .selected')
 if(!selected)return
 const el=document.createElement('i')
 el.className='nav-line';selected.append(el)
 if(previous?.width){
   const box=el.getBoundingClientRect()
   animate(el,[{transform:`translateX(${previous.left-box.left}px) scaleX(1.4)`},{transform:'none'}],420)
 }
}
function entrance(page){
 if(motion.matches)return
 const groups=page==='home'?['.intro','.index','.stage-controls','.colophon']:
   ['.eyebrow','.heading h1','.heading h2','.question','.contrib','.actions','.jumps','.cv header','.cv h2','.stats>div','.courses','.awards']
 $$(groups.join(',')).forEach((el,i)=>{
   animate(el,[{transform:'translateY(11px)',opacity:.12},{transform:'none',opacity:1}],440,{delay:Math.min(i*32,150),fill:'backwards'})
 })
}
function show(path,y,animatePage=false,restore=false){
 const [part,id]=path.split('/')
 const page=routes.includes(part)?part:'home'
 const prev=active.split('/')[0]
 const prevY=scrollY
 const marker=$('.nav-line')?.getBoundingClientRect()
 if(dialog.open)dismiss(true)
 const changed=prev!==page||restore
 if(changed){
   clean();active=path
   const i=work.findIndex(w=>w.id===page)
   if(i>=0)state.index=i
   document.body.className=page
   const label=i>=0?work[i].title+' · '+(i===0?work[i].meta:work[i].text):{resume:'个人简历',academic:'学业与荣誉',home:'个人学术主页'}[page]
   document.title=p.name+' · '+label
   root.innerHTML=header(page)+`<main tabindex="-1">${page==='home'?home(state.index):render(page,state)+footer(page)}</main>`
   updateThemeButton()
   const dispose=page==='home'?wireHome(state,stage):bind(page,state,stage)
   const disconnect=project(root)
   clean=()=>{dispose?.();disconnect()}
   $('main').focus({preventScroll:true})
 }else{
   active=path;$('.topnav').innerHTML=links(page==='home')
 }
 underline(marker)
 if(y!=null)scrollTo({top:y,behavior:'instant'})
 else if(id&&document.getElementById(id))document.getElementById(id).scrollIntoView({behavior:!changed&&animatePage&&!motion.matches?'smooth':'instant'})
 else scrollTo({top:page==='home'?homeY:0,behavior:'instant'})
 if(changed){
   stage.mount(page,prevY,animatePage)
   if(animatePage)entrance(page)
 }
}
history.scrollRestoration='manual'
history.replaceState({key},'')
function remember(){
 if(active==='home')homeY=scrollY
 views.set(key,{y:scrollY,view:{...state}})
 if(views.size>80)views.delete(views.keys().next().value)
}
document.addEventListener('click',e=>{
 if(e.defaultPrevented)return
 if(e.target.closest('[data-theme-toggle]')){
   manual=true
   applyTheme(document.documentElement.dataset.theme!=='dark')
   try{localStorage.setItem(themeKey,document.documentElement.dataset.theme)}catch{}
   return
 }
 if(e.target===dialog||e.target.closest('[data-close]')){dismiss();return}
 if(e.target.closest('[data-privacy]'))return openViewer('privacy',e.target.closest('button'))
 if(e.target.closest('[data-menu]'))return openViewer('menu',e.target.closest('button'))
 if(e.target.closest('[data-print]'))return window.print()
 const previewLink=e.target.closest('[data-view]')
 if(previewLink){
   const facing=previewLink.id==='book-view'&&state.page===2&&e.detail&&e.clientX<previewLink.getBoundingClientRect().left+previewLink.clientWidth/2
   return openViewer(facing?'page1':previewLink.dataset.view,previewLink)
 }
 const link=e.target.closest('a[href^="#"]')
 if(!link||e.button!==0||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return
 e.preventDefault()
 const dest=link.getAttribute('href').slice(1)
 if(dest!==active){
   remember();key=++sequence
   history.pushState({key},'','#'+dest)
 }
 show(dest,null,true)
})
document.addEventListener('pointermove',e=>{
 const glass=e.target.closest('.glass')
 if(!glass||motion.matches)return
 const r=glass.getBoundingClientRect()
 glass.style.setProperty('--light-angle',Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)+'rad')
},{passive:true})
window.addEventListener('popstate',e=>{
 remember()
 key=e.state?.key??++sequence
 const cached=views.get(key)
 const path=location.hash.slice(1)||'home'
 const backHome=path==='home'
 const focusIndex=work.findIndex(w=>w.id===active.split('/')[0])
 if(!backHome&&cached)Object.assign(state,cached.view)
 if(backHome&&focusIndex>=0)state.index=focusIndex
 show(path,cached?.y,true,true)
})
window.addEventListener('pagehide',e=>{
 if(!e.persisted){clean();stage.dispose()}
})
show(location.hash.slice(1)||'home')
