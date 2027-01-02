// Exercise the packaged file via Chrome touch input, including the rendered sky.
const {chromium,devices}=require('playwright-core')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const fs=require('node:fs')
const output=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'daning-touch-'))
// Send a real start/move/end sequence rather than a synthetic DOM click.
async function gesture(page,button,dx,dy,offset=0){
 const r=await button.boundingBox()
 const x=r.x+r.width/2,y=r.y+r.height/2+offset
 const input=await page.context().newCDPSession(page)
 const touch=(type,...touchPoints)=>input.send('Input.dispatchTouchEvent',{type,touchPoints})
 try{
  await touch('touchStart',{x,y})
  await touch('touchMove',{x:x+dx,y:y+dy})
  await touch('touchEnd')
  await page.waitForTimeout(300)
 }finally{await input.detach()}
}
async function test(browser,safe){
 const page=await browser.newPage({...devices['Pixel 7'],offline:true,reducedMotion:safe?'reduce':'no-preference'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
 page.setDefaultTimeout(25000)
 const file=pathToFileURL(path.resolve(__dirname,'../Daning.html'))
 if(safe)file.searchParams.set('safe','1')
 try{
  await page.goto(file.href)
  await page.waitForSelector('body.live #model')
  const button=page.locator('#fireworks')
  const measure=()=>button.evaluate(b=>{
   const r=b.getBoundingClientRect()
   const x=r.left+r.width/2,y=r.top+r.height/2
   return [r.width,r.height,document.elementFromPoint(x,y).closest('button')?.id,b.getAttribute('aria-pressed'),document.getElementById('hours').value]
  })
  console.log(safe?'Compatibility mode':'Normal mode','before tap',await measure())
  // The drift ends inside the same button but Chrome omits the click.
  // Verify this also starts the camera and renders an actual burst.
  await gesture(page,button,0,23,-6)
  assert.equal(await button.textContent(),'停止')
  console.log('After touch release',await measure())
  assert.equal(await button.getAttribute('aria-pressed'),'true')
  assert.equal(await page.locator('#hours').inputValue(),'1260')
  await page.waitForTimeout(safe?250:1400)
  await page.waitForFunction(()=>{
   const canvas=document.getElementById('model')
   const c=document.createElement('canvas')
   c.width=320;c.height=640
   const ctx=c.getContext('2d')
   ctx.drawImage(canvas,0,0,320,640)
   const pixels=ctx.getImageData(122,218,76,52).data
   let count=0
   for(let i=0;i<pixels.length;i+=4)if(pixels[i]>205&&pixels[i+1]>150)count++
   return count>25
  },null,{polling:120,timeout:12000})
  console.log('Visible fireworks verified')
  await page.screenshot({path:path.join(output,'show-'+safe+'.jpg'),scale:'css'})
  await button.tap()
  assert.equal(await button.getAttribute('aria-pressed'),'false')
  assert.equal(await button.textContent(),'烟花')
  // An otherwise stationary tap must work even without a compatibility click.
  await button.evaluate(b=>b.addEventListener('click',e=>e.stopImmediatePropagation(),{capture:true,once:true}))
  await button.tap()
  assert.equal(await button.getAttribute('aria-pressed'),'true')
  await button.tap()
  assert.equal(await button.getAttribute('aria-pressed'),'false')
  await gesture(page,button,0,65,-6)
  assert.equal(await button.getAttribute('aria-pressed'),'false','Drag off the button should cancel')
  await page.setViewportSize({width:839,height:390})
  await page.waitForTimeout(1200)
  console.log('Landscape',await measure())
  await button.tap()
  assert.equal(await button.getAttribute('aria-pressed'),'true')
  await page.locator('#day').tap()
  assert.equal(await button.getAttribute('aria-pressed'),'false')
  await button.press('Enter')
  assert.equal(await button.getAttribute('aria-pressed'),'true')
  await button.click()
  assert.equal(await button.getAttribute('aria-pressed'),'false')
  assert.deepEqual(errors,[])
  console.log('Touch, cancellation, landscape, keyboard and mouse passed')
 }catch(err){
  console.error(errors)
  await page.screenshot({path:path.join(output,'error.jpg'),scale:'css'})
  throw err
 }finally{await page.close()}
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 console.log('Chrome',browser.version(),output)
 try{for(const safe of [false,true])await test(browser,safe)}
 finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
