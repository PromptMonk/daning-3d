// Offline WebGL render fixture. No file URLs, existing tabs or external resources.
const {chromium}=require('playwright-core')
const fs=require('node:fs')
const assert=require('node:assert/strict')
process.chdir(__dirname)
const source=path=>fs.readFileSync(path,'utf8')
const {body:modules,template}=require('./bundle.cjs')
const test=template.replace('<!--GALLERY-->','<section id="gallery"><span id="notice"></span><button id="retry"></button><input type="radio" id="snap-winterNight"></section>')
const fixture=source('boot.js')+'\n;window.daning.start(function(){\n'+modules+`
window.sceneTest={light,go,modeTo,jumpTo,clock:()=>({minutes,solar,playing}),phase:()=>phase.value,elapsed:()=>elapsed.value,readStill:pixels=>renderer.readRenderTargetPixels(still,0,0,still.width,still.height,pixels),state:()=>[season.value,night.value,...state],ready:()=>!queued&&!tween}
window.sceneTest.direction=()=>({sun:bearing(solarRay),lighting:bearing(sunDir.value),camera:bearing(camera.getWorldDirection(V())),screen:skySun.value.toArray()})
window.sceneTest.motion=()=>({...cityMotion.clocks})
window.sceneTest.detail=()=>({roads:roads.visible,trim:closeDetails.filter(m=>m.visible).length,index})
window.sceneTest.population=()=>({...cityMotion.population})
window.sceneTest.fireTime=()=>fireworks.time
window.sceneTest.fireAt=(t,withMotion=false)=>{
 clearTimeout(motionTimer);cancelAnimationFrame(motionFrame)
 fireworks.advance(t-fireworks.time)
 if(withMotion)sceneTest.sample(t)
 else drawWeather()
}
window.sceneTest.lampCycle=()=>{
 const saved=minutes,{rise,set}=solar
 const levels=[0,rise-20,rise-10,rise,rise+10,720,set-10,set,set+10,set+20,1440]
  .map(m=>{setMinutes(m);return streetLight.value})
 setMinutes(saved)
 return levels
}
window.sceneTest.geography=()=>{
 const paths=walks.slice(0,4).map(([,w,c])=>c.getSpacedPoints(200).filter(p=>isOpenWater(p.x,p.z)).map(p=>[p.x,p.z].map(Math.round)))
 const offIsland=roosts.filter(p=>!onIsland(p.x,p.z))
 const visitors=shoreVisitors.filter(p=>isOpenWater(p.x,p.z))
 const crossings=streets.map(({p,half})=>bank.filter(v=>inStroke(p,2*half,v.x,v.z)).length)
 const laps=cityMotion.tracks.map(({lap,locate})=>{
  const water=[]
  for(let s=0;s<lap;s+=.05)locate(s,1,(x,y,z)=>{if(isOpenWater(x,z))water.push([x,z])})
  return water.length
 })
 // The T entrances must not carry curb pixels into the through lanes.
 const intrusions=[]
 for(const {name,p,dir,setback} of sideStreets.joins){
  for(let d=0;d<setback;d+=.075)for(let offset=-1.35;offset<=1.35;offset+=.085){
   const [x,z]=shift(p,dir,d,offset)
   if(!nearStreet(x,z,-.42))continue
   const [r,g,b]=ctx.getImageData((x+72)*scale,(z+87)*scale,1,1).data
   if(b>133&&r>b+26&&g<b+46)intrusions.push(name)
  }
 }
 return {paths,offIsland,visitors,crossings,laps,joins:sideStreets.joins.length,intrusions:[...new Set(intrusions)]}
}
window.sceneTest.activity=()=>cityMotion.meadow.activity
window.sceneTest.playAt=t=>{cityMotion.clocks.walkers=t;cityMotion.update();drawWeather()}
window.sceneTest.playArea=()=>{
 const errors=[]
 const saved=cityMotion.clocks.walkers
 for(let i=0;i<360;i++){
  cityMotion.clocks.walkers=i*.067;cityMotion.update()
  const kids=cityMotion.meadow.positions
  if(kids.length!==4)throw Error('Missing daytime actors')
  for(const [x,z] of kids){
   const border=-20-.049*(z+12)**2
   if(!Number.isFinite(x+z)||isOpenWater(x,z)||!inPath(parkBoundary,x,z)||onWalk(x,z,.34)||nearStreet(x,z,.44))errors.push(['off lawn',x,z])
   if(x>border-.28&&x<border+2.41)errors.push(['parterre',x,z])
   if(season.value===0&&((x+19.2)/2.58)**2+((z+10)/1.53)**2<1)errors.push(['tulips',x,z])
   if(season.value===3&&Math.hypot(x+23.63,z+10.97)<.68)errors.push(['snowman',x,z])
   if(kids.filter(([a,b])=>Math.hypot(x-a,z-b)<.32).length!==1)errors.push(['overlap',x,z])
  }
 }
 cityMotion.clocks.walkers=saved;cityMotion.update()
 return errors.slice(0,3)
}
window.sceneTest.trafficAt=t=>{cityMotion.clocks.traffic=t;cityMotion.update();drawWeather()}
window.sceneTest.jogAt=t=>{cityMotion.clocks.runners=t;cityMotion.clocks.walkers=t;cityMotion.update();drawWeather()}
window.sceneTest.sample=t=>{
 for(const id of layers)cityMotion.clocks[id]=t
 phase.value=t;cityMotion.update()
 flowing=true;drawWeather();flowing=false
}
window.sceneTest.rewind=()=>{
 for(const id of layers)cityMotion.clocks[id]=0
 phase.value=0;cityMotion.update();schedule()
}
})`
async function comparison(browser,filename,cards){
 const page=await browser.newPage({viewport:{width:1604,height:904},offline:true})
 await page.setContent(`<style>
 body{margin:0;display:grid;grid-template-columns:1fr 1fr;gap:4px;background:#171513}
 figure{margin:0;position:relative}img{width:800px;height:450px;display:block}
 figcaption{position:absolute;top:23px;left:28px;display:flex;gap:13px;align-items:center;color:#fff6e5;letter-spacing:4px;font:24px SimSun,serif;text-shadow:0 1px 6px #111}
 span{font:14px Georgia,serif;text-transform:uppercase;letter-spacing:3px}
 i{width:25px;height:1px;background:currentColor}
 </style>`+cards.map(([id,cn,en,tone])=>`<figure>
  <img src="data:image/jpeg;base64,${fs.readFileSync(id+'.jpg').toString('base64')}">
  <figcaption>${cn}<i style="color:${tone}"></i><span style="color:${tone}">${en}</span></figcaption></figure>`).join(''))
 await page.screenshot({path:filename,quality:95})
 await page.close()
}
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
 try{
  const errors=[]
  if(process.argv.includes('--check-build')){
   const html=source('../Daning.html')
   for(const safe of [false,true]){
    const page=await browser.newPage({viewport:{width:1280,height:720},offline:true,reducedMotion:safe?'reduce':'no-preference'})
    page.on('pageerror',err=>errors.push(err.message))
    page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
    await page.setContent(safe?html.replace('const safe=new URLSearchParams(location.search).has(\'safe\')','const safe=true'):html)
    await page.waitForFunction(()=>document.body.classList.contains('live'))
    await require('./check-music.cjs')(page,safe)
    assert.equal(await page.evaluate(()=>document.getElementById('waves').hidden),safe)
    assert.equal(await page.evaluate(()=>document.getElementById('drift').hidden),safe)
    const click=id=>page.evaluate(id=>document.getElementById(id).click(),id)
    const next=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))))
    for(const id of ['spring','summer','autumn','winter']){
     for(const lamp of ['rise','day','set','night']){
      await click(id);await click(lamp)
      await next()
      await click('showStill')
      const name=lamp==='rise'||lamp==='set'?id+(lamp==='rise'?'Rise':'Set'):
       id==='spring'?(lamp==='day'?'view':'night'):id+(lamp==='night'?'Night':'')
      await page.waitForFunction(name=>{
       const pic=document.getElementById('image-snap-'+name)
       return pic.naturalWidth>0&&pic.offsetWidth>0
      },name)
      await click('retry')
      await page.waitForFunction(()=>document.body.classList.contains('live'))
     }
    }
    const range=page.locator('#hours')
    const rect=await range.boundingBox()
    await page.mouse.move(rect.x+20,rect.y+10)
    await page.mouse.down()
    await page.mouse.move(rect.x+rect.width/2,rect.y+10,{steps:4})
    await page.mouse.up()
    assert.ok(Math.abs(Number(await range.inputValue())-720)<6)
    await range.focus()
    await page.keyboard.press('End')
    assert.equal(await range.inputValue(),'1440')
    await click('playTime')
    await page.waitForFunction(()=>+document.getElementById('hours').value<100)
    await click('speed')
    assert.equal(await page.locator('#speed').innerText(),'2×')
    await page.keyboard.press('Home')
    assert.equal(await range.inputValue(),'0')
    assert.equal(await page.locator('#playTime').getAttribute('aria-pressed'),'false')
    await page.keyboard.press('ArrowRight')
    assert.equal(await range.inputValue(),'1')
    await click('set');await next()
    assert.equal(await page.locator('#timeNow').innerText(),await page.locator('#setAt').innerText())
    await click('night')
    assert.equal(await page.locator('#birdCaption').textContent(),'夜宿鸟巢')
    assert.equal(await page.locator('#birdView').getAttribute('data-view'),'14')
    const pins=page.locator('#pins button')
    for(const [mode,name] of [['地标','住宅街区'],['交通','南北高架路']]){
     await page.locator('aside button').filter({hasText:mode}).click()
     const pin=pins.filter({hasText:name})
     await pin.click()
     await pin.waitFor({state:'hidden'})
     assert.ok(await page.locator('#legend').isHidden())
     assert.ok(await page.locator('body.live #model').isVisible())
    }
    await click('reset');await next()
    if(!safe){
     const layers=['traffic','walkers','runners','waves','birds']
     const flags=()=>page.evaluate(ids=>ids.map(id=>document.getElementById(id).getAttribute('aria-pressed')),layers)
     assert.deepEqual(await flags(),layers.map(()=>'true'))
     await page.locator('#motion').click()
     await page.locator('#walkers').click()
     await page.locator('#runners').click()
     await page.locator('#master').click()
     assert.deepEqual(await flags(),layers.map(()=>'false'))
     await page.locator('#master').click()
     assert.deepEqual(await flags(),['true','false','false','true','true'])
     await click('runners')
     await click('walkers');await page.keyboard.press('Escape')
     await click('drift')
     await click('musicToggle')
     await click('cycle')
     await page.waitForFunction(()=>document.getElementById('spring').getAttribute('aria-pressed')==='true',null,{timeout:13000})
     await page.waitForFunction(()=>!document.querySelector('.seasonFade'))
     await page.waitForFunction(()=>document.getElementById('musicTitle').textContent==='樱雨初晴'&&
      Math.abs(audioProbe.events.at(-1).duration-160/3)<.08&&audioProbe.live.size===1)
     await click('musicToggle')
     assert.equal(await page.evaluate(()=>document.getElementById('night').getAttribute('aria-pressed')),'true')
     await page.keyboard.press('2')
     await page.waitForFunction(()=>!document.querySelector('.seasonFade'))
     assert.deepEqual(await page.evaluate(()=>['cycle','summer','drift','waves'].map(id=>document.getElementById(id).getAttribute('aria-pressed'))),['false','true','true','true'])
     await click('rise');await click('playTime')
     await page.waitForFunction(()=>document.getElementById('period').textContent==='清晨')
     await click('playTime');await click('waves');await click('drift')
     console.log('Autoplay, motion layers, keyboard and manual stop passed')
     await page.setViewportSize({width:390,height:844});await click('set');await page.waitForTimeout(1200);await next()
     await page.screenshot({path:'mobile.jpg',quality:92})
     await page.locator('#musicOpen').click()
     await page.locator('#musicToggle').click()
     await page.waitForFunction(()=>document.getElementById('musicPanel').classList.contains('sounding'))
     await page.screenshot({path:'music-mobile.jpg',quality:92})
     await page.locator('#musicPlay').click()
     await page.keyboard.press('Escape')
     await page.locator('#motion').click()
     await page.locator('#life').waitFor({state:'visible'})
     await page.screenshot({path:'motion-mobile.jpg',quality:92})
     await page.locator('[data-view="11"]').click()
     assert.ok(await page.locator('#life').isHidden())
     for(const width of [320,356,380,390,746,851,1001,1081,1280,1440]){
      await page.setViewportSize({width,height:800})
      const layout=await page.evaluate(()=>{
       const logo=document.querySelector('header .brand')
       const box=logo.getBoundingClientRect(),header=document.querySelector('header').getBoundingClientRect()
       const clear=['musicBar','seasons'].every(id=>{
        const r=document.getElementById(id).getBoundingClientRect()
        return header.right<=r.left||header.bottom<=r.top
       })
       return {ok:logo.naturalWidth===307&&box.height>=29&&Math.abs(box.width/box.height-307/250)<.01&&clear,
        right:header.right,controls:document.getElementById('musicBar').getBoundingClientRect().left}
      })
      assert.ok(layout.ok,'Brand layout at '+width+'px '+JSON.stringify(layout))
     }
     console.log('Brand and controls clear at all tested widths from 320 to 1440 px.')
    }
    await page.setViewportSize({width:1280,height:720})
    await click('day');await click('fireworks')
    assert.equal(await page.locator('#fireworks').getAttribute('aria-pressed'),'true')
    assert.equal(await range.inputValue(),'1260')
    await page.waitForTimeout(3300)
    assert.ok(await page.locator('body.live #model').isVisible())
    await click('day')
    assert.equal(await page.locator('#fireworks').getAttribute('aria-pressed'),'false')
    await page.close()
    console.log('All seasons, fireworks, dawn/noon/dusk/night previews, midnight, speed, keys and resume passed. Safe mode:',safe)
   }
   const lite=await browser.newPage({viewport:{width:390,height:844},offline:true,javaScriptEnabled:false})
   await lite.setContent(source('../Daning-lite.html'))
   await lite.locator('.caption .brand').waitFor({state:'visible'})
   await lite.waitForFunction(()=>document.querySelector('.caption .brand').naturalWidth===307)
   await lite.locator('label[for="snap-winterSet"]').click()
   await lite.locator('#image-snap-winterSet').waitFor({state:'visible'})
   await lite.waitForFunction(()=>document.getElementById('image-snap-winterSet').naturalWidth>0)
   for(const id of ['housing','shops','expressway','expressway-night']){
    await lite.locator('label[for="snap-'+id+'"]').click()
    await lite.locator('#image-snap-'+id).waitFor({state:'visible'})
    await lite.waitForFunction(name=>document.getElementById('image-snap-'+name).naturalWidth>0,id)
   }
   await lite.close()
   console.log('No-script lite gallery passed')
   assert.deepEqual(errors,[])
   return
  }
  const p=await browser.newPage({viewport:{width:1440,height:810},offline:true,reducedMotion:'reduce'})
  p.on('pageerror',err=>{console.error(err);errors.push(err.message)})
  p.on('console',msg=>{if(msg.type()==='error'){console.error(msg.text());errors.push(msg.text())}})
  await p.setContent(test)
  await p.addScriptTag({content:source('../node_modules/three/build/three.min.js')})
  await p.addScriptTag({content:fixture})
  const settle=()=>p.waitForFunction(()=>window.sceneTest?.ready()&&document.body.classList.contains('live'),null,{timeout:30000})
  await settle()
  if(process.argv.includes('--preview')){
   for(const name of ['expressway','traffic','jogging','motion'])await require('./motion-preview.cjs')(p,settle,name)
   assert.deepEqual(errors,[])
   return
  }
  const state=()=>p.evaluate(()=>sceneTest.state())
  const initial=await state()
  const geo=await p.evaluate(()=>sceneTest.geography())
  assert.equal(geo.joins,5)
  assert.deepEqual(geo.intrusions,[],'Sidewalk enters through lane')
  assert.deepEqual(geo.laps,[0,0,0],'Both sides of the running paths must stay on land')
  assert.deepEqual(geo.paths,[[],[],[],[]],'Pedestrian routes must stay on land')
  assert.deepEqual(geo.offIsland,[],'Roosts should be on islands')
  assert.deepEqual(geo.visitors,[],'Shore visitors must stay on land')
  assert.ok(geo.crossings.every(n=>n===0),'Surface roads should not cross the lake')
  const before=await p.evaluate(()=>document.getElementById('model').toDataURL('image/jpeg',.9))
  const timeLabels={}
  async function render(name){
   await settle()
   const frame=await p.evaluate(()=>document.getElementById('model').toDataURL('image/jpeg',.93).split(',')[1])
   const bytes=Buffer.from(frame,'base64')
   assert.ok(bytes.length>80000)
   fs.writeFileSync(name+'.jpg',bytes)
   timeLabels[name]=await p.locator('#timeNow').textContent()
   console.log(name,bytes.length,timeLabels[name])
  }
  const click=id=>p.evaluate(id=>document.getElementById(id).click(),id)
  if(process.argv.includes('--fireworks')){
   await click('fireworks');await settle()
   assert.equal((await p.evaluate(()=>sceneTest.clock())).minutes,1260)
   const sample=t=>p.evaluate(t=>sceneTest.fireAt(t),t)
   assert.equal(await p.locator('#fireworks').getAttribute('aria-pressed'),'true')
   assert.equal((await p.evaluate(()=>sceneTest.detail())).index,26)
   await p.waitForFunction(()=>sceneTest.fireTime()>.44)
   const frame=()=>p.evaluate(()=>document.getElementById('model').toDataURL())
   await sample(0);const dark=await frame()
   await sample(2.29);assert.ok((await frame())!==dark,'No visible burst')
   await sample(26);assert.ok((await frame())===dark,'Lingering fireworks')
   for(const [t,name] of [[.88,'lift'],[2.29,'gold'],[4.69,'pair'],[7.89,'willow'],[10.83,'trio'],[22.68,'finale']]){
    await sample(t)
    await render('fireworks-'+name)
    if(name==='trio')await p.screenshot({path:'fireworks-ui.jpg',quality:95})
   }
   await p.setViewportSize({width:390,height:844});await settle()
   await sample(10.83)
   await p.screenshot({path:'fireworks-mobile.jpg',quality:94})
   await p.setViewportSize({width:1440,height:810});await settle()
   await click('fireworks');await settle()
   assert.equal((await p.evaluate(()=>sceneTest.detail())).index,0)
   await p.evaluate(()=>sceneTest.jumpTo(1380))
   await click('fireworks');await settle()
   assert.equal((await p.evaluate(()=>sceneTest.clock())).minutes,1380)
   for(const id of ['summer','autumn','winter','spring']){
    await click(id);await settle()
    await sample(10.83)
    assert.equal(await p.locator('#fireworks').getAttribute('aria-pressed'),'true')
   }
   await click('day');await settle()
   assert.equal(await p.locator('#fireworks').getAttribute('aria-pressed'),'false')
   assert.equal((await p.evaluate(()=>sceneTest.detail())).index,0)
   if(process.argv.includes('--reel')){
    await click('fireworks');await settle()
    await require('./motion-preview.cjs')(p,settle,'fireworks')
   }
   assert.deepEqual(errors,[])
   return
  }
  // Test-only camera positions. No markers or extra controls in the viewer.
  const lawnViews=[
    ['spring','放风筝',[-15.55,1.63,-12.65,1.36,.447,10.62],0],
    ['summer','踢足球',[-15.55,.36,-12.65,1.36,.515,9.1],2.93],
    ['autumn','捡树叶',[-15.55,.37,-12.65,1.28,.484,9.15],0],
    ['winter','打雪仗',[-22.25,.81,-11.55,1.04,.415,9.68],.15]
  ]
  async function checkMeadow(){
   const cards=[]
   for(const [i,[id,label,cam,t]] of lawnViews.entries()){
    await click(id);await settle()
    // Reduced-motion sessions start paused. A season change must still
    // replace both the children and their props before the next frame.
    assert.equal(await p.evaluate(()=>sceneTest.activity()),i)
    await p.evaluate(cam=>sceneTest.go(-1,cam),cam);await settle()
    assert.deepEqual(await p.evaluate(()=>sceneTest.playArea()),[],id+' must remain on open grass')
    const sample=t=>p.evaluate(t=>{
     sceneTest.playAt(t)
     return document.getElementById('model').toDataURL('image/jpeg',.91)
    },t)
    const frame=await sample(t)
    assert.ok(frame!==await sample(t+.68),id+' activity must move')
    assert.ok(frame===await sample(t),id+' should rewind without stale props')
    await render('children-'+id)
    cards.push(['children-'+id,label,id,'#fff4cc'])
    const {solar}=await p.evaluate(()=>sceneTest.clock())
    for(const [m,activity] of [[solar.set,-1],[479,-1],[480,i],[720,i]]){
     await p.evaluate(m=>sceneTest.jumpTo(m),m);await settle()
     assert.equal(await p.evaluate(()=>sceneTest.activity()),activity)
    }
   }
   await comparison(browser,'children.jpg',cards)
   await click('spring');await p.evaluate(()=>{sceneTest.rewind();sceneTest.go(0)});await settle()
  }
  if(process.argv.includes('--meadow')){
   await checkMeadow()
   const grid=lawnViews.map(([id,label,cam])=>[id,cam,720,label])
   await require('./motion-preview.cjs')(p,settle,'children',grid)
   assert.deepEqual(errors,[])
   return
  }
  async function streetDetails(){
   await click('spring');await click('day')
   for(const [id,name] of [[24,'housing'],[21,'shops'],[23,'expressway']]){
    await p.evaluate(n=>sceneTest.go(n),id)
    await render(name)
    if(id===21)continue
    await click('night');await render(name+'-night')
    await click('day');await settle()
   }
   await p.evaluate(()=>sceneTest.go(0));await settle()
   await comparison(browser,'building-details.jpg',[['housing','住宅街区','Homes','#ffdc8c'],['shops','临街商铺','Shops','#a8e7d2'],['expressway','高架标线','Day','#ffdc8c'],['expressway-night','夜间照明','Night','#b8e7fb']])
  }
  async function streetLife(){
   await p.evaluate(()=>{sceneTest.rewind();sceneTest.go(25)})
   await render('jogging')
   await p.evaluate(()=>sceneTest.go(-1,[28,0,-30,Math.PI/2,1.35,24]))
   await render('branch-street')
   await p.evaluate(()=>sceneTest.go(-1,[32,.4,44,Math.PI/2,1.2,27]))
   await render('tunnel-street')
   await p.evaluate(()=>sceneTest.go(0));await settle()
   await comparison(browser,'street-life.jpg',[['expressway','南北高架','Traffic','#ffdc8c'],['jogging','公园慢跑','Jogging','#a8e7d2'],['branch-street','大宁路口','Junction','#ffdc8c'],['tunnel-street','万荣路地道','Tunnel','#b8e7fb']])
  }
  if(process.argv.includes('--junctions')){
   await p.evaluate(()=>sceneTest.go(23))
   await render('expressway')
   await streetLife()
   assert.deepEqual(errors,[])
   return
  }
  if(process.argv.includes('--details')){
   await streetDetails()
   for(const width of [1440,390]){
    await p.setViewportSize({width,height:width===390?844:810})
    for(const mode of [1,2]){
     await p.evaluate(m=>sceneTest.modeTo(m),mode);await settle()
     console.log(width,mode,await p.locator('#pins button:visible').allTextContents())
     const file=(mode===1?'district':'transport')+(width===390?'-mobile':'-ui')
     await p.screenshot({path:file+'.jpg',quality:94})
    }
   }
   assert.deepEqual(errors,[])
   return
  }
  const population=()=>p.evaluate(()=>sceneTest.population())
  for(const [i,id] of ['spring','summer','autumn','winter'].entries()){
   await click(id)
   await settle()
   assert.deepEqual(await state(),[i,+(i>0),...initial.slice(2)])
   await click('day')
   await render(i?id:'view')
   assert.deepEqual(await p.evaluate(()=>sceneTest.lampCycle()),[1,1,.5,0,0,0,0,0,.5,1,1],id+' street lighting')
   const day=await population()
   assert.equal(day.airborne,9)
   assert.equal(day.walking,92)
   assert.equal(day.running,6)
   assert.equal(day.children,4)
   if(id==='summer'){
    const noon=await p.evaluate(()=>document.getElementById('model').toDataURL('image/jpeg',.91))
    await click('drift')
    await p.waitForFunction(()=>sceneTest.elapsed()>.18)
    assert.ok(noon!==await p.evaluate(()=>document.getElementById('model').toDataURL('image/jpeg',.91)),'Keep daylight fireflies available')
    await click('drift');await settle()
   }
   assert.ok(day.shore>10)
   if(i===0||i===3)await p.screenshot({path:(i?'winter':'overview')+'-ui.jpg',quality:94})
   const clock=()=>p.evaluate(()=>sceneTest.clock())
   const direction=()=>p.evaluate(()=>sceneTest.direction())
   for(const event of ['rise','set']){
    await click(event)
    await settle()
    const {minutes,solar}=await clock()
    assert.equal(minutes,solar[event])
    assert.equal((await population()).airborne,0)
    assert.ok(solar.rise>240&&solar.rise<440&&solar.set>960&&solar.set<1170)
    const aim=await direction()
    console.log(id,event,'bearing',aim.sun.toFixed(1))
    assert.ok(Math.abs(aim.sun-(event==='rise'?90:270))<32)
    assert.ok(Math.abs(aim.sun-aim.camera)<.001&&Math.abs(aim.sun-aim.lighting)<.001)
    assert.ok(aim.screen[3]>.96&&Math.abs(aim.screen[0]-.5)<.001&&aim.screen[1]<1)
    await render(id+(event==='rise'?'Rise':'Set'))
    if(i===0)await p.screenshot({path:event+'-ui.jpg',quality:94})
    await p.evaluate(m=>sceneTest.jumpTo(m),event==='rise'?solar.set:solar.rise)
    await settle()
    const away=await direction()
    assert.equal(away.camera,aim.camera)
    assert.equal(away.screen[3],0,'A sun behind the camera must be hidden')
   }
   await p.evaluate(()=>sceneTest.go(0));await settle()
   await click('night')
   await render(i?id+'Night':'night')
   const night=await population()
   assert.equal(night.airborne,0)
   assert.equal(night.running,1)
   assert.equal(night.children,0)
   for(const group of ['walking','shore'])assert.ok(night[group]>0&&night[group]<day[group]*.33)
   console.log(id,'park at noon / 21:00',day,night)
   assert.deepEqual(await state(),[i,1,...initial.slice(2)])
   const snapshot=()=>p.evaluate(()=>document.getElementById('model').toDataURL('image/jpeg',.91))
   const still=await snapshot()
   await click('drift')
   await p.waitForFunction(()=>sceneTest.elapsed()>.18)
   const a=await snapshot()
   assert.ok(a!==still,id+' effect is invisible')
   if(process.argv.includes('--motion'))await p.screenshot({path:require('node:path').join(require('node:os').tmpdir(),'daning-'+id+'.jpg'),quality:94})
   await p.waitForFunction(()=>sceneTest.elapsed()>.43)
   assert.ok(a!==await snapshot(),id+' effect must move')
   await click('drift');await settle()
   assert.ok(still===await snapshot(),id+' effect should stop without trails')
  }
  const matched=await p.evaluate(()=>{
   document.getElementById('showStill').onclick()
   const checked=document.getElementById('snap-winterNight').checked
   document.getElementById('retry').onclick()
   return checked
  })
  assert.ok(matched)
  await settle()
  await p.evaluate(()=>{sceneTest.light(0);sceneTest.go(1)})
  await settle()
  assert.equal((await state())[0],3)
  await p.keyboard.press('1')
  await settle()
  assert.deepEqual((await state()).slice(0,2),[0,0])
  await p.evaluate(()=>sceneTest.go(0))
  await settle()
  assert.deepEqual(await state(),initial)
  const after=await p.evaluate(()=>document.getElementById('model').toDataURL('image/jpeg',.9))
  assert.ok(before===after,'Original scene should be restored pixel for pixel')
  const manualTime=async m=>{await p.evaluate(m=>sceneTest.jumpTo(m),m);await settle()}
  await manualTime(0)
  const late=await population()
  assert.equal(late.airborne,0)
  assert.equal(late.running,0)
  assert.ok(await p.locator('#runnerView').isHidden())
  assert.ok(late.walking>0&&late.walking+late.shore<9)
  const midnight=await p.evaluate(()=>document.getElementById('model').toDataURL('image/jpeg',.9))
  await manualTime(1440)
  assert.deepEqual(await population(),late)
  assert.ok(midnight===await p.evaluate(()=>document.getElementById('model').toDataURL('image/jpeg',.9)),'No jump at midnight')
  await manualTime(1070)
  await click('winter');await settle()
  assert.equal(await p.locator('#timeNow').innerText(),'17:50')
  await click('day');await settle()
  for(const [i,name] of ['lake','circus','mall','places'].entries()){
   await click(['summer','spring','autumn','spring'][i])
   await p.evaluate(n=>sceneTest.go(n),i===3?8:i+1)
   await render(name)
   if(name==='places'){
    await p.evaluate(()=>sceneTest.modeTo(1));await settle()
    await p.screenshot({path:'district-ui.jpg',quality:94})
    await p.locator('#pins button').filter({hasText:'住宅街区'}).click();await settle()
    assert.deepEqual(await p.evaluate(()=>sceneTest.detail()),{roads:false,trim:2,index:24})
    await p.evaluate(()=>sceneTest.modeTo(2));await settle()
    await p.screenshot({path:'transport-ui.jpg',quality:94})
    assert.equal(await p.locator('#pins button:visible').count(),7)
    assert.ok(await p.locator('#legend').isVisible())
    assert.deepEqual(await p.evaluate(()=>sceneTest.detail()),{roads:true,trim:0,index:9})
    await p.locator('#pins button').filter({hasText:'南北高架路'}).click();await settle()
    assert.deepEqual(await p.evaluate(()=>sceneTest.detail()),{roads:false,trim:2,index:23})
    assert.ok(await p.locator('#legend').isHidden())
    await click('winter');await render('expressway-winter')
    await click('spring');await settle()
    await p.evaluate(()=>sceneTest.modeTo(2));await settle()
    await p.getByText('上海马戏城站',{exact:true}).click();await settle()
    await click('northUp');await settle()
    assert.ok(Math.cos((await p.evaluate(()=>sceneTest.direction())).camera*Math.PI/180)>.9999)
    assert.ok(await p.locator('#ruler').isVisible())
    await click('plus');await settle()
    assert.ok((await p.locator('#ruler').innerText()).includes('米'))
    await p.setViewportSize({width:390,height:844})
    await p.evaluate(()=>sceneTest.modeTo(1));await settle()
    await p.locator('#pins button').filter({hasText:'住宅街区'}).waitFor({state:'visible'})
    await p.screenshot({path:'district-mobile.jpg',quality:94})
    await p.evaluate(()=>sceneTest.modeTo(2));await settle()
    await p.waitForFunction(()=>document.getElementById('model').width===390)
    await p.screenshot({path:'transport-mobile.jpg',quality:94})
    console.log('Mobile',await state(),await p.locator('#pins button:visible').allTextContents())
    assert.equal(await p.locator('#pins button:visible').count(),7,'Mobile should show every road and station')
    await p.setViewportSize({width:1440,height:810})
    await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true)))))
    await settle()
    await p.evaluate(()=>sceneTest.modeTo(0));await settle()
   }
   if(name==='lake'){
    await p.evaluate(()=>{
     const canvas=document.getElementById('model')
     window.frame=()=>{
      const context=canvas.getContext('webgl2'),pixels=new Uint8Array(canvas.width*canvas.height*4)
      context.readPixels(0,0,canvas.width,canvas.height,context.RGBA,context.UNSIGNED_BYTE,pixels)
      return pixels
     }
     window.startFrame=frame()
     document.getElementById('waves').onclick()
    })
    await p.waitForFunction(()=>sceneTest.phase()>.25)
    const change=await p.evaluate(()=>{
     const f=frame(),w=document.getElementById('model').width
     const raw=new Uint8Array(f.length)
     sceneTest.readStill(raw)
     let lake=0,top=0,other=0
     for(let i=0;i<f.length;i+=4)if(Math.abs(f[i+1]-startFrame[i+1])>3){
      if(raw[i+3]!==244)other++
      if(i/4/w>630)top++
      else lake++
     }
     document.getElementById('waves').onclick()
     return {lake,top,other}
    })
    console.log('Wave pixels',change)
    assert.ok(change.lake>2500&&change.top===0&&change.other===0)
    await settle()
    const frozen=await p.evaluate(()=>sceneTest.phase())
    await p.waitForTimeout(220)
    assert.equal(await p.evaluate(()=>sceneTest.phase()),frozen)
    await p.evaluate(()=>sceneTest.rewind());await settle()
    assert.ok(await p.evaluate(()=>frame().every((value,i)=>value===startFrame[i])))
   }
  }
  // Even while motion is paused, the seasonal clock must place every actor.
  const {solar}=await p.evaluate(()=>sceneTest.clock())
  await manualTime(solar.rise+12)
  const dawn=await population()
  assert.ok(dawn.airborne>0&&dawn.airborne<9)
  await manualTime(720)
  await p.evaluate(()=>sceneTest.go(13))
  await render('park-day')
  const noon=await population()
  await manualTime(1260)
  await render('park-night')
  const night=await population()
  await manualTime(solar.set-12)
  const dusk=await population()
  assert.equal(dusk.airborne,dawn.airborne)
  assert.ok(noon.walking>dusk.walking&&dusk.walking>night.walking&&night.walking>late.walking)
  await manualTime(1260)
  await click('motion');await click('birdView')
  await render('park-nests')
  assert.equal((await state()).at(-1),8.6)
  for(const id of ['summer','autumn','winter','spring']){
   await click(id);await settle()
   assert.deepEqual(await population(),night)
   if(id==='winter')await render('park-nests-winter')
  }
  await click('birds');await p.waitForTimeout(230);await click('birds')
  assert.equal((await p.evaluate(()=>sceneTest.motion())).birds,0)
  await manualTime(720)
  assert.deepEqual(await population(),noon)
  assert.equal(await p.locator('#birdView').getAttribute('data-view'),'12')
  console.log('Park at dawn, dusk, midnight',dawn,dusk,late)
  await streetDetails()
  await streetLife()
  await checkMeadow()
  const layers=['traffic','walkers','runners','waves','birds']
  for(const [idx,id] of layers.entries()){
   await click('motion')
   await p.locator('[data-view]').nth(idx).click()
   await settle()
   const start=await p.evaluate(()=>{window.startFrame=frame();return sceneTest.motion()})
   await click(id)
   await p.waitForFunction(({id,t})=>sceneTest.motion()[id]>t+.46,{id,t:start[id]})
   await click(id);await settle()
   const end=await p.evaluate(()=>sceneTest.motion())
   for(const other of layers)if(id!==other)assert.equal(end[other],start[other])
   const pixels=await p.evaluate(()=>frame().reduce((s,v,i)=>s+Number(i%4===1&&Math.abs(v-startFrame[i])>5),0))
   console.log(id,'changed pixels:',pixels)
   assert.ok(pixels>120,id+' should move in close-up')
   await render('motion-'+id)
   if(id==='traffic'){
    await p.evaluate(()=>sceneTest.trafficAt(4.8))
    await render('traffic-green')
    await p.evaluate(()=>sceneTest.trafficAt(8.6))
    await render('traffic-amber')
    await p.evaluate(()=>sceneTest.trafficAt(1))
    await click('night')
    await render('motion-street-night')
    await click('day');await settle()
   }
  }
  await p.evaluate(()=>sceneTest.go(0));await settle()
  await click('motion');await click('master');await settle()
  await p.screenshot({path:'motion-ui.jpg',quality:94})
  await comparison(browser,'park-hours.jpg',[['park-day','午间漫步','12:00','#ffdc8c'],['park-night','夜间散步','21:00','#b8e7fb'],['motion-birds','湖上飞鸟','12:00','#ffdc8c'],['park-nests','夜宿鸟巢','21:00','#b8e7fb']])
  await comparison(browser,'motion.jpg',[['motion-traffic','街道车流','Traffic','#ffdc8c'],['motion-walkers','漫步行人','Walk','#a8e7d2'],['motion-waves','湖面水鸟','Ripples','#b8e7fb'],['motion-birds','湖上飞鸟','Flight','#ffbdc0']])
  assert.equal(errors.length,0)
  await comparison(browser,'seasons.jpg',[['view','春樱','Spring','#ffb7c7'],['summer','夏荷','Summer','#91e5c4'],['autumn','秋枫','Autumn','#ffc477'],['winter','冬雪','Winter','#bfe0ff']])
  await comparison(browser,'day-cycle.jpg',[['springRise','向东看日出',timeLabels.springRise,'#fff4cc'],['view','正午',timeLabels.view,'#ffdfaa'],['springSet','向西看日落',timeLabels.springSet,'#fff6cf'],['night','夜晚',timeLabels.night,'#a7d1ff']])
  console.log('Four seasons, solar events, midnight continuity, effects, viewpoint and reset verified.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
