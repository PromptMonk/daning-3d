const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
process.chdir(__dirname)
const read=p=>fs.readFileSync(p,'utf8')
const html=read('../Daning.html'),lite=read('../Daning-lite.html')
assert.equal(html,read('page.html'))
assert(!lite.includes('<script')&&!lite.includes('<canvas'))
const songs=JSON.parse(html.match(/const musicFiles=(\[.+?\])\n/)[1])
assert.equal(songs.length,4)
assert.equal(new Set(songs).size,4)
for(const [i,id] of ['spring','summer','autumn','winter'].entries()){
 assert.ok(!lite.includes(songs[i]))
 assert.ok(Buffer.from(songs[i],'base64').equals(fs.readFileSync('audio/'+id+'.mp3')))
}
console.log('All four distinct tracks match the offline music files.')
for(const doc of [html,lite]){
 const logos=[...doc.matchAll(/class="brand"[^>]+src="data:image\/png;base64,([^"]+)"/g)]
 assert.equal(logos.length,doc===html?2:1)
 for(const [,png] of logos)assert.ok(Buffer.from(png,'base64').equals(fs.readFileSync('brand.png')))
 const ids=Array.from(doc.matchAll(/name="scene" id="snap-([\w-]+)"/g),m=>m[1])
 assert.deepEqual(ids,['springRise','view','springSet','night','summerRise','summer','summerSet','summerNight','autumnRise','autumn','autumnSet','autumnNight','winterRise','winter','winterSet','winterNight','lake','circus','mall','places','housing','shops','expressway','expressway-night'])
 assert(doc.includes('id="snap-view" autocomplete="off" checked'))
 for(let id of ids){
  assert(doc.includes('for="snap-'+id+'"'))
  assert(doc.includes('#snap-'+id+':checked~figure #image-snap-'+id+'{display:block}'))
  const blob=doc.split('id="image-snap-'+id+'" src="data:image/jpeg;base64,')[1].split('"')[0]
  assert(Buffer.from(blob,'base64').equals(fs.readFileSync(id+'.jpg')))
 }
}
const scripts=Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g),m=>new vm.Script(m[1]))
assert.equal(scripts.length,3)
console.log('Both entry files match. Full and lite galleries each contain all 24 views.')
function env(){
 const classes=new Set(),nodes={}
 function element(id){
  return nodes[id]??={hidden:false,events:{},style:{},dataset:{},classList:{contains:k=>k==='active'&&!!nodes[id].active},getContext:()=>null,
   addEventListener(type,fn){this.events[type]=fn},setAttribute(){}}
 }
 const context=vm.createContext({
  document:{body:{classList:{add:k=>classes.add(k),remove:k=>classes.delete(k)}},getElementById:element,createElementNS:()=>element('mock')},
  requestAnimationFrame:fn=>fn(),setTimeout:()=>1,clearTimeout(){},location:{search:''},URLSearchParams,
  addEventListener(){},console:{log(){},warn(){},error(){}}
 })
 context.window=context
 scripts[0].runInContext(context)
 return {context,element,boot:context.daning,live:()=>classes.has('live')}
}
const missing=env()
scripts[1].runInContext(missing.context)
scripts[2].runInContext(missing.context)
assert(!missing.live()&&!missing.boot.running())
assert.match(missing.element('notice').textContent,/WebGL/)
function mockRenderer(color){
 return {getContext:()=>({isContextLost:()=>false,drawingBufferWidth:32,drawingBufferHeight:32,
  readPixels(x,y,w,h,f,t,p){p.fill(color);if(color===127)p[0]=240}})}
}
for(let pixel of [0,255]){
 const t=env()
 t.boot.firstFrame(mockRenderer(pixel))
 assert(!t.live()&&!t.boot.running())
}
const t=env()
t.boot.firstFrame(mockRenderer(127))
assert(t.live())
t.element('seasons').dataset.season='winter'
t.element('timeline').dataset.preview='Night'
t.element('showStill').onclick()
assert.equal(t.element('snap-winterNight').checked,true)
assert(!t.live())
t.element('model').events.webglcontextlost()
assert(!t.live()&&!t.boot.running())
const manual=env()
manual.element('gallery').events.change()
manual.boot.firstFrame(mockRenderer(127))
assert(!manual.live()&&manual.boot.running())
console.log('Passed mocked startup, no WebGL, black/white frames, preview selection and context loss.')
