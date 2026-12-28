export function sample(a,mode='original',maskLabel=''){
 const [width,height]=a.rotateLeft?[a.height,a.width]:[a.width,a.height]
 const src=maskLabel?a[mode]:a.original
 const photo=`<img class="animal" src="${src}" width="${width}" height="${height}" alt="${maskLabel||a.name}">`
 const layer=maskLabel||mode==='original'?photo:
   `<div class="overlay ${mode}">${photo}<span style="mask-image:url('${a[mode]}')"></span></div>`
 return `<div class="sample-image${a.rotateLeft?' turn-left':''}${maskLabel?' mask-preview':''}" style="--image-ratio:${a.width}/${a.height}">${layer}</div>`
}
