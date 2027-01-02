const assert=require('node:assert/strict')

// Inspect the actual Web Audio graph in the offline test page only.
module.exports=async function checkMusic(page,safe){
 const button=id=>page.locator('#'+id)
 const click=id=>button(id).click({timeout:8000})
 const pressed=id=>button(id).getAttribute('aria-pressed')
 const playing=async i=>page.waitForFunction(i=>{
  const state=window.audioProbe
  const current=state.events.at(-1)
  return state.live.size===1&&current&&state.live.has(current.source)&&
   Math.abs(current.duration-[160/3,50,360/7,52.5][i])<.08&&
   current.source.loop&&current.source.context.state==='running'&&state.peak()>.0001
 },i,{timeout:20000,polling:90}).catch(async err=>{
  console.error('Audio transition',i,await page.evaluate(()=>({
   state:audioProbe.master?.context.state,active:audioProbe.live.size,
   peak:audioProbe.peak?.(),durations:audioProbe.events.map(e=>e.duration),
   title:document.getElementById('musicTitle').textContent,live:document.body.classList.contains('live')
  })))
  throw err
 })
 const quiet=()=>page.waitForFunction(()=>audioProbe.live.size===0&&audioProbe.peak()<.00001,null,{timeout:4000})
 assert.equal(await pressed('musicToggle'),'false')
 assert.equal(await pressed('musicFollow'),'true')
 await page.evaluate(()=>{
  const state=window.audioProbe={live:new Set(),events:[]}
  const connect=AudioNode.prototype.connect, start=AudioBufferSourceNode.prototype.start
  AudioNode.prototype.connect=function(dest,...args){
   if(dest===this.context.destination&&this instanceof GainNode){
    state.master=this
    const meter=this.context.createAnalyser()
    connect.call(this,meter)
    const samples=new Float32Array(meter.fftSize)
    state.peak=()=>{
     meter.getFloatTimeDomainData(samples)
     return Math.max(...samples.map(Math.abs))
    }
   }
   return connect.call(this,dest,...args)
  }
  AudioBufferSourceNode.prototype.start=function(when,offset){
   state.live.add(this)
   state.events.push({source:this,duration:this.buffer.duration,offset})
   this.addEventListener('ended',()=>state.live.delete(this))
   return start.call(this,when,offset)
  }
 })
 await click('musicToggle');await playing(0)
 await click('musicOpen')
 if(!safe)await page.screenshot({path:'music-ui.jpg',quality:94})
 await click('summer');await playing(1)
 await click('autumn');await playing(2)
 await click('winter');await playing(3)
 await click('musicNext');await playing(0)
 assert.equal(await pressed('musicFollow'),'false')
 await click('musicPrev');await playing(3)
 await page.locator('#musicList button').nth(1).click();await playing(1)
 const count=await page.evaluate(()=>audioProbe.events.length)
 await click('spring')
 await page.waitForTimeout(260)
 assert.equal(await page.evaluate(()=>audioProbe.events.length),count)
 await click('musicFollow');await playing(0)
 await button('volume').focus()
 await page.keyboard.press('Home')
 await page.waitForFunction(()=>audioProbe.master.gain.value<.001&&audioProbe.peak()<.00001)
 await page.keyboard.press('End')
 await page.waitForFunction(()=>audioProbe.master.gain.value>.99&&audioProbe.peak()>.0001)
 await page.keyboard.press('m');await quiet()
 await page.waitForFunction(()=>audioProbe.master.context.state==='suspended')
 await click('musicPlay');await playing(0)
 assert.ok(await page.evaluate(()=>audioProbe.events.at(-1).offset>0))
 await click('showStill');await quiet()
 await click('retry');await playing(0)
 await click('musicOpen')
 await page.evaluate(()=>{
  for(const idx of [1,0,2,1,3])document.querySelectorAll('#musicList button')[idx].click()
 })
 await playing(3)
 await click('musicToggle');await quiet()
 await click('musicFollow')
 await button('volume').evaluate(slider=>{slider.value='45';slider.dispatchEvent(new Event('input'))})
 assert.equal(await pressed('musicToggle'),'false')
 assert.equal(await button('musicStatus').textContent(),'')
 await page.keyboard.press('Escape')
 assert.ok(await button('musicPanel').isHidden())
 console.log('Offline audio: four loops, seasonal follow, selection, volume, pause, resume and quick changes passed.',safe)
}
