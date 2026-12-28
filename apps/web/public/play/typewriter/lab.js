const london=()=>isArt()&&activeArt()?.london
let run=null,follow=false,rushSource=null,labSignature='',oldGuide=0
const rushBytes=fetch('/play/typewriter/rush.wav').then(r=>r.arrayBuffer()).catch(()=>null)
let rushBuffer
async function rushAudio(){
 const ctx=audioBus.ctx
 if(!ctx||!soundOn||!run?.fast||rushSource)return
 try{
  const bytes=await rushBytes
  if(!bytes)return
  rushBuffer??=await ctx.decodeAudioData(bytes.slice(0))
  if(!run?.fast||!soundOn||ctx!==audioBus.ctx||rushSource)return
  const s=ctx.createBufferSource(),g=ctx.createGain()
  s.buffer=rushBuffer;s.loop=true;g.gain.value=.48
  s.connect(g);g.connect(ctx.destination);s.start();rushSource=s
 }catch{}
}
function silenceRush(){if(rushSource){rushSource.stop();rushSource.disconnect();rushSource=null}}
function targetX(){return 224-(activeArt().plan[step]?.x+.5)*448/224-22}
function carriage(x,ms){
 $('machine').style.setProperty('--travel',ms+'ms')
 $('machine').style.setProperty('--shift',x+'px')
}
function endRun(){
 if(!run)return
 clearTimeout(run.raf);run=null;silenceRush()
 $('machine').classList.remove('rushing')
 if(london())labUI()
}
function startRun(){
 if(run||!london()||finished||hasDialog()||activeArt().plan[step].manual)return
 audioBus.init()
 run={start:performance.now(),base:step,last:0,arm:0,fast:false}
 run.raf=setTimeout(()=>advance(performance.now()),20)
}
function advance(now){
 if(!run)return
 if(document.hidden||hasDialog()||!london())return endRun()
 const elapsed=(now-run.start)/1000
 if(elapsed>=5&&!run.fast){
  run.fast=true;lastArm?.cancel();$('machine').classList.add('rushing');rushAudio()
  carriage(0,330)
 }
 const target=elapsed<1?elapsed*10:elapsed<2?10+(elapsed-1)*30:elapsed<3?40+(elapsed-2)*60:elapsed<5?100+(elapsed-3)*120:340+(elapsed-5)*500
 const until=Math.min(amount(),run.base+Math.floor(target))
 while(step<until){
  const m=activeArt().plan[step]
  if(m.manual)return endRun()
  drawInk(m.ch)
 }
 if(step===amount())return completeLondon()
 if(!run.fast&&step>run.base&&now-run.last>38){
  play('key',.58,1.08);run.last=now
  if(now-run.arm>85){const k=activeArt().plan[step-1].ch;impact(k);flash(k);run.arm=now}
 }
 if(now-oldGuide>150){labUI();oldGuide=now}
 run.raf=setTimeout(()=>advance(performance.now()),20)
}
let typedInk=[]
function stamp(p,m,ch){
 p.globalAlpha=m.alpha;p.fillStyle=m.ink?'#c52b16':'#201e1a'
 p.fillText(ch,176+(m.x+.5)*16,(2477-101*64/3)/2+(m.y+.5)*64/3+7.68)
}
function drawInk(ch){
 const m=activeArt().plan[step]
 if(m.ch!==ch)misses++
 stamp(pen,m,ch)
 typedInk.push(ch)
 step++
}
function completeLondon(){
 finished=true;endRun();labUI();play('bell',.7)
 const page=marks
 setTimeout(()=>{if(marks===page&&!hasDialog())showSheet()},400)
}
function labKey(k){
 if(finished){showSheet();return}
 if(run||k===' '||[...k].length!==1)return
 drawInk(k);impact(k);play('key')
 if(step===amount())return completeLondon()
 labUI()
}
function labUI(){
 const m=activeArt().plan[step],fast=run?.fast
 const free=step>=300
 $('sample').hidden=$('caret').hidden=true
 $('paper').setAttribute('aria-label','작품 크게 보기')
 $('art').setAttribute('aria-pressed','true');$('free').setAttribute('aria-pressed','false')
 $('new').lastChild.textContent='다시 시작'
 $('position').firstElementChild.textContent='BIG BEN'
 $('position').lastElementChild.textContent=Math.floor(step*100/amount())+'%'
 if(!run||!fast||follow)carriage(finished||lowMotion.matches?0:fast?targetX()*.32:targetX(),fast?1350:run?235:100)
 if(!run)instruction()
 else{
  if(prevKey)byKey.get(prevKey)?.classList.remove('target')
  for(const k of ['Shift','ShiftR'])byKey.get(k).classList.remove('target')
  $('combo').hidden=true;$('future').textContent='';$('nextKey').textContent=fast?'500타/초':'가속 중'
  $('guideTrack').firstElementChild.style.width=100*step/amount()+'%'
 }
 $('guide').querySelector('.lead').textContent=run?'자동 입력':free?'다음 키':'직접 입력'
 $('artCount').textContent=free?step.toLocaleString()+' / 21,454':step+' / 300'
 $('rushGuide').hidden=finished
 $('rushGuide').textContent=run?(fast?'500타/초 · 손을 떼면 정지':'5초 뒤 고속 입력 · 손을 떼면 정지'):free?'직접 입력 또는 Space 꾹 · 5초 후 500타/초':'첫 300타는 직접 입력 · 이후 Space로 자동 완성'
}
function setupLondon(){
 endRun();labSignature='';$('sig').value='';$('signLab').hidden=true
 const on=!!london()
 for(const id of ['scene','machine'])$(id).classList.toggle('london',on)
 $('camera').hidden=$('rushGuide').hidden=!on
 $('guide').querySelector('.lead').textContent='다음 키'
 typedInk=[];canvas.width=on?1344:1475;canvas.height=on?929:793
 if(on){pen.scale(.375,.375);pen.textAlign='center';pen.font='bold 28px "Courier New",Courier,monospace';$('stock').style.setProperty('--feed','0px')}
}
function labSheet(out){
 out.width=3584;out.height=2477
 const p=out.getContext('2d')
 p.fillStyle='#f8ecd5';p.fillRect(0,0,out.width,out.height)
 if($('stock').naturalWidth){p.globalAlpha=.82;p.drawImage($('stock'),0,0,out.width,out.height);p.globalAlpha=1}
 p.textAlign='center';p.font='bold 28px "Courier New",Courier,monospace'
 typedInk.forEach((ch,i)=>stamp(p,activeArt().plan[i],ch))
 p.globalAlpha=1
 if(labSignature){p.fillStyle='#26231e';p.font='bold 44px monospace';p.textAlign='right';p.fillText(labSignature,out.width-180,out.height-60)}
}
$('sig').oninput=e=>{
 if(e.isComposing)return
 if(e.target.value.startsWith(labSignature)){labSignature=e.target.value;play('key')}
 else e.target.value=labSignature
 labSheet($('printout'))
}
$('sig').onchange=()=>prepareLink($('download'),$('printout'))
$('camera').onclick=()=>{
 follow=!follow;$('camera').textContent=follow?'고속 · 느린 추적':'고속 · 중앙 고정'
 $('camera').setAttribute('aria-pressed',follow)
 if(run?.fast&&!follow)carriage(0,450)
 focusPaper()
}
window.addEventListener('keydown',e=>{
 if(!london()||hasDialog()||e.code!=='Space')return
 e.preventDefault();e.stopImmediatePropagation()
 if(!e.repeat)startRun()
},true)
window.addEventListener('keyup',e=>{if(e.code==='Space')endRun()})
window.addEventListener('blur',endRun)
document.addEventListener('visibilitychange',()=>{if(document.hidden)endRun()})
const spaceKey=byKey.get(' ')
spaceKey.addEventListener('pointerdown',e=>{
 if(!london())return
 e.preventDefault();e.stopImmediatePropagation();spaceKey.setPointerCapture(e.pointerId);startRun()
},true)
for(const event of ['pointerup','pointercancel','lostpointercapture'])spaceKey.addEventListener(event,endRun)
const worker=new Worker('/play/typewriter/london.js')
worker.onmessage=({data:d})=>{
 worker.terminate()
 if(!d.plan?.length){say('빅벤을 불러오지 못했습니다. 새로고침해 주세요.');return}
 const i=designs.push(d)-1
 const card=document.createElement('button')
 card.className='artCard'
 card.innerHTML='<img src="/play/typewriter/london.png" style="width:100%" alt=""><b>빅벤</b><small>직접 300타 · 고밀도</small>'
 card.onclick=()=>{$('gallery').close();requestPage('art',i)}
 $('cards').prepend(card)
 if(welcome&&!marks.length&&!hasDialog())loadPage('art',i)
}
worker.postMessage(1)

refresh();focusPaper();
