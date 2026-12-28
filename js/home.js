import {work,profile as p} from './data.js'
import {$,$$,icon,no,motion,touch,contactLinks} from './ui.js'
import {horizontal,indexOf,release,clamp,animate} from './motion.js'

export function home(index){
 return `<div class="exhibition" data-index="${index}">
   <div class="intro">
    <h1>${p.name}<span aria-hidden="true">.</span></h1>
    <p><span>${p.university}</span><i></i><span>${p.major}</span></p>
    <div class="metric-line"><a class="figures" href="#academic"><span>GPA <b>${p.gpa}</b> / ${p.scale}</span><i></i><span>专业排名 <b>${p.rank}</b> / ${p.cohort}</span></a></div>
   </div>
   <nav class="index" aria-label="项目索引"><i class="index-rule" aria-hidden="true"></i>
   ${work.map((item,i)=>`<a href="#${item.id}" data-project="${i}" class="${i===index?'current':''}"><span class="ordinal">${no(i)}</span><strong>${item.title}</strong><span class="kind">${item.short}</span>${icon('right')}</a>`).join('')}
   </nav>
   <section class="stage" aria-label="作品预览" aria-roledescription="轮播">
   <a href="#${work[index].id}" class="showcase" aria-label="打开 ${work[index].title}" draggable="false"></a>
   <div class="stage-controls">
     <button class="glass round" data-shift="-1" aria-label="上一件作品">${icon('left')}</button>
     <a class="caption" href="#${work[index].id}" aria-live="polite">${work[index].meta}</a>
     <button class="glass round" data-shift="1" aria-label="下一件作品">${icon('right')}</button>
   </div></section>
   <footer class="colophon"><address class="contacts">${contactLinks(p)}</address><button data-privacy>隐私声明</button></footer>
 </div>`
}
export function wireHome(state,stage){
 const area=$('.showcase'), links=$$('.index a'),base=$('.exhibition'),caption=$('.caption')
 let timer,drag=false,origin,start,bounds
 const cancel=()=>clearTimeout(timer)
 function select(i,delta,move=true){
   cancel()
   const changed=state.index!==i
   state.index=i;base.dataset.index=i
   links.forEach((el,n)=>el.classList.toggle('current',n===i))
   area.href=caption.href='#'+work[i].id
   area.setAttribute('aria-label','打开 '+work[i].title)
   if(changed)caption.textContent=work[i].meta
   if(changed&&!touch.matches){
     caption.getAnimations().forEach(a=>a.cancel())
     animate(caption,[{transform:`translateY(${(delta||1)*5}px)`,opacity:.67},{transform:'none',opacity:1}],230)
   }
   if(move)stage.go(i,delta)
 }
 const step=n=>select(indexOf(state.index+n),n)
 links.forEach((a,i)=>{
   a.onpointerenter=e=>{
     if(e.pointerType==='mouse'&&!drag&&i!==state.index){
       cancel();timer=setTimeout(()=>select(i),105)
     }
   }
   a.onpointerleave=cancel
   a.onfocus=()=>{if(a.matches(':focus-visible'))select(i)}
   a.onclick=e=>{if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey)select(i)}
 })
 $$('[data-shift]').forEach(b=>b.onclick=()=>step(+b.dataset.shift))
 area.onpointerenter=()=>{bounds=area.getBoundingClientRect()}
 area.onpointermove=e=>{
   if(!drag&&e.pointerType==='mouse'&&!e.buttons&&bounds)
     stage.aim(2*(e.clientX-bounds.left)/bounds.width-1,2*(e.clientY-bounds.top)/bounds.height-1)
 }
 area.onpointerleave=stage.neutral
 horizontal(area,{
   start(){
     drag=true;cancel();stage.neutral();start=stage.spin.value;origin=Math.round(start)
     stage.spin.set(start)
   },
   move(distance){
     const v=start+distance*1.14
     const progress=clamp(v,origin-1,origin+1)
     if(!motion.matches){stage.spin.set(progress);stage.wake()}
     if(indexOf(progress)!==state.index)select(indexOf(progress),0,false)
   },
   end(v,abort){
     drag=false
     const pos=motion.matches?origin+((state.index-indexOf(origin)+4)%3-1):stage.spin.value
     const goal=abort?origin:release(origin,pos,v)
     stage.spin.speed=clamp(v,-3.5,3.5);stage.spin.goal=goal;select(indexOf(goal),0)
     if(motion.matches)stage.spin.set(goal)
   }
 })
 function key(e){
   if($('dialog[open]')||e.altKey||e.ctrlKey||e.metaKey||drag)return
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
     e.preventDefault();step(e.key==='ArrowRight'?1:-1)
   }
 }
 window.addEventListener('keydown',key)
 return ()=>{cancel();window.removeEventListener('keydown',key)}
}
