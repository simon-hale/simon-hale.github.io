import {paper} from './research.js'

const samples=new Map(paper.samples.map(sample=>[sample.original,sample]))
const masks=new Map()

async function alphaMask(src){
 const image=new Image()
 image.src=src
 await image.decode()
 const canvas=document.createElement('canvas')
 const w=canvas.width=image.naturalWidth,h=canvas.height=image.naturalHeight
 const ctx=canvas.getContext('2d')
 ctx.drawImage(image,0,0)
 const pixels=ctx.getImageData(0,0,w,h)
 const data=pixels.data
 for(let i=0;i<data.length;i+=4)data[i+3]=data[i]
 ctx.putImageData(pixels,0,0)
 const blob=await new Promise(resolve=>canvas.toBlob(resolve))
 return 'url("'+URL.createObjectURL(blob)+'")'
}

function apply(layer,photo,sample,src){
 layer.style.removeProperty('--alpha-mask')
 if(!masks.has(src))masks.set(src,alphaMask(src))
 masks.get(src).then(mask=>{
   if(photo.getAttribute('src')===sample.original)layer.style.setProperty('--alpha-mask',mask)
 }).catch(()=>masks.delete(src))
}

function update(photo){
 const sample=samples.get(photo.getAttribute('src'))
 if(!sample)return
 const prism=photo.closest('.prism'),overlay=photo.closest('.overlay')
 if(prism){
   apply(prism.querySelector('.pane-mask'),photo,sample,sample.prediction)
   apply(prism.querySelector('.pane-truth'),photo,sample,sample.truth)
 }else if(overlay){
   apply(overlay.querySelector('span'),photo,sample,overlay.classList.contains('truth')?sample.truth:sample.prediction)
 }
}

function scan(root){
 if(root.nodeType!==1)return
 if(root.tagName==='IMG')update(root)
 else root.querySelectorAll('.prism img,.overlay img').forEach(update)
}

new MutationObserver(changes=>{
 for(const change of changes){
   if(change.type==='attributes')update(change.target)
   else change.addedNodes.forEach(scan)
 }
}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['src']})
scan(document.body)
