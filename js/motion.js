import {motion} from './ui.js'
export const clamp=(v,min=0,max=1)=>Math.max(min,Math.min(max,v))
export const mix=(a,b,t)=>a+(b-a)*t
export function smooth(v,from=0,to=1){
 const t=clamp((v-from)/(to-from))
 return t*t*(3-2*t)
}
export const wrap=(x,n=3)=>x-n*Math.floor(x/n+.5)
export const indexOf=x=>((Math.round(x)%3)+3)%3

export function spring(initial=0,frequency=14,epsilon=.00045){
 return {
   value:initial,goal:initial,speed:0,frequency,
   set(v){this.value=this.goal=v;this.speed=0},
   step(dt,instant=false){
     const x=this.value-this.goal,v=this.speed,k=this.frequency
     if(!x&&!v)return false
     const c=v+k*x, e=Math.exp(-k*dt)
     this.value=this.goal+(x+c*dt)*e
     this.speed=(v-k*c*dt)*e
     if(instant||(Math.abs(this.value-this.goal)<epsilon&&Math.abs(this.speed)<epsilon*k)){
       this.set(this.goal);return false
     }
     return true
   }
 }
}
export function animate(el,frames,duration=350,extra={}){
 if(!el||motion.matches)return
 return el.animate(frames,{duration,easing:'cubic-bezier(.22,.7,.25,1)',...extra})
}
export function horizontal(el,handlers){
 let sample=null,suppress=false
 const down=e=>{
   if(!e.isPrimary||e.button!==0)return
   suppress=false
   sample={id:e.pointerId,start:e.clientX,y:e.clientY,last:e.clientX,t:e.timeStamp,v:0,w:el.getBoundingClientRect().width,locked:false}
 }
 const move=e=>{
   const s=sample
   if(!s||s.id!==e.pointerId)return
   if(e.pointerType==='mouse'&&!e.buttons&&!s.locked){sample=null;return}
   const dx=e.clientX-s.start,dy=e.clientY-s.y
   if(!s.locked){
     if(Math.max(Math.abs(dx),Math.abs(dy))<6)return
     if(Math.abs(dy)>Math.abs(dx)*.86){sample=null;return}
     s.locked=suppress=true
     el.setPointerCapture(e.pointerId)
     handlers.start()
   }
   const dt=Math.max(1,e.timeStamp-s.t)
   const v=(s.last-e.clientX)*1000/(s.w*dt)
   s.v=mix(s.v,clamp(v,-6,6),Math.min(.85,dt/28))
   s.last=e.clientX;s.t=e.timeStamp
   handlers.move(-dx/s.w)
 }
 const end=e=>{
   if(!sample||e.pointerId!==sample.id)return
   const s=sample;sample=null
   if(!s.locked)return
   const cancelled=e.type!=='pointerup'
   handlers.end(cancelled?0:s.v*Math.exp(-Math.max(0,e.timeStamp-s.t-28)/60),cancelled)
 }
 el.addEventListener('pointerdown',down)
 el.addEventListener('pointermove',move)
 for(const type of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(type,end)
 el.addEventListener('dragstart',e=>e.preventDefault())
 el.addEventListener('click',e=>{
   if(suppress&&e.detail){suppress=false;e.stopPropagation();e.preventDefault()}
 },true)
}
export function release(origin,current,v){
 const offset=current-origin
 const flick=Math.abs(v)>.57 && Math.abs(offset)<.86
 const predicted=flick?offset+v*.22:offset
 return origin+(Math.abs(predicted)>.29||flick&&Math.sign(v)===Math.sign(predicted)?Math.sign(predicted):0)
}
