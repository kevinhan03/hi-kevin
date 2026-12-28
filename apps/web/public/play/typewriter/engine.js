// A cell measures 6 × 8 samples. Compare its ink distribution with real glyph masks.
// The renderer and the matcher share the same font, baseline and cell pitch.
const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n))
function atlas(){
 const masks=[],c=new OffscreenCanvas(24,32),p=c.getContext('2d',{willReadFrequently:true})
 p.font='bold 42px "Courier New", Courier, monospace';p.textAlign='center'
 for(const ch of ".,'\x60:;~-_=+/\\|iIlL!()[]{}vVxXzZTaYJofujCPO0AHVMW%&#@8*$B"){
  p.clearRect(0,0,24,32);p.fillText(ch,12,27.5)
  const raw=p.getImageData(0,0,24,32).data,mask=new Float32Array(48)
  for(let y=0;y<32;y++)for(let x=0;x<24;x++)mask[(y>>2)*6+(x>>2)]+=raw[(y*24+x)*4+3]/4080
  const mass=mask.reduce((a,b)=>a+b,0)/48
  let variance=0
  for(let i=0;i<48;i++)variance+=(mask[i]-mass)**2
  const norm=1/Math.sqrt(variance+.015)
  masks.push({ch,mask,mass,v:mask.map(m=>(m-mass)*norm)})
 }
 return masks
}
let fonts
function solve(src,w,h,opt){
 if(!fonts)fonts=atlas()
 const {density,contrast,ink,passes,style}=opt
 const cols=Math.max(10,Math.round(density*Math.min(1,w/h))),rows=Math.max(8,Math.round(cols*h/w*.75))
 const W=6*cols,H=8*rows,can=new OffscreenCanvas(W,H),p=can.getContext('2d')
 p.fillStyle='white';p.fillRect(0,0,W,H);p.imageSmoothingQuality='high';p.drawImage(src,0,0,W,H)
 const pix=p.getImageData(0,0,W,H).data,lum=new Float32Array(W*H),reds=new Uint8Array(W*H)
 let seed=73531
 function rand(){seed=Math.imul(1664525,seed)+1013904223|0;return (seed>>>0)/4294967296}
 for(let i=0;i<lum.length;i++){
  const j=i*4,r=pix[j],g=pix[j+1],b=pix[j+2],v=1-(r*.27+g*.60+b*.13)/255
  lum[i]=clamp((v-.34)*(contrast/100)+.34)
  reds[i]=r>84&&r-Math.max(g,b)>47&&r>g*1.44?1:0
 }
 const cells=[],av=new Float32Array(cols*rows)
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
  let avg=0,red=0,hi=0,lo=1,k=0
  const data=new Float32Array(48)
  for(let j=0;j<8;j++)for(let i=0;i<6;i++){
   const idx=(y*8+j)*W+x*6+i,t=lum[idx]
   data[k++]=t;avg+=t;red+=reds[idx];hi=Math.max(hi,t);lo=Math.min(lo,t)
  }
  av[cells.length]=avg/=48;cells.push({x,y,avg,red:red>6,data,delta:hi-lo})
 }
 // Follow pale negative space inwards from the perimeter to identify a skyline.
 const outside=new Uint8Array(av.length),todo=[]
 function flood(i){if(!outside[i]&&av[i]<.105){todo.push(i);outside[i]=1}}
 for(let i=0;i<av.length;i++)if(i<cols||i>=av.length-cols||i%cols===0||i%cols===cols-1)flood(i)
 for(let j=0;j<todo.length;j++){
  const i=todo[j]
  if(i>=cols)flood(i-cols)
  if(i<av.length-cols)flood(i+cols)
  if(i%cols)flood(i-1)
  if(i%cols<cols-1)flood(i+1)
 }
 const groups=[[],[],[],[]],edges=[]
 for(let idx=0;idx<cells.length;idx++){
  const o=cells[idx],{x,y,avg,data,delta,red}=o
  const u=y?av[idx-cols]:avg,d=y<rows-1?av[idx+cols]:avg,l=x?av[idx-1]:avg,r=x<cols-1?av[idx+1]:avg
  const edge=clamp(Math.hypot(r-l,d-u)*.62+delta*.64)
  const silhouette=!outside[idx]&&((x&&outside[idx-1])||(x<cols-1&&outside[idx+1])||outside[idx-cols]||outside[idx+cols])
  const amount=Math.max(silhouette?.36:0,style===0?.09*avg+.57*edge:style===1?.84*avg+.145*edge:.96*avg+.12*edge)
  if(amount<.052+rand()*.046&&!red)continue
  if(style===0&&!silhouette&&edge<.14&&rand()>.18)continue
  const row=[],n=Math.min(passes,1+Math.floor(clamp((amount-.26)*1.35)*passes+rand()*.34))
  for(let pass=0;pass<n;pass++){
   const goal=clamp(.016+amount*.525-pass*.07,.018,.385)
   let best=-1e6,letter
   for(const glyph of fonts){
    let cov=0
    for(let k=0;k<48;k++)cov+=data[k]*glyph.v[k]
    const score=cov*.39-Math.abs(goal-glyph.mass)*1.34+rand()*.059-(row.some(m=>m.ch===glyph.ch)?.13:0)
    if(score>best){best=score;letter=glyph}
   }
   for(let k=0;k<48;k++)data[k]=Math.max(0,data[k]-letter.mask[k]*.5)
   const drift=pass?.28:.085
   const mark={x:+clamp(x+(rand()-.5)*drift,0,cols-1).toFixed(3),y:+clamp(y+(rand()-.5)*drift,0,rows-1).toFixed(3),
    ch:letter.ch,alpha:+clamp((.12+1.12*amount+rand()*.1)*ink/90,.05,1).toFixed(2),ink:red?1:0}
   row.push(mark)
  }
  if(style!==2&&!opt.westminster&&edge>.3&&Math.abs(r-l)+Math.abs(d-u)>.22){
   if(Math.abs(r-l)>2*Math.abs(d-u))row[0].ch='|'
   else if(Math.abs(d-u)>2*Math.abs(r-l))row[0].ch='-'
  }
  if(red)groups[3].push(...row)
  else{
   // Favor exterior silhouettes over internal texture for the hand-typed pass.
   const boundary=Math.min(u,l,r,d)<.12&&Math.max(u,l,r,d)>.29
   if(edge>.35||silhouette)edges.push({mark:row[0],rank:edge+(boundary?.75:0)+(silhouette?2:0)+rand()*.15,silhouette,dx:r-l,dy:d-u})
   groups[1].push(row[0]);groups[2].push(...row.slice(1))
  }
 }
 // High density keeps the original V1 glyphs and contour selection.
 if(style!==2){
  if(opt.westminster)return westminster(groups,edges,cols,rows,opt)
 // Keep internal edges and red boundaries in the manual selection.
 for(const e of edges)e.rank-=e.silhouette?1.6:0
 for(const m of groups[3]){const i=Math.round(m.y)*cols+Math.round(m.x);if(![1,-1,cols,-cols].every(n=>cells[i+n]?.red))edges.push({mark:m,rank:1.15,dx:0,dy:0})}
 }
 const picked=edges.sort((a,b)=>b.rank-a.rank).slice(0,Math.min(350,Math.ceil(groups[1].length*.115)))
 for(const {mark,dx,dy} of picked){
  if(Math.abs(dx)>Math.abs(dy)*1.8)mark.ch='|'
  else if(Math.abs(dy)>Math.abs(dx)*1.8)mark.ch='-'
  else if(Math.abs(dx)+Math.abs(dy)>.16)mark.ch=dx*dy>0?'/':String.fromCharCode(92)
  mark.alpha=Math.max(mark.alpha,+(.72*ink/100).toFixed(2))
 }
 const outlines=new Set(picked.map(e=>e.mark))
 groups[0]=style===2?groups[1].filter(m=>outlines.has(m)):picked.map(e=>e.mark);groups[3]=groups[3].filter(m=>!outlines.has(m));groups[1]=groups[1].filter(m=>!outlines.has(m))
 // Start at the topmost point, then continue with adjacent outline strikes.
 const chain=[],pending=groups[0]
 while(pending.length){
  const last=chain[chain.length-1]
  let pick=0,best=Infinity
  if(last)pending.forEach((v,i)=>{const d=(last.x-v.x)**2+(last.y-v.y)**2;if(d<best){best=d;pick=i}})
  chain.push(pending.splice(pick,1)[0])
 }
 groups[0]=chain
 groups.forEach((g,layer)=>g.forEach(m=>{m.layer=layer;m.manual=layer===0}))
 return {width:cols,height:rows,groups}
}
let source
self.onmessage=({data:{bitmap,opt,id}})=>{
 try{
  if(bitmap){source?.close();source=bitmap}
  postMessage({id,...solve(source,source.width,source.height,opt)})
 }catch(err){postMessage({id,error:String(err)})}
}

// Landmark guides use coordinates on the 803 × 535 reference print.
// Convert to fractional carriage positions so curves survive changes in pitch.
function westminster(groups,edges,w,h,opt){
 const g=[[],[],[],[]],sx=w/803,sy=h/535,ink=opt.ink/94
 const areas=['시계탑','의사당','웨스트민스터 다리','이층 버스','템스강']
 const area=(x,y)=>y>448&&x<430||y>485?4:x>427&&y>374?2:x>=447&&x<=524?0:1
 function put(x,y,ch,layer,part,a=.88,red=0){
  g[layer].push({x:clamp(x*sx-.5,0,w-1),y:clamp(y*sy-.5,0,h-1),alpha:clamp(a*ink,.05,1),ch,ink:red,part,layer,manual:layer===0})
 }
 function curve(fn,steps,part,layer=0,red=0,a=.94){
  const n=Math.max(2,Math.round(steps))
  for(let i=0;i<=n;i++){
   const t=i/n,[x,y]=fn(t),[u,v]=fn(t+.001),s=(v-y)/(u-x||.0000001)
   put(x,y,Math.abs(s)<.27?'-':Math.abs(s)>1.6?'|':s>0?'\\':'/',layer,part,a,red)
  }
 }
 const line=(x,y,u,v,part,l=0,red=0,a)=>curve(t=>[x+t*(u-x),y+t*(v-y)],Math.hypot((u-x)*sx,(v-y)*sy),part,l,red,a)
 const dial=(x,y)=>Math.hypot(x-484,y-168)<19
 const bus=(x,y)=>x>666&&x<760&&y>337&&y<382
 const arches=[[465,451,14,29],[505,452,21,35],[565,458,32,47],[683,472,68,72]]
 const arch=(x,y)=>arches.some(([cx,cy,rx,ry])=>Math.abs(x-cx)<rx+4&&y<=cy&&Math.abs(Math.hypot((x-cx)/rx,(y-cy)/ry)-1)<5/rx)
 // Use the outer silhouette for the roof, reserve internal contours for landmarks.
 const edgesByMark=new Map(edges.map(e=>[e.mark,e]))
 const roof=new Set(edges.filter(e=>e.silhouette&&(e.mark.y+.5)/sy<381).map(e=>e.mark))
 for(const layer of [1,2,3])for(const m of groups[layer]){
  const x=(m.x+.5)/sx,y=(m.y+.5)/sy,part=area(x,y)
  if(dial(x,y)||bus(x,y)||arch(x,y)||m.ink)continue
  if(roof.has(m)){
   const e=edgesByMark.get(m)
   put(x,y,Math.abs(e.dx)>Math.abs(e.dy)*1.6?'|':Math.abs(e.dy)>Math.abs(e.dx)*1.6?'-':e.dx*e.dy>0?'/':'\\',0,part,.81)
   continue
  }
  // Screen flat shadows, leave reflected light open and align ripples horizontally.
  const i=Math.round(m.x),j=Math.round(m.y),tone=m.alpha/ink
  const hash=((i*71+j*131+i*j*13)%101)/101
  const water=part===4&&!(x<160&&x>51&&y<493)
  if(layer===2&&(water||tone<.8||hash>(part===2?.86:.39)||Math.abs(m.x-i)>.105))continue
  if(water){
   if(hash>tone*.88)continue
   m.ch=tone>.77?'=':hash<.19?'~':'-'
   m.y+=.12*Math.sin(i*.65)
  }else if(part===0||part===1){
   if(tone<.28&&hash>.4)continue
   m.ch=layer===2?'|':tone>.81?(j%6===0?'&':i%3?'H':'#'):tone>.56?'|':tone>.35?(j%6===0?'+':'i'):'.'
  }else m.ch=layer===2?'/':tone>.85?'#':tone>.65?'=':tone>.42?'|':'-'
  g[layer].push({...m,part,layer,manual:false})
 }
 // Clock bezel, ticks and hands.
 curve(t=>[484+16*Math.cos(6.283*t),168+16*Math.sin(6.283*t)],Math.max(13,100*sx),0)
 for(let k=0;k<12;k+=w<120?3:1)put(484+12*Math.sin(k*Math.PI/6),168-12*Math.cos(k*Math.PI/6),k%3?'.':'+',1,0,.63)
 line(477,176,484,168,0);line(484,168,490,162,0);put(484,168,'o',0,0)
 for(const y of [143,199,240,282,325])line(455,y,516,y,0,1,0,.71)
 for(let i=0;i<4;i++)line(460+17*i,206,460+17*i,394,0,1,0,.72)
 // Repeated tracery on the palace facade.
 for(const y of [325,358,393,417])line(3,y,422,y,1,y===417?0:1,0,.72)
 for(let x=9;x<418;x+=24){
  line(x,324,x,412,1,1,0,.86)
  for(const y of [332,365,399])put(x+10,y,'&',1,1,.76)
 }
 for(const [cx,cy,rx,ry] of arches)curve(t=>[cx-rx*Math.cos(Math.PI*t),cy-ry*Math.sin(Math.PI*t)],Math.PI*rx*sx,2)
 line(430,414,800,367,2)
 // Two strips of windows and the body are separate strokes.
 const Y=(x,y)=>y-(x-670)*.076
 for(const y of [346,363,378])line(670,y,754,Y(754,y),3,0,1)
 for(const x of [670,735,754])line(x,Y(x,346),x,Y(x,378),3,0,1)
 for(const y of [353,371])for(let x=676;x<752;x+=10){
  put(x,Y(x,y),'[',1,3,.94);put(x+5,Y(x,y),']',1,3,.94)
 }
 for(let x=672;x<754;x+=1/sx){
  for(const y of [346,361,377])put(x,Y(x,y),'#',3,3,1,1)
  if(opt.passes>1)put(x,Y(x,362),'=',3,3,1,1)
 }
 for(const x of [683,729])put(x,Y(x,379),'O',0,3,1)
 line(54,478,152,478,4)
 // Each chapter starts at its contour. Nearest neighbour keeps the carriage local.
 g.forEach((marks,l)=>{
  const result=[]
  areas.forEach((_,part)=>{
   const todo=marks.filter(m=>m.part===part).sort((a,b)=>a.y-b.y||a.x-b.x)
   if(l){result.push(...todo);return}
   let last
   while(todo.length){
    let best=Infinity,k=0
    if(last)todo.forEach((m,i)=>{let d=(last.x-m.x)**2+(last.y-m.y)**2;if(d<best){best=d;k=i}})
    last=todo.splice(k,1)[0];result.push(last)
   }
  })
  g[l]=result
 })
 return {width:w,height:h,groups:g,areas}
}
