import {$} from './ui.js'
import {smooth,clamp} from './motion.js'

export function binding(root){
 const block=$('.binding',root), lid=$('.lid',root), bed=$('.leaf-bed',root)
 const liner=$('.endpaper',root),front=$('.front',root)
 const page=$('.leaf',root), rack=$('.bends',root)
 const strips=[], count=18, width=100/count
 function prepare(){
   if(strips.length)return
   for(let i=0;i<count;i++){
     const strip=document.createElement('div')
     strip.className='ribbon'
     strip.style.width=(width+.19)+'%'
     const face=page.firstElementChild.cloneNode(true)
     face.style.width=(10000/(width+.19))+'%'
     face.style.left=(-i*width*100/(width+.19))+'%'
     strip.append(face)
     rack.append(strip)
     strips.push(strip)
   }
 }
 function turn(t,curl){
   const moving=(t>0&&t<1)||curl>0
   liner.style.setProperty('--print',1-smooth(t,.87,.97))
   rack.hidden=!moving
   page.hidden=moving||t>=1
   if(!moving)return
   prepare()
   let x=0,z=0
   const bow=1.08*Math.sin(Math.PI*t)
   for(let i=0;i<count;i++){
     const u=(i+.5)/count
     const angle=clamp(t*Math.PI+bow*(u-.45)+curl*Math.pow(u,9),0,Math.PI)
     const cos=Math.cos(angle),sin=Math.sin(angle)
     const el=strips[i]
     el.style.transform=`translate3d(${x}%,0,${z}cqw) rotateY(${-angle}rad)`
     el.style.setProperty('--shade',Math.max(0,.22*sin+.11*Math.sin(2*angle)))
     el.classList.toggle('verso',cos<0)
     x+=cos*100*width/(width+.19)
     z+=sin*53/count
   }
 }
 return function pose({offset,speed,x,y,lift,focus,turning,corner}){
   const open=clamp(turning), paper=clamp(turning-1)
   const rest=smooth(open,0,.86)
   const ease=1-rest
   const bend=corner*(1-Math.abs(turning-1))
   const tilt=34-6*focus+y*-5+Math.abs(offset)*8
   const yaw=15-3*focus+x*8
   const twist=-24+10*focus+speed*1.4+offset*12
   const scale=1-.09*rest
   const centre=rest*50*scale
   block.style.transform=`translateX(${centre}%) scale(${scale}) rotateX(${tilt*ease}deg) rotateY(${yaw*ease}deg) rotateZ(${twist*ease}deg) translateZ(${5*ease}cqw)`
   root.style.setProperty('--shade-strength',clamp(.84-.34*rest-.42*Math.abs(offset)))
   root.style.setProperty('--cast',`translate(${8*rest-x*3}%,${6*rest}%) rotate(${twist*ease}deg) scaleX(${1+rest*.48})`)
   lid.style.transform=`translateZ(.32cqw) rotateY(${-open*177.4-4.4*lift*ease-8*corner*ease}deg)`
   front.style.setProperty('--gleam',clamp(.34+.25*x+.2*offset))
   const fall=Math.sin(paper*Math.PI)
   const shadow=clamp(.08+.56*Math.sin(open*Math.PI)+fall*.35)
   bed.style.setProperty('--fold',shadow)
   page.style.setProperty('--fold',shadow)
   lid.style.setProperty('--inner',.16+.34*fall)
   bed.style.setProperty('--contact',Math.max(0,Math.cos(paper*Math.PI))*100+'%')
   bed.style.setProperty('--weight',.37*fall)
   turn(paper,Math.max(0,bend)*.81)
 }
}
