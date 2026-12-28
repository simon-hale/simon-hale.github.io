import {research} from './data.js'
import {mix,smooth} from './motion.js'

const planes=[
 {y:315,width:999,slope:-192,skew:244,height:246,depth:760},
 {y:622,width:954,slope:-158,skew:220,height:223,depth:732},
 {y:894,width:932,slope:-136,skew:209,height:209,depth:705}
]

function glassEdges(){
 const colors=['#729bd1','#fff','#9ed9ff','#4576c4','#fff','#dfeaff','#99bff5','#437cc2','#e4fcff','#fff','#93bef3']
 const stops=colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')
 return `<svg width="0" height="0" aria-hidden="true"><defs>
   <linearGradient id="refraction" gradientTransform="rotate(7 .5 .5)">${stops}</linearGradient>
   <linearGradient id="bevel" x2="0" y2="1">${stops}</linearGradient>
   <linearGradient id="glass-face" x1="0" y1="0" x2=".98" y2=".36">
    <stop stop-color="#aeccf4"/><stop offset=".07" stop-color="#f1f8ff"/>
    <stop offset=".21" stop-color="#d5e5ff"/><stop offset=".62" stop-color="#b9d2f8"/>
    <stop offset=".92" stop-color="#ecf5ff"/><stop offset="1" stop-color="#a0c0ed"/>
   </linearGradient>
   <rect id="pane-outline" width="1000" height="750" rx="76"/>
   <g id="pane-edges">
    <use href="#pane-outline" x="-25" y="82" fill="url(#refraction)" stroke="#e5f5ff" stroke-width="7"/>
    <path d="M4 52L-21 134Q-25 144-25 158V756Q-25 832 51 832H899Q959 832 971 779L996 697L924 672H76Z" fill="url(#refraction)"/>
    <path d="M76 750H924L899 832H51Z" fill="url(#bevel)" opacity=".48"/>
    <g fill="none">
     <use href="#pane-outline" x="-23" y="76" stroke="white" stroke-width="8"/>
     <use href="#pane-outline" x="-20" y="65" stroke="#62bcff" stroke-width="7" opacity=".55"/>
     <use href="#pane-outline" x="-16" y="54" stroke="#375596" stroke-width="8" opacity=".22"/>
     <use href="#pane-outline" x="-6" y="20" stroke="#fff" stroke-width="6" opacity=".77"/>
     <use href="#pane-outline" x="-3" y="10" stroke="#316fbd" stroke-width="8" opacity=".51"/>
    </g>
    <use href="#pane-outline" fill="url(#glass-face)" stroke="url(#refraction)" stroke-width="11"/>
    <use href="#pane-outline" fill="none" stroke="#fff" stroke-width="3"/>
   </g>
   <pattern id="patch-grid" width="64" height="66" patternUnits="userSpaceOnUse" x="52" y="45">
    <path d="M0 66V0H64" fill="none" stroke="#305ade" stroke-width="6"/>
   </pattern>
  </defs></svg>`
}

function pane(content){
 return `<div class="pane">
  <svg class="pane-glass" viewBox="0 0 1000 750" preserveAspectRatio="none"><use href="#pane-edges"/></svg>
  <div class="pane-surface">${content}</div>
 </div>`
}

export function prism(root){
 root.innerHTML=glassEdges()+'<div class="caustics"></div>'+
   pane(`<svg class="pane-grid" viewBox="0 0 1000 750" preserveAspectRatio="none">
    <rect x="52" y="45" width="896" height="660" fill="url(#patch-grid)" stroke="#305ade" stroke-width="3"/>
   </svg><div class="pane-truth"></div>`)+pane('<div class="pane-mask"></div>')+
   pane('<img alt="" draggable="false" fetchpriority="high">')
 const panes=[...root.querySelectorAll('.pane')].reverse()
 const photo=root.querySelector('img'),mask=root.querySelector('.pane-mask'),truth=root.querySelector('.pane-truth')
 const shadow=root.querySelector('.caustics')
 let active
 function select(sample){
   active=sample
   photo.src=sample.original
   mask.style.maskImage=`url("${sample.prediction}")`
   truth.style.maskImage=`url("${sample.truth}")`
   for(const el of [photo,mask,truth])el.style.transform=sample.rotateLeft?'rotate(-90deg)':'none'
 }
 return ({animal,x,y,lift,offset,speed,focus})=>{
   const sample=research.samples[animal]
   if(active!==sample)select(sample)
   const unfold=smooth(focus,.05,1)
   const ratio=.91*sample.width/sample.height
   const travel=smooth(Math.abs(offset))
   const yaw=x*.074-offset*.16
   const sin=Math.sin(yaw),cos=Math.cos(yaw)
   shadow.style.opacity=(1-smooth(focus,0,.53))*(1-travel)
   shadow.style.transform=`translate(${-x*1.5-offset*5}%,${lift*1.4}%)`
   for(const [i,pane] of panes.entries()){
     const p=planes[i],level=1-i
     const pitch=-y*.056+level*speed*.012
     const a=p.width*cos
     const b=p.slope*Math.cos(pitch)-p.width*sin*Math.sin(pitch)
     const c=p.skew*cos-p.depth*sin
     const d=p.height*Math.cos(pitch)-(p.skew*sin+p.depth*cos)*Math.sin(pitch)
     const dx=(-x*13+level*offset*58+speed*9)*level
     const dy=p.y-627+(travel*137-lift*31)*level
     const t=i===0?unfold:0
     const tx=dx*(1-t)+i*focus*34
     const ty=dy*(1-t)+(i?focus*i*223:-Math.sin(focus*Math.PI)*39)
     const width=mix(a/1254,Math.min(1,ratio),t)
     const height=mix(d/1254,Math.min(1,1/ratio),t)
     pane.style.transform=`translate(${tx/12.54}%,${ty/12.54}%) matrix(${width},${b*(1-t)/1254},${c*(1-t)/1254},${height},0,0)`
     pane.style.opacity=i?1-smooth(focus,.04,.68):1
   }
   panes[0].style.setProperty('--unfold',unfold)
   root.style.setProperty('--shine',`${48+x*32+offset*63+y*15}%`)
   return photo.complete&&photo.naturalWidth>0
 }
}
