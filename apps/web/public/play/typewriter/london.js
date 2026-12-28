importScripts('engine.js','focus.js')
self.onmessage=async()=>{
 try{
  const image=await createImageBitmap(await (await fetch('london.png')).blob())
  const d=solve(image,image.width,image.height,{style:2,density:202,contrast:111,ink:97,passes:3,westminster:true})
  image.close()
  const plan=arrange(d.groups.flat(),towerMask(),d.width,d.height)
  postMessage({plan,width:d.width,height:d.height,name:'빅벤',london:true})
 }catch(err){postMessage({error:String(err)})}
}
