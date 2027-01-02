// Optional demo reel. All four views are real WebGL renders at the same fixed
// timestamps. Chromium encodes each opaque frame. Only the WebP container is
// assembled here, without extra codecs or an ffmpeg installation.
const fs=require('node:fs')
const assert=require('node:assert/strict')
function bytes(n,size=3){
 const b=Buffer.alloc(size)
 b.writeUIntLE(n,0,size)
 return b
}
function chunk(name,...parts){
 const data=Buffer.concat(parts)
 return Buffer.concat([Buffer.from(name),bytes(data.length,4),data,Buffer.alloc(data.length%2)])
}
function imageBytes(buffer){
 for(let i=12;i+8<=buffer.length;){
  const end=i+8+buffer.readUInt32LE(i+4)
  if(buffer.toString('ascii',i,i+4)==='VP8 ')return buffer.subarray(i,end+end%2)
  i=end+end%2
 }
 throw Error('Expected a lossy WebP frame')
}
module.exports=async function preview(page,settle,name='motion',grid){
 const express=name==='expressway',jogging=name==='jogging',single=name!=='motion'&&!grid
 const display=name==='fireworks'
 const [width,height,frames,ms]=grid?[1024,576,156,50]:display?[768,432,240,50]:jogging?[768,432,104,44]:single?[768,432,express?94:214,66]:[1024,576,64,60]
 const size=Buffer.concat([bytes(width-1),bytes(height-1)])
 const parts=[Buffer.from('WEBP'),chunk('VP8X',bytes(2,4),size),chunk('ANIM',Buffer.alloc(6))]
 await page.setViewportSize({width:768,height:432})
 const scenes=grid|| (display?[['spring',26,1260,'大宁湖烟花']]:jogging?[['spring',25,720,'公园慢跑']]:express?[['spring',23,1260,'南北高架路']]:single?[['spring',10,720,'路口信号灯']]:[
  ['autumn',10,1260,'路口车流'],
  ['spring',13,720,'漫步行人'],
  ['summer',11,960,'湖面水鸟'],
  ['spring',12,730,'湖上飞鸟']
 ])
 for(const [i,[season,cam,time,label]] of scenes.entries()){
  await page.evaluate(({season,cam,time})=>{
   document.getElementById(season).click()
   sceneTest.jumpTo(time)
   if(Array.isArray(cam))sceneTest.go(-1,cam)
   else sceneTest.go(cam)
  },{season,cam,time})
  await settle()
  const encoded=await page.evaluate(({i,width,height,frames,ms,label,single,cam})=>{
   const image=document.getElementById('model')
   if(single)return Array.from({length:frames},(_,n)=>{
    if(cam===26)sceneTest.fireAt(n*ms/1000,true)
    else if(cam===25)sceneTest.jogAt(n*ms/1000)
    else sceneTest.trafficAt(n*ms/1000)
    return image.toDataURL('image/webp',.8).split(',')[1]
   })
   if(!i)window.reel=Array.from({length:frames},()=>{
    const c=document.createElement('canvas')
    c.width=width;c.height=height
    return c.getContext('2d',{alpha:false})
   })
   const w=width/2,h=height/2,x=i%2*w,y=Math.floor(i/2)*h
   for(const [n,ctx] of reel.entries()){
    sceneTest.sample(n*ms/1000)
    ctx.drawImage(image,x+1,y+1,w-2,h-2)
    const fade=ctx.createLinearGradient(0,y,0,y+78)
    fade.addColorStop(0,'#17100fc7');fade.addColorStop(1,'#17100f00')
    ctx.fillStyle=fade;ctx.fillRect(x,y,w,78)
    ctx.fillStyle='#ebc17f';ctx.fillRect(x+20,y+19,2,16)
    ctx.fillStyle='#fff4db';ctx.font='16px "Microsoft YaHei",sans-serif'
    ctx.fillText(label,x+31,y+33)
   }
   if(i===3)return reel.map(ctx=>ctx.canvas.toDataURL('image/webp',.82).split(',')[1])
  },{i,width,height,frames,ms,label,single,cam})
  console.log('Rendered',label)
  if(encoded)for(const frame of encoded){
   parts.push(chunk('ANMF',Buffer.alloc(6),size,bytes(ms),bytes(2,1),imageBytes(Buffer.from(frame,'base64'))))
  }
 }
 const reel=chunk('RIFF',...parts)
 assert.equal(parts.length,frames+3)
 const decoded=await page.evaluate(async data=>{
  const img=new Image()
  img.src='data:image/webp;base64,'+data
  img.id='preview'
  img.style.cssText='position:fixed;inset:0;z-index:100;width:100vw;height:100vh'
  document.body.append(img)
  await img.decode()
  return [img.naturalWidth,img.naturalHeight]
 },reel.toString('base64'))
 assert.deepEqual(decoded,[width,height])
 const first=await page.screenshot()
 await page.waitForTimeout(name==='traffic'?3200:400)
 assert.ok(!first.equals(await page.screenshot()),'WebP should animate in the browser')
 await page.evaluate(()=>document.getElementById('preview').remove())
 fs.writeFileSync(name+'.webp',reel)
 console.log('Verified animated preview',decoded,reel.length)
}
