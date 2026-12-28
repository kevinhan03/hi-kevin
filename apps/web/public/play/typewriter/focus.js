// Selection is expressed in source coordinates, independent of pitch and margins.
const side=512
function towerMask(){
 const bits=new Uint8Array(side*side)
 for(let y=0;y<side;y++){
  const v=y*535/side
  if(v<10||v>399)continue
  const half=v<75?3+(v-10)*.25:v<145?20+(v-75)*.24:34
  bits.fill(1,y*side+Math.floor((486-half)*side/803),y*side+Math.ceil((486+half)*side/803))
 }
 return bits
}
function encodeArea(a){
 if(!a)return null
 let data=''
 for(let i=0;i<a.length;i+=8){
  let n=0
  for(let j=0;j<8;j++)n|=a[i+j]<<j
  data+=String.fromCharCode(n)
 }
 return {bits:btoa(data)}
}
function decodeArea(o){
 if(!o)return null
 if(typeof o.bits!=='string'||o.bits.length!==43692)invalid()
 const data=atob(o.bits)
 if(data.length!==32768)invalid()
 return Uint8Array.from({length:side*side},(_,i)=>data.charCodeAt(i>>3)>>(i%8)&1)
}
function selected(m,a,w,h){
 return a[Math.min(511,Math.floor((m.y+.5)*side/h))*side+Math.min(511,Math.floor((m.x+.5)*side/w))]
}
const requiredLimit=300
// Migrate older interleaved game plans without changing any ink marks.
function requiredFirst(list){
 const required=[],optional=[]
 for(const mark of list){
  const manual=mark.manual&&required.length<requiredLimit
  ;(manual?required:optional).push({...mark,manual})
 }
 return required.concat(optional)
}
function arrange(list,a,w,h){
 if(!a)return requiredFirst(list)
 const inside=[],outside=[]
 for(const m of list)(selected(m,a,w,h)?inside:outside).push({...m,manual:false})
 const path=inside.filter(m=>m.layer===0)
 const body=inside.filter(m=>m.layer!==0).sort((a,b)=>a.layer-b.layer||a.y-b.y||a.x-b.x)
 function take(arr,n){
  if(n>=arr.length)return arr
  return Array.from({length:n},(_,i)=>arr[Math.floor((i+.5)*arr.length/n)])
 }
 const chosen=take(path,requiredLimit).concat(take(body,Math.max(0,requiredLimit-path.length)))
 for(const m of chosen)m.manual=true
 return chosen.concat(inside.filter(m=>!m.manual),outside)
}
// Number of milliseconds until stroke n (zero based). 10, 30, 60, then 120 cps.
function due(n){return 200+(n<10?n*100:n<40?1000+(n-10)*1000/30:n<100?2000+(n-40)*1000/60:3000+(n-100)*1000/120)}
function timing(plan){
 let total=0,keys=0,holds=0,n=0
 const times=[]
 for(const m of plan){
  if(m.manual){total+=500;keys++;n=0;m.batch=0}
  else{
   if(!n)holds++
   m.batch=holds
   total+=due(n)-(n?due(n-1):0);n++
  }
  times.push(total)
 }
 return {times,total,keys,holds,auto:total-keys*500}
}
function duration(ms){
 const sec=Math.ceil(ms/1000)
 return (sec>=60?Math.floor(sec/60)+'분 ':'')+(sec%60||!sec?sec%60+'초':'')
}
function stats(plan,t){
 return '필수 '+fmt(t.keys)+'타 · '+duration(t.keys*500)+'　 선택 '+fmt(plan.length-t.keys)+'타 · '+duration(t.auto)
}
let area=null,pacing,original=[]
