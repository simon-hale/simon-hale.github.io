import {research} from './data.js'
import {clamp,mix,smooth} from './motion.js'
const layers=[
  {y:315, slope:.19, thickness:36, start:[38,317], segments:[
    [38,290,61,274,110,264],[110,264,928,104,928,104],[960,98,990,104,1012,119],
    [1012,119,1199,281,1199,281],[1236,313,1232,342,1170,355],
    [1170,355,300,521,300,521],[252,529,215,520,191,501],[191,501,49,342,49,342],[42,333,38,323,38,317]]},
  {y:622, slope:.17, thickness:33,start:[67,608],segments:[
    [67,582,85,567,129,558],[129,558,944,449,944,449],[978,444,1005,450,1028,466],
    [1028,466,1178,595,1178,595],[1212,624,1203,645,1159,658],[1159,658,342,810,342,810],
    [286,819,250,810,223,787],[223,787,78,631,78,631],[71,623,67,617,67,608]]},
  {y:884, slope:.15, thickness:33,start:[65,862],segments:[
    [66,838,91,823,128,817],[128,817,925,730,925,730],[961,724,990,729,1012,746],[1012,746,1167,882,1167,882],
    [1192,905,1181,921,1143,929],[1143,929,319,1066,319,1066],[264,1074,230,1062,211,1044],
    [211,1044,76,886,76,886],[69,878,65,869,65,862]]}
]
function geometry(){
  const vertices=[]
  for(let k=2;k>=0;k--){
    const {start,segments,y:cy,slope,thickness}=layers[k]
    let last=start, ring=[]
    for(const s of segments){
      for(let i=0;i<12;i++){
        const t=i/12,u=1-t
        ring.push(last.map((v,j)=>u*u*u*v+3*u*u*t*s[j]+3*u*t*t*s[j+2]+t*t*t*s[j+4]))
      }
      last=s.slice(-2)
    }
    const point=([x,y],bottom=0,edge=1)=>[x,y+bottom*thickness, (y-cy+(x-627)*slope)*1.62-bottom*14, k, edge]
    const center=point([627,cy],0,0)
    ring.forEach((a,i)=>{
      let b=ring[(i+1)%ring.length]
      let x=point(a),y=point(b),u=point(a,1),v=point(b,1)
      if(b[0]<a[0]) vertices.push(...x,...u,...y,...y,...u,...v)
      vertices.push(...center,...x,...y)
    })
  }
  return new Float32Array(vertices)
}
const vert=`
attribute vec3 pos;
attribute vec2 props;
uniform vec4 uLight,uPose;
varying vec2 uv,plane;
varying float edge,layer,unfold;
void main(){
  layer=props.x;edge=props.y;uv=pos.xy/1254.;
  float shift=uPose.x, speed=uPose.y, camera=uPose.z;
  float travel=min(abs(shift),1.);
  float depth=1.-layer;
  vec3 p=pos-vec3(627.,627.,0.);
  float angle=uLight.x*.074-shift*.16;
  float pitch=-uLight.y*.056+depth*speed*.012;
  p.xz=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*p.xz;
  p.yz=mat2(cos(pitch),sin(pitch),-sin(pitch),cos(pitch))*p.yz;
  float pack=smoothstep(.03,.88,travel+depth*speed*.022);
  p.xy+=vec2(-uLight.x*13.+depth*shift*58.+speed*9.,-uLight.z*31.+pack*137.)*depth;
  vec2 center=vec2(627.,layer<.5?315.:622.);
  vec2 a=pos.xy-center;
  plane=layer<.5 ? vec2(246.*a.x-244.*a.y,192.*a.x+999.*a.y)/292602.
                 : vec2(223.*a.x-220.*a.y,158.*a.x+954.*a.y)/247502.;
  unfold=smoothstep(.05,1.,camera);
  if(layer<.5){
    p.y-=sin(3.14159265*camera)*39.;
    vec2 scale=vec2(min(1.,.91*uPose.w),min(1.,1./(.91*uPose.w)));
    p.xy=mix(p.xy,plane*1404.48*scale,unfold);
  }else{
    p.y+=smoothstep(.0,.84,camera)*layer*223.;
    p.x+=camera*layer*55.;
  }
  gl_Position=vec4(p.x/627.,-p.y/627.,0.,1.);
}`
const frag=`
precision highp float;
uniform sampler2D tex,photo,maskTex;
uniform bool uTurnLeft;
vec2 originalUV(vec2 uv){
  return uTurnLeft ? vec2(1.-uv.y,uv.x) : uv;
}
uniform vec4 uLight,uPose;
varying vec2 uv,plane;
varying float edge,layer,unfold;
void main(){
  vec2 p=uv*1254.;
  float t=uLight.w;
  float camera=uPose.z;
  float alpha=1.;
  if(layer>.5){
    alpha=1.-smoothstep(.04,.68,camera+.075*(layer-1.));
    if(alpha<.002)discard;
  }
  vec3 col=texture2D(tex,uv).rgb;
  if(layer>1.5 && p.x>177. && p.x<936.){
    float outer=831.-p.x*.109;
    float grid=884.-p.x*.135;
    float g=p.y-grid;
    float blend=smoothstep(177.,213.,p.x)*(1.-smoothstep(874.,936.,p.x));
    if(g<-1.6){
      float sx=163.+29.*sin(p.x*.041);
      float v=(p.y-outer)/(grid-outer);
      float sy=831.-sx*.109+v*(53.-sx*.026);
      vec3 bevel=texture2D(tex,vec2(sx,sy)/1254.).rgb;
      bevel+=.075*sin(p.x*.015+v*5.)+.04;
      col=mix(col,bevel,blend);
    }else if(g<17.){
      float tx=p.x-g*.78;
      float across=abs(mod(tx-146.+31.35,62.7)-31.35);
      float dist=min(abs(g),across);
      vec3 printColor=mix(vec3(.19,.32,.85),vec3(.78,.85,.97),smoothstep(.32,1.38,dist));
      col=mix(col,printColor,blend*(1.-smoothstep(370.,540.,p.x))*(1.-smoothstep(12.,17.,g)));
    }
  }
  if(layer>.5 && layer<1.5 && p.x>151. && p.x<738.){
    float h=p.y-(575.1-p.x*.134);
    float sx=162.+21.*sin(p.x*.043);
    vec3 bevel=texture2D(tex,vec2(sx,575.1-sx*.134+h)/1254.).rgb;
    float blend=smoothstep(151.,183.,p.x)*(1.-smoothstep(611.,738.,p.x));
    col=mix(col,bevel,blend*(1.-smoothstep(22.,37.,h)));
  }
  float rim=smoothstep(.895,.993,edge);
  float angle=uLight.x*.63+uLight.y*.24+uPose.x*1.38;
  float wave=uv.x+uv.y*.15;
  float a=.67+sin(t+angle)*.62;
  float spec=exp(-abs(wave-a)*30.);
  if(layer<.5){
    vec2 s=plane*1.12;
    vec2 photoUV=.5+mix(plane*vec2(1.114,1.014),s,unfold);
    photoUV=1.-abs(abs(photoUV)-1.);
    vec3 image=texture2D(photo,originalUV(photoUV)).rgb;
    vec2 q=abs(s*vec2(uPose.w,1.)) - vec2(.5*uPose.w,.5)+.031;
    float boundary=length(max(q,0.))+min(max(q.x,q.y),0.)-.031;
    float trim=smoothstep(.12,.95,camera);
    float border=mix(edge-.958,boundary*2.,trim);
    float wall=1.-smoothstep(.39,.98,camera);
    if(border>.05*wall+.004)discard;
    alpha=1.-smoothstep(.05*wall,.05*wall+.0028,border);
    col=mix(image,col,smoothstep(-.015,.002,border)*wall);
    rim*=wall;
  }
  if(layer>.5 && layer<1.5){
    vec2 coord=originalUV(plane*vec2(1.09,.99)+.5);
    vec3 body=texture2D(photo,coord).rgb;
    float ink=texture2D(maskTex,coord).r;
    vec3 surface=vec3(.81,.87,.97)+.051*sin(uv.x*13.+uv.y*8.+angle);
    surface+=.17*exp(-abs(uv.x-.148)*46.);
    vec3 printColor=vec3(.025,.14,.94)+vec3(.59,.65,.09)*body.g;
    col=mix(mix(surface,printColor,ink),col,smoothstep(.84,.946,edge));
  }
  float shine=1.-smoothstep(.45,.99,camera);
  vec2 offset=vec2(.0027*sin(13.*uv.x+angle),.002)*rim;
  col.r=mix(col.r,texture2D(tex,uv+offset).r,.3*rim);
  col.b=mix(col.b,texture2D(tex,uv-offset).b,.26*rim);
  col+=vec3(.89,.96,1.)*spec*(.052*shine+rim*.37);
  col+=smoothstep(.76,.99,col.r)*rim*.13*sin(uv.x*39.+angle*4.+t);
  col+=rim*.045*vec3(sin(51.*wave+t),.65,1.);
  gl_FragColor=vec4(col*alpha,alpha);
}`

function printedGlass(root,plate){
 const shapes=layers.map(({start,segments,thickness})=>{
   const back=segments.slice(0,4)
   const front=segments.slice(4).map(s=>s.map((v,i)=>v+(i%2?thickness:0)))
   return 'M'+start+'C'+back.join(' ')+'v'+thickness+'C'+front.join(' ')+'Z'
 })
 const ns='http://www.w3.org/2000/svg'
 const svg=document.createElementNS(ns,'svg')
 svg.setAttribute('viewBox','0 0 1254 1254')
 svg.setAttribute('class','printed')
 svg.innerHTML=shapes.map((d,i)=>`<clipPath id="rim${i}"><path d="${d}"/></clipPath>`).join('')+
   [2,1,0].map(i=>`<g clip-path="url(#rim${i})"><image href="${plate.src}" width="1254" height="1254"/>
    ${i===0?`<path d="M${layers[0].start}C${layers[0].segments.join(' ')}Z" transform="translate(31 16) scale(.95)" fill="#d7e4f7"/>`:''}
    ${i===1?`<g class="print-mask"><clipPath id="print-surface"><path d="M${layers[1].start}C${layers[1].segments.join(' ')}Z" transform="translate(38 37) scale(.94)"/></clipPath><g clip-path="url(#print-surface)"><g transform="matrix(.59 -.094 .20 .205 72 590)">
       <rect x="-150" y="-150" width="1900" height="1460" fill="#d4e1fa"/>
       <mask id="foreground" maskUnits="userSpaceOnUse" x="0" y="0" width="1536" height="1024">
         <image class="print-ink" width="1536" height="1024" preserveAspectRatio="none"/>
       </mask><rect width="1536" height="1024" fill="#224cef" mask="url(#foreground)"/></g></g></g>`:''}</g>`).join('')+
   '<clipPath id="photo-edge"><rect width="1254" height="918.68" rx="27"/></clipPath><g class="print-frame" clip-path="url(#photo-edge)"><image class="print-photo" preserveAspectRatio="none"/></g>'
 root.append(svg)
 const panes=[...svg.children].filter(n=>n.localName==='g').reverse()
 const photoFrame=svg.querySelector('.print-frame')
 const photo=svg.querySelector('.print-photo'),mask=svg.querySelector('.print-ink')
 const place=(el,s)=>el.setAttribute('transform',s)
 root.classList.remove('live');root.classList.add('lightweight')
 function setSource(el,src,w,h,turn){
   if(el.getAttribute('href')===src)return
   el.setAttribute('href',src)
   el.setAttribute('width',turn?h:w)
   el.setAttribute('height',turn?w:h)
   place(el,turn?'translate(0 '+h+') rotate(-90)':'')
 }
 return ({x,lift,offset,focus},{img,ink,sample})=>{
   const u=smooth(focus,.05,1), pack=smooth(Math.abs(offset)) * 119
   const dx=-x*12+offset*51,dy=pack-lift*27
   const cx=627+dx*(1-u),cy=mix(315+dy,627,u)-32*Math.sin(focus*Math.PI)
   place(panes[2],`translate(${-dx} ${-dy+focus*284})`)
   place(panes[1],`translate(0 ${focus*190})`)
   place(panes[0],`translate(${dx} ${dy})`)
   panes.forEach((el,i)=>el.style.opacity=1-smooth(focus,.025,i ? .68 : .35))
   setSource(photo,img.src,1254,918.68,sample.rotateLeft)
   setSource(mask,ink.src,1536,1024,sample.rotateLeft)
   const ratio=sample.width/sample.height*.91
   const w=Math.min(1,ratio),h=Math.min(1,1/ratio)*1254/918.68
   place(photoFrame,`translate(${cx} ${cy}) matrix(${mix(.746,w,u)} ${-.145*(1-u)} ${.234*(1-u)} ${mix(.24,h,u)} 0 0) translate(-627 -459.34)`)
   return true
 }
}

export function prism(root,wake){
 const canvas=root.querySelector('canvas'), plate=root.querySelector('img')
 const cache=new Map()
 let print
 let gl,program,count,light,pose,turnLeft,buffer,disabled=false,lost=false,active=-1
 function texture(unit,image){
   const id=gl.createTexture()
   gl.activeTexture(gl.TEXTURE0+unit)
   gl.bindTexture(gl.TEXTURE_2D,id)
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image)
   for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.LINEAR)
   for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE)
   return id
 }
 function compile(type,code){
   const sh=gl.createShader(type)
   gl.shaderSource(sh,code);gl.compileShader(sh)
   if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
   gl.attachShader(program,sh);gl.deleteShader(sh)
 }
 function init(){
   gl=canvas.getContext('webgl',{alpha:true,antialias:true,depth:false,powerPreference:'low-power'})
   if(!gl)throw Error('WebGL unavailable')
   program=gl.createProgram()
   compile(gl.VERTEX_SHADER,vert);compile(gl.FRAGMENT_SHADER,frag)
   gl.linkProgram(program)
   if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
   gl.useProgram(program)
   const vertices=geometry()
   count=vertices.length/5
   buffer=gl.createBuffer()
   gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
   gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW)
   for(const [name,size,offset] of [['pos',3,0],['props',2,12]]){
     const a=gl.getAttribLocation(program,name)
     gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,size,gl.FLOAT,false,20,offset)
   }
   turnLeft=gl.getUniformLocation(program,'uTurnLeft')
   light=gl.getUniformLocation(program,'uLight');pose=gl.getUniformLocation(program,'uPose')
   ;['tex','photo','maskTex'].forEach((name,i)=>gl.uniform1i(gl.getUniformLocation(program,name),i))
   texture(0,plate)
   gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
 }
 function source(i){
   if(!cache.has(i)){
     const img=new Image(),ink=new Image(),a=research.samples[i]
     img.onload=ink.onload=wake
     img.src=a.original
     ink.src=a.prediction
     cache.set(i,{img,ink,sample:a})
   }
   return cache.get(i)
 }
 research.samples.forEach((_,i)=>source(i))
 plate.addEventListener('load',wake)
 canvas.onwebglcontextlost=e=>{e.preventDefault();lost=true;root.classList.remove('live');wake()}
 canvas.onwebglcontextrestored=()=>{
   program=null;active=-1;lost=false
   cache.forEach(c=>{delete c.texture;delete c.maskTexture});wake()
 }
 function draw(params){
   if(!plate.naturalWidth)return false
   const {animal,x,y,lift,phase,offset,speed,focus,resolution,lightweight}=params
   const image=source(animal)
   if(!image.img.naturalWidth||!image.ink.naturalWidth)return false
   if(disabled||lost||lightweight||print){
     print??=printedGlass(root,plate)
     return print(params,image)
   }
   try{
     if(!program)init()
     if(active!==animal){
       if(!image.texture)image.texture=texture(1,image.img)
       else{gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,image.texture)}
       if(!image.maskTexture)image.maskTexture=texture(2,image.ink)
       else{gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,image.maskTexture)}
       gl.uniform1i(turnLeft,image.sample.rotateLeft?1:0)
       active=animal
     }
     if(canvas.width!==resolution){
       canvas.width=canvas.height=resolution;gl.viewport(0,0,resolution,resolution)
     }
     gl.uniform4f(light,x,y,lift,phase)
     gl.uniform4f(pose,offset,clamp(speed,-4,4),focus,image.sample.width/image.sample.height)
     gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,count)
     root.classList.add('live')
     return true
   }catch(e){
     disabled=true
     return draw(params)
   }
 }
 function dispose(){
   plate.removeEventListener('load',wake)
   canvas.onwebglcontextrestored=canvas.onwebglcontextlost=null
   cache.forEach(({img,ink})=>{img.onload=ink.onload=null});cache.clear()
   if(gl&&!lost){
     gl.deleteBuffer(buffer)
     gl.deleteProgram(program)
     gl.getExtension('WEBGL_lose_context')?.loseContext()
   }
 }
 return {draw,dispose}
}
