import {$,$$,motion,touch} from './ui.js'
import {spring,wrap,clamp,smooth,indexOf} from './motion.js'
import {prism} from './prism.js'
import {hardware,volume,project} from './objects.js'
import {binding} from './binding.js'

export function theatre(state){
 const viewport=document.createElement('div')
 viewport.id='space';viewport.setAttribute('aria-hidden','true')
 viewport.innerHTML=`<div id="carrier">
  <div class="piece specimen"><div class="prism"></div></div>
  <div class="piece computer">${hardware()}</div>
  <div class="piece publication">${volume()}</div>
 </div>`
 document.body.append(viewport)
 const carrier=$('#carrier'),objects=$$('.piece',carrier)
 const disposeProjection=project(carrier)
 const spin=spring(0,13),focus=spring(0,11),turn=spring(0,11),corner=spring(0,18)
 const x=spring(0,12),y=spring(0,12),lift=spring(0,10)
 const left=spring(0,12,.035),top=spring(0,12,.035),size=spring(0,12,.035)
 const springs=[spin,focus,turn,corner,x,y,lift,left,top,size]
 const notebook=$('.notebook',viewport),phone=$('.handset',viewport)
 const drawBook=binding($('.volume',viewport))
 let slot=null,page='',frame=0,last=0,paused=false
 let visible=true,waiting=false
 const prepared=new Set()
 const drawGlass=prism($('.prism',viewport))
 const touchHome=()=>page==='home'&&touch.matches
 function prepareSlide(i){
   if(prepared.has(i))return
   const pose={x:0,y:0,lift:0,offset:0,speed:0,focus:0}
   if(i===0){
     drawGlass({...pose,animal:state.animal})
   }else if(i===1){
     for(const device of [notebook,phone]){
       device.style.transform='none'
       device.style.removeProperty('--reflection')
     }
   }else{
     drawBook({...pose,turning:0,corner:0})
   }
   prepared.add(i)
 }
 function wake(){
   if(!frame&&!document.hidden&&slot&&visible&&!paused)frame=requestAnimationFrame(tick)
 }
 function tick(now){
   frame=0
   const elapsed=last&&now>last?now-last:16.67
   const dt=clamp(elapsed/1000,.001,1)
   let moving=false
   for(const p of springs)if(p.step(dt,motion.matches))moving=true
   draw()
   last=moving?now:0
   if(moving)wake()
 }
 function go(index,delta){
   const direction=delta??wrap(index-indexOf(spin.goal))
   const goal=spin.goal+direction
   spin.goal=Math.abs(goal-spin.value)>2.05?spin.value+wrap(index-spin.value):goal
   spin.goal=Math.round(spin.goal)
   spin.frequency=[12.8,11.6,12.1][index]+Math.min(4,Math.max(0,Math.abs(spin.goal-spin.value)-1)*5)
   if(motion.matches)spin.set(spin.goal)
   wake()
 }
 function draw(){
   if(!slot)return
   const z=clamp(focus.value)
   const width=size.value
   const arc=Math.sin(z*Math.PI)
   const carousel=touchHome()&&z===0&&turn.value===0
   const modelScale=carousel ? .5 : 1
   const origin=carousel?top.goal-size.goal/2:0
   viewport.classList.toggle('carousel',carousel)
   carrier.style.transform=`translate3d(${left.value-width/2}px,${top.value-width/2-width*.018*arc-origin}px,0) scale(${width/(900*modelScale)})`

   for(let i=0;i<3;i++){
     const el=objects[i],d=wrap(i-spin.value),a=Math.abs(d)
     if(a>=.965){
       el.hidden=!carousel
       if(carousel)el.style.opacity='0'
       continue
     }
     const travel=.53*a+.47*smooth(a)
     const shift=Math.sign(d)*.465*travel
     const scale=(1-travel*.96)*(1+arc*.028)
     const speed=clamp(spin.speed,-4,4)
     const depth=1-smooth(a,.01,.64)
     const detail=z*depth
     const roll=([5,3,7][i])*d+speed*.46
     const yaw=-d*[26,28,21][i]
     const dx=shift*100
     const dy=travel*1.5-Math.sin(travel*Math.PI)*4.7+speed*1.05*d
     el.hidden=false
     el.style.transform=`translate3d(${dx}%,${dy}%,0) perspective(${1700*modelScale}px) scale(${scale}) rotateY(${yaw}deg) rotateZ(${roll}deg)`
     el.style.zIndex=String(carousel?Math.round(1-a):10-Math.round(a*8))
     el.style.opacity=a<.706?'1':String(1-smooth(a,.706,.965))
     if(carousel){prepareSlide(i);continue}
     if(i===0){
       const target=page==='research'
       const complete=target&&(!waiting||(detail>.998&&Math.abs(width-size.goal)<.5&&Math.abs(left.value-left.goal)<.5&&Math.abs(top.value-top.goal)<.5))
       el.hidden=complete
       if(!complete){
         const ready=drawGlass({animal:state.animal,x:x.value,y:y.value,lift:lift.value,offset:d,speed,focus:detail})
         if(target&&!ready)el.hidden=true
       }
       if(target)reveal(el.hidden)
     }else if(i===1&&notebook){
       const turn=clamp(speed*.72+d*1.8,-1.9,1.9)
       notebook.style.transform=`perspective(1740px) rotateX(${-y.value*3}deg) rotateY(${x.value*5.5-turn*3}deg) translateY(${turn*1.1}%)`
       notebook.style.setProperty('--reflection',`${52-x.value*24+turn*39-arc*49}%`)
       phone.style.transform=`perspective(1100px) translate3d(${x.value*3-Math.abs(turn)*9-travel*13-detail*8-arc*5}%,${y.value*2.5+travel*10-arc*4}%,${lift.value*18}px) rotateY(${x.value*8+turn*7}deg) rotateZ(${turn*1.7}deg)`
       phone.style.setProperty('--reflection',`${54+x.value*34+turn*28+arc*39}%`)
     }else if(i===2){
       drawBook({offset:d,speed,x:x.value,y:y.value,lift:lift.value,focus:detail,turning:turn.value,corner:corner.value})
     }
   }
 }
 function reveal(show){
   if(!waiting||!show)return
   waiting=false
   slot.classList.remove('in-flight')
   slot.classList.add('arrived')
 }
 function measure(instant){
   if(!slot)return
   const r=slot.getBoundingClientRect()
   const compact=r.width<470
   const w=page==='research'?Math.max(r.width,r.height/.91):r.width*(page==='book'?(compact ? .98 : .94):1)
   const values=[r.left+r.width/2+scrollX,r.top+r.height/2+scrollY,w]
   ;[left,top,size].forEach((s,i)=>{if(instant)s.set(values[i]);else s.goal=values[i]})
   if(touchHome()){
     viewport.style.setProperty('--stage-top',values[1]-w/2+'px')
     viewport.style.setProperty('--stage-height',w+'px')
     prepared.clear()
   }
   return r
 }
 function layout(){
   if(!slot)return
   measure(!last);wake()
 }
 const resize=new ResizeObserver(layout)
 window.addEventListener('resize',layout,{passive:true})
 document.fonts?.addEventListener('loadingdone',layout)
 const observer=new IntersectionObserver(([entry])=>{
   if(entry.target!==slot)return
   visible=entry.isIntersecting
   if(visible)wake()
   else{for(const p of springs)p.set(p.goal);draw();last=0}
 },{rootMargin:'100px'})
 function neutral(){
   x.goal=0;y.goal=0;lift.goal=0;corner.goal=0;wake()
 }
 function mount(route,prevY,animate){
   const old=slot
   observer.disconnect();resize.disconnect()
   page=route
   const selector={home:'.showcase',research:'#sample-frame',notes:'.device-slot',book:'#book-view'}[page]
   slot=selector?$(selector):null
   visible=true;waiting=false
   viewport.hidden=!slot
   if(!slot){
     cancelAnimationFrame(frame);last=frame=0
     return
   }
   top.value+=scrollY-prevY
   const oldY=top.value-scrollY
   const r=measure(false)
   const shared=!!old&&animate&&!motion.matches&&oldY>-size.value*.23&&oldY<innerHeight+size.value*.23&&r.bottom>0&&r.top<innerHeight
   const detail=page==='home'?0:1
   const desired=page==='book'?state.page:0
   focus.goal=detail;turn.goal=desired
   go(state.index)
   neutral()
   if(shared&&!last)last=performance.now()
   if(!shared){
     for(const p of springs)p.set(p.goal)
     last=0
   }
   if(shared&&page==='research'){
     waiting=true;slot.classList.add('in-flight')
   }
   if(!shared)draw()
   observer.observe(slot);resize.observe(slot)
   wake()
 }
 function aim(u,v,on=true){
   if(motion.matches)return
   x.goal=clamp(u,-1,1);y.goal=clamp(v,-1,1);lift.goal=on?1:0;wake()
 }
 function visibility(){
   last=0
   if(document.hidden){cancelAnimationFrame(frame);frame=0}
   else{prepared.clear();wake()}
 }
 const prefs=()=>{neutral();wake()}
 document.addEventListener('visibilitychange',visibility)
 touch.addEventListener('change',layout)
 motion.addEventListener('change',prefs)
 return {
   mount,aim,neutral,go,spin,turn,corner,wake,
   pause(value){
     paused=value;last=0
     if(value){cancelAnimationFrame(frame);frame=0}
     else wake()
   },
   dispose(){
     resize.disconnect();observer.disconnect();disposeProjection()
     window.removeEventListener('resize',layout)
     touch.removeEventListener('change',layout)
     document.fonts?.removeEventListener('loadingdone',layout)
     cancelAnimationFrame(frame);motion.removeEventListener('change',prefs)
     document.removeEventListener('visibilitychange',visibility);viewport.remove()
   }
 }
}
