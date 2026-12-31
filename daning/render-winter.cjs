// Offline WebGL render fixture. No file URLs, existing tabs or external resources.
const {chromium}=require('playwright-core')
const fs=require('node:fs')
const assert=require('node:assert/strict')
process.chdir(__dirname)
const source=path=>fs.readFileSync(path,'utf8')
const modules=['render','park','architecture','viewer'].map(name=>source(name+'.js')).join('\n')
const test=source('page.html.in').replace('<!--GALLERY-->','<section id="gallery"><span id="notice"></span><button id="retry"></button><input type="radio" id="snap-winterNight"></section>')
const fixture=source('boot.js')+'\n;window.daning.start(function(){\n'+modules+`
window.sceneTest={winter,light,go,modeTo,state:()=>[snow.value,night.value,...state],ready:()=>!queued&&!tween}
})`
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
 try{
  const errors=[]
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
  await p.evaluate(()=>document.getElementById('snow').onclick())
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
  assert.equal(errors.length,0)
  console.log('Snow, lighting, viewpoint and reset verified.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
