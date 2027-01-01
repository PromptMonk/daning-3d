// Offline WebGL render fixture. No file URLs, existing tabs or external resources.
const {chromium}=require('playwright-core')
const fs=require('node:fs')
const assert=require('node:assert/strict')
process.chdir(__dirname)
const source=path=>fs.readFileSync(path,'utf8')
const modules=['render','park','architecture','viewer'].map(name=>source(name+'.js')).join('\n')
const test=source('page.html.in').replace('<!--GALLERY-->','<section id="gallery"><span id="notice"></span><button id="retry"></button><input type="radio" id="snap-winterNight"></section>')
const fixture=source('boot.js')+'\n;window.daning.start(function(){\n'+modules+`
window.sceneTest={winter,light,go,modeTo,phase:()=>phase.value,readStill:pixels=>renderer.readRenderTargetPixels(still,0,0,still.width,still.height,pixels),state:()=>[snow.value,night.value,...state],ready:()=>!queued&&!tween}
})`
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
 try{
  const errors=[]
  if(process.argv.includes('--check-build')){
   const html=source('../Daning.html')
   for(const safe of [false,true]){
    const page=await browser.newPage({viewport:{width:1280,height:720},offline:true,reducedMotion:'reduce'})
    page.on('pageerror',err=>errors.push(err.message))
    page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
    await page.setContent(safe?html.replace('const safe=new URLSearchParams(location.search).has(\'safe\')','const safe=true'):html)
    await page.waitForFunction(()=>document.body.classList.contains('live'))
    assert.equal(await page.evaluate(()=>document.getElementById('waves').hidden),safe)
    await page.evaluate(()=>{
     document.getElementById('night').click()
     document.getElementById('snow').click()
    })
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))))
    await page.evaluate(()=>document.getElementById('showStill').click())
    await page.waitForFunction(()=>{
     const pic=document.getElementById('image-snap-winterNight')
     return pic.naturalWidth>0&&pic.offsetWidth>0
    })
    await page.evaluate(()=>document.getElementById('retry').click())
    await page.waitForFunction(()=>document.body.classList.contains('live'))
    await page.close()
    console.log('Offline HTML ready, snow/night preview and resume passed. Safe mode:',safe)
   }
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
  const state=()=>p.evaluate(()=>sceneTest.state())
  const initial=await state()
  const before=await p.evaluate(()=>document.getElementById('model').toDataURL('image/jpeg',.9))
  async function render(name){
   await settle()
   const frame=await p.evaluate(()=>document.getElementById('model').toDataURL('image/jpeg',.93).split(',')[1])
   const bytes=Buffer.from(frame,'base64')
   assert.ok(bytes.length>80000)
   fs.writeFileSync(name+'.jpg',bytes)
   console.log(name,bytes.length,await state())
  }
  await render('view')
  await p.screenshot({path:'overview-ui.jpg',quality:94})
  await p.evaluate(()=>sceneTest.light(1))
  await render('night')
  await p.evaluate(()=>{sceneTest.light(0);document.getElementById('snow').onclick()})
  await render('winter')
  assert.deepEqual(await state(),[1,...initial.slice(1)])
  await p.screenshot({path:'winter-ui.jpg',quality:94})
  await p.evaluate(()=>sceneTest.light(1))
  await render('winterNight')
  assert.deepEqual(await state(),[1,1,...initial.slice(2)])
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
  assert.equal((await state())[0],1)
  await p.evaluate(()=>{document.getElementById('snow').onclick();sceneTest.go(0)})
  await settle()
  assert.deepEqual(await state(),initial)
  const after=await p.evaluate(()=>document.getElementById('model').toDataURL('image/jpeg',.9))
  assert.ok(before===after,'Original scene should be restored pixel for pixel')
  for(const [i,name] of ['lake','circus','mall','places'].entries()){
   await p.evaluate(n=>sceneTest.go(n),i===3?8:i+1)
   await render(name)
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
    assert.ok(await p.evaluate(()=>frame().every((value,i)=>value===startFrame[i])))
   }
  }
  assert.equal(errors.length,0)
  console.log('Snow, lighting, viewpoint and reset verified.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
