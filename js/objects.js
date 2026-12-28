import {notes,book} from './data.js'
import {screen} from './drive.js'

export function hardware(){
 return `<div class="hardware">
   <div class="notebook projective"><div class="deck"></div>
     <img src="${notes.devices}" alt="银色笔记本和手机上的 ${notes.project.title} 网页布局">
     <div class="display desktop" data-quad="110,185,989,209,989,785,110,841"><div>${screen(false,undefined,true)}</div></div>
   </div>
   <div class="handset"><div class="display handheld">${screen(true,undefined,true)}</div></div>
 </div>`
}
export function project(parent){
 const nodes=parent.querySelectorAll('[data-quad]')
 function update(){
  nodes.forEach(node=>{
   const base=node.parentElement, ref=base.dataset.width||1254, ratio=base.clientWidth/ref
   if(!ratio)return
   const [x0,y0,x1,y1,x2,y2,x3,y3]=node.dataset.quad.split(',').map(Number)
   const w=node.offsetWidth,h=node.offsetHeight
   const dx1=x1-x2, dx2=x3-x2, dx3=x0-x1+x2-x3
   const dy1=y1-y2, dy2=y3-y2, dy3=y0-y1+y2-y3
   const den=dx1*dy2-dx2*dy1, g=(dx3*dy2-dx2*dy3)/den, k=(dx1*dy3-dx3*dy1)/den
   const m=[(x1-x0+g*x1)*ratio/w,(y1-y0+g*y1)*ratio/w,0,g/w,
   (x3-x0+k*x3)*ratio/h,(y3-y0+k*y3)*ratio/h,0,k/h,0,0,1,0,x0*ratio,y0*ratio,0,1]
   node.style.transform=`matrix3d(${m.join(',')})`
  })
 }
 const ro=new ResizeObserver(update)
 nodes.forEach(node=>ro.observe(node.parentElement))
 update();return ()=>ro.disconnect()
}

export function sheet(i){
 const src=i?book.pages[i-1]:book.cover
 const alt=i?'《'+book.title+'》前言第 '+i+' 页':book.project.text+'封面'
 const [width,height]=[[1500,2108],[808,1006],[810,1022]][i]
 return `<img class="book-print" width="${width}" height="${height}" src="${src}" alt="${alt}" draggable="false">`
}
function pageFace(i){
 return `<div class="paper-face"><div class="paper-print">${sheet(i)}</div></div>`
}
export function volume(){
 return `<div class="volume"><div class="binding">
   <div class="board"></div><div class="edge bottom"></div><div class="edge side-edge"></div>
   <div class="spine">${book.title}<small>${book.publisher}</small></div>
   <div class="leaf-bed">${pageFace(2)}</div>
   <div class="leaf">${pageFace(1)}</div><div class="bends"></div>
   <div class="lid"><div class="front">${sheet(0)}</div>
   <div class="endpaper">
    <div class="half-title"><b>${book.title}</b><span>${book.edition}</span></div>
    ${pageFace(1)}
   </div></div>
 </div></div>`
}
