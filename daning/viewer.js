const icons={
 fireworks:'M12 2V6 M12 10V10.2 M8 3L9 5 M4 5L8.5 8 M2 10L6.5 10 M3 15Q6 12 9 12 M6 19Q7 15 10 14 M16 3L15 5 M20 5L15.5 8 M22 10H17.5 M21 15Q18 12 15 12 M18 19Q17 15 14 14 M12 14V22 M2 7H2.1 M22 7H22.1 M8 21H8.1 M16 21H16.1',
 run:'M16.5 5.1A1.9 1.9 0 1 1 16.5 1.3A1.9 1.9 0 0 1 16.5 5.1 M5 10L8 6.8L13 7.4L16 11H21 M13 7.4L10 13L15 16L14 22 M10 13L7 18H2',
 music:'M9 17V6L21 3V14M9 10L21 7M9 17A3.5 2.8 0 1 1 2 17A3.5 2.8 0 1 1 9 17M21 14A3.5 2.8 0 1 1 14 14A3.5 2.8 0 1 1 21 14',
 chevron:'M5 9L12 16L19 9',
 speaker:'M3 9H7L13 4V20L7 15H3Z M16 9Q19 12 16 15 M19 6Q25 12 19 18',
 pulse:'M2 13H6L9 5L13 19L16 10L18 13H22',
 car:'M3 11L6 5H18L21 11 M3 11H21L22 13V18H2V13Z M5 14H7 M17 14H19 M5 18V20M19 18V20',
 walk:'M15 4A2 2 0 1 1 11 4A2 2 0 1 1 15 4 M6 12L8 9L12 8L15 12L19 13 M12 8L10 14L15 17L16 22 M10 14L8 19L4 21',
 gull:'M2 7Q8 6 12 12Q15 6 22 6Q16 9 13 16L11 17Q9 10 2 7Z',
 blossom:'M12 8C7-1 2 7 7 10C-2 11 2 19 8 16C5 24 15 23 14 17C21 23 25 13 17 12C25 7 16 1 12 8Z M14.3 12.5A2.3 2.3 0 1 1 9.7 12.5A2.3 2.3 0 1 1 14.3 12.5Z',
 lotus:'M12 20C6 15 7 9 12 3C17 9 18 15 12 20Z M8.4 10Q5 7 2 7Q2 21 12 20Q22 21 22 7Q19 7 15.6 10 M2 16Q5 21 12 20Q19 21 22 16',
 maple:'M12 22V15 M12 18L5 19L6 16L2 12L5 11L4 7L9 10L8 5L10 6L12 2L14 6L16 5L15 10L20 7L19 11L22 12L18 16L19 19L12 18',
 wind:'M2 9H12A3 3 0 1 0 9 6 M3 13H19A2.7 2.7 0 1 0 16.3 10.3 M6 17H14A2.3 2.3 0 1 1 11.7 19.3',
 snow:'M12 2V22 M9 4L12 7L15 4 M9 20L12 17L15 20 M3.34 7L20.66 17 M3.58 10.6L7.67 9.5L6.58 5.4 M17.42 18.6L16.33 14.5L20.42 13.4 M3.34 17L20.66 7 M3.58 13.4L7.67 14.5L6.58 18.6 M17.42 5.4L16.33 9.5L20.42 10.6',
 layers:'M2 8L12 2 22 8 12 14Z M2 12L12 18 22 12 M2 16L12 22 22 16',
 pin:'M12 22C4 13 4 11 4 9A8 8 0 1 1 20 9Q20 13 12 22 M15 9A3 3 0 1 1 9 9A3 3 0 1 1 15 9',
 route:'M3 21L8 3M21 21L16 3M12 3V6 M12 10V13M12 17V21',
 eye:'M2 12Q12 -3 22 12Q12 27 2 12 M16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12',
 sun:'M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12 M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6.5 6.5M17.5 17.5L19 19M5 19L6.5 17.5M17.5 6.5L19 5',
 moon:'M20.8 15.5A9 9 0 0 1 8.7 3.2A9 9 0 1 0 20.8 15.5Z',
 expand:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',
 plus:'M3 12H21 M12 3V21',minus:'M3 12H21',home:'M3 9A9 9 0 1 1 3 15 M3 3V9H9 M13 12A1 1 0 1 1 11 12A1 1 0 1 1 13 12',
 waves:'M2 7Q4 5 7 7T12 7T17 7T22 7 M2 12Q4 10 7 12T12 12T17 12T22 12 M2 17Q4 15 7 17T12 17T17 17T22 17',
 info:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12 M12 11V17M12 7V7.5'
}
for(let b of document.querySelectorAll('[data-icon]')){
 b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[b.dataset.icon]+'"/></svg>'+b.innerHTML
 if(b.title)b.setAttribute('aria-label',b.title)
}
const presets=[
 [-8.3,4.3,.4,.69,.485,115],
 [-3,1.4,17,.16,.69,53],
 [-21.28,2.7,-42.2,-.22,.39,24],
 [2,7.2,-40,-.22,.59,66],
 [-16.9,.6,20,-.48,.54,25],
 [.1,.8,9.4,.32,.45,26],
 [21,1,-62,1.28,1.12,88],
 [-31,1,-4,.08,1.16,124],
 [6,1,-7,PI/2,1.38,284],
 [7,1,-7,PI/2,1.536,291],
 [-26.4,1,43.2,-.46,.81,26.2],
 [-5,.6,17.5,-.19,.43,20],
 [-3,5.1,17,.23,.52,36],
 [.08,1.02,9.33,-.1,.43,15.4],
 [6,2.35,20.42,.36,.52,8.6],
 [28,1,-30,1.05,1.21,113],
 [1,1,43,1.44,1.32,132],
 [-34,1.6,-43,.38,.88,43],
 [-36,1,-47,.26,.78,43],
 [-27,1,18,.14,.74,36],
 [-6,1,32,.23,.63,36],
 [30.4,1.86,-39.7,.08,.434,17.6],
 [5,1,43.57,.27,1.1,88],
 [-19,4.23,-50.1,2.22,.74,25],
 [16.5,3.38,-9.9,1.77,.55,20.5],
 null, // 25 follows the current runner
 [-4.4,9.95,7,-.105,.021,74]
]
let state=presets[0].slice(),tween,queued=false,settle,mode=0,index=0
const nav=[...document.querySelectorAll('nav button')],tools=[...document.querySelectorAll('aside button')]
function mark(btn,on){btn.classList.toggle('active',on);btn.setAttribute('aria-pressed',on)}
function select(n){index=n;nav.forEach((b,i)=>mark(b,i===n))}
function frameSlope(aspect){
 return Math.tan(33*PI/360)*clamp(1.58/aspect,1,2.84)
}
function go(n,target=n===25?cityMotion.runnerView():presets[n].slice()){
 if((n===8||n===9)&&innerHeight>innerWidth){
  const width=innerWidth*.99
  target[5]=clamp(160*innerHeight/(2*width*frameSlope(innerWidth/innerHeight)),150,310)
 }
 clearFade()
 select(n)
 const heading=target[3]
 target[3]=state[3]+Math.atan2(Math.sin(target[3]-state[3]),Math.cos(target[3]-state[3]))
 tween={heading,from:state.slice(),to:target,start:performance.now(),time:window.matchMedia('(prefers-reduced-motion: reduce)').matches?1:980}
 schedule()
}
const places=[
 ['大宁湖',-7,.2,18,1],['上海马戏城',circusAt[0],6.85,circusAt[1],2],['上海久光中心',mallAt[0]+3.9,18.36,mallAt[1]-6.43,3],
 ['白沙滩',-17.52,.24,21.7,4],['湖心堤桥',7.12,1.35,10.81,5],
 ['共和新路',21,.1,-61.6,6],['广中西路',-35.24,.1,-5,7],
 ['大宁路',37,.1,-15.62,15],['万荣路',40,.1,40.54,16],
 ['上海马戏城站',metroLine[1][0],.22,metroLine[1][1],17],
 ['大宁公园东门',gates[1][0],2,gates[1][1],18],['公园北门',gates[0][0],2,gates[0][1],19],
 ['大宁会议中心',hallAt[0],2.3,hallAt[1],20],['大宁国际商业广场',31.2,4.2,-49.4,21],
 ['万荣路地道',9.5,.1,43.95,22],['南北高架路',-19,streetPlan.deck.y+.08,-50.1,23],
 ['住宅街区',9.6,4,-11.2,24]
].map(([name,x,y,z,key])=>{
 let el=document.createElement('button');el.textContent=name
 el.onclick=()=>go(key);$('pins').append(el)
 return {el,p:V(x,y,z),key}
})
function modeTo(m){
 mode=m;tools.forEach((b,i)=>mark(b,i===m));roads.visible=mode===2
 $('legend').hidden=mode!==2
 if(m===0)go(0);else if(m===2)go(9);else if(m===1)go(8);else schedule()
}
tools.forEach((b,i)=>b.onclick=()=>modeTo(i))
nav.forEach((b,i)=>b.onclick=()=>{if(mode===2||i===0)modeTo(0);go(i)})
$('northUp').onclick=()=>{
 const target=state.slice()
 target[3]=PI/2;target[4]=1.536
 go(-1,target)
}
function updateLabels(){
 const ruler=$('ruler')
 ruler.hidden=state[4]<1.09||mode===3
 if(!ruler.hidden){
  // Horizontal ground scale at the point under the centre of the screen.
  const reach=state[5]+state[1]/Math.sin(state[4])
  const px=unitsPerMetre*innerHeight/(2*reach*Math.tan(camera.fov*PI/360))
  const metres=[1,2,5,10,20,50,100,200,500,1000].filter(m=>px*m<=(innerWidth<600?93:136)).pop()||1
  ruler.style.width=(px*metres)+'px'
  ruler.textContent='约 '+metres+' 米'
 }
 let used=[]
 for(let {el,p,key} of places){
  let q=p.clone().project(camera),x=(1+q.x)*innerWidth/2,y=(1-q.y)*innerHeight/2
  const trafficPin=[6,7,15,16,17,22,23].includes(key)
  let show=mode===0?key<=3:mode===1?!trafficPin:mode===2?trafficPin:false
  if(index>0&&index<=5&&mode===0)show=key===index
  if(index===26)show=false
  if(state[5]<55&&(mode===2||[21,24].includes(index)))show=false
  if(q.z>1||q.z<-1||x<30||x>innerWidth-30||y<79||y>innerHeight-95)show=false
  const compact=innerWidth<=680
  let reverse=compact?[2,3,6,7,17,18,21].includes(key):[2,4,16,19,20,22].includes(key)||key===3&&mode===0
  const textWidth=el.textContent.length*(compact?12.5:clamp(.012*innerWidth,14,22))+9
  let cx=0
  function fits(left){
   cx=x+(left?-1:1)*(32+textWidth/2)
   const min=cx-textWidth/2,max=cx+textWidth/2
   if(min<5||max>innerWidth-5)return false
   if(min<(compact?65:131)&&y<innerHeight*.57+60&&y>innerHeight*.23)return false
   if(compact&&y<194)return false
   return !used.some(([xx,yy,w])=>Math.abs(cx-xx)<(textWidth+w)/2+6&&Math.abs(y-yy)<(compact?28:36))
  }
  if(show&&!fits(reverse)){
   reverse=!reverse
   if(!fits(reverse))show=false
  }
  el.hidden=!show
  if(show){used.push([cx,y,textWidth]);el.style.left=x+'px';el.style.top=y+'px';el.classList.toggle('reverse',reverse)}
 }
}
function resize(){
 clearFade()
 let w=innerWidth,h=innerHeight
 if(w<2||h<2)return
 const ratio=Math.min(devicePixelRatio,1.5,Math.sqrt((reduced?800000:2400000)/(w*h)))
 renderer.setSize(w,h);renderer.setPixelRatio(ratio)
 camera.aspect=w/h;camera.fov=2*Math.atan(frameSlope(camera.aspect))*180/PI
 camera.updateProjectionMatrix()
 still.setSize(Math.floor(w*ratio),Math.floor(h*ratio))
 let f=Math.min(.83,Math.sqrt(850000/(w*h)))
 moving.setSize(Math.max(1,Math.floor(w*f)),Math.max(1,Math.floor(h*f)));mirror.setSize(Math.min(reduced?512:1080,w),Math.min(reduced?320:670,h))
 schedule()
}
let dragging=false,drifting=false,motionTimer,motionFrame,lastFrame=0
const lessMotion=window.matchMedia('(prefers-reduced-motion: reduce)')
const layers=Object.keys(cityMotion.clocks)
const enabled=new Set(!reduced&&!lessMotion.matches?layers:[])
let flowing=enabled.has('waves'),resumeLayers=layers
const phase=waterMat.uniforms.phase
$('motion').hidden=$('waves').hidden=$('drift').hidden=reduced
function showLayers(open){
 $('motion').setAttribute('aria-expanded',open)
 $('life').hidden=!open
 if(open)$('help').style.display='none'
}
function syncLayers(){
 for(const id of layers)$(id).setAttribute('aria-pressed',enabled.has(id))
 $('motion').classList.toggle('running',enabled.size>0)
 $('master').textContent=enabled.size?'全部暂停':resumeLayers.length===layers.length?'全部播放':'恢复播放'
 flowing=enabled.has('waves')
}
syncLayers()
let beforeShow
function endShow(){
 fireworks.stop()
 if(index===26&&beforeShow){
  const {key,view,layer}=beforeShow
  mode=layer;roads.visible=mode===2;$('legend').hidden=mode!==2
  tools.forEach((b,i)=>mark(b,i===mode))
  go(key,view.slice())
 }else schedule()
 beforeShow=null
}
const showButton=$('fireworks')
function toggleFireworks(){
 if(fireworks.active)return endShow()
 beforeShow={key:index,view:(tween?tween.to:state).slice(),layer:mode}
 if(minutes>=solar.rise&&minutes<=solar.set)jumpTo(1260)
 showLayers(false);$('help').style.display='none'
 mode=0;roads.visible=false;$('legend').hidden=true;tools.forEach((b,i)=>mark(b,i===0))
 fireworks.start()
 go(26)
}
// Chrome may deliver the release without a click. Handle touch directly,
// ignoring its compatibility click until the next pointer press. Keyboard
// and assistive-technology clicks (detail 0) always work.
let showTouch=null,handledTouch=false
showButton.onpointerdown=e=>{
 handledTouch=false
 showTouch=e.pointerType==='touch'&&e.isPrimary?e:null
 if(showTouch)showButton.setPointerCapture(e.pointerId)
}
showButton.onpointercancel=()=>{showTouch=null}
showButton.onpointerup=e=>{
 if(e.pointerType!=='touch')return
 handledTouch=true
 const start=showTouch
 showTouch=null
 if(!start||start.pointerId!==e.pointerId)return
 if(Math.hypot(e.clientX-start.clientX,e.clientY-start.clientY)>24)return
 const r=showButton.getBoundingClientRect()
 if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)toggleFireworks()
}
showButton.onclick=e=>{
 if(!handledTouch||!e.detail)toggleFireworks()
}
function changeLayers(){
 const bakeWater=flowing&&!enabled.has('waves')
 syncLayers()
 if(bakeWater||queued||tween||dragging||scrubbing){schedule();return}
 clearTimeout(motionTimer);cancelAnimationFrame(motionFrame)
 lastFrame=performance.now()
 animate()
}
$('motion').onclick=()=>showLayers($('life').hidden)
document.addEventListener('pointerdown',e=>{
 if(!$('life').hidden&&!$('life').contains(e.target)&&!$('motion').contains(e.target))showLayers(false)
})
for(const id of layers)$(id).onclick=()=>{
 if(reduced)return
 if(enabled.has(id))enabled.delete(id)
 else enabled.add(id)
 resumeLayers=layers
 changeLayers()
}
$('master').onclick=()=>{
 if(reduced)return
 if(enabled.size){
  resumeLayers=[...enabled]
  enabled.clear()
 }else for(const id of resumeLayers)enabled.add(id)
 changeLayers()
}
for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>{
 showLayers(false)
 $('motion').focus()
 mode=0;roads.visible=false;$('legend').hidden=true;tools.forEach((button,i)=>mark(button,i===0))
 go(+b.dataset.view)
}
$('drift').onclick=()=>{
 if(reduced)return
 drifting=!drifting
 mark($('drift'),drifting)
 if(drifting)prepareWeather()
 else elapsed.value=0
 schedule()
}
function advanceEffects(time){
 const dt=lastFrame?clamp((time-lastFrame)/1000,0,.15):0
 lastFrame=time
 if(enabled.size&&dt){
  for(const id of enabled){
   if(id==='birds'&&cityMotion.roosting)continue
   cityMotion.clocks[id]+=dt
  }
  phase.value=cityMotion.clocks.waves
  cityMotion.update()
 }
 if(drifting)elapsed.value+=dt
 if(fireworks.active&&!(index===26&&tween))fireworks.advance(dt)
}
function movingLayer(id){
 if(id==='birds')return !cityMotion.roosting
 if(id==='runners')return cityMotion.population.running>0
 return true
}
function animate(){
 if(document.hidden||!boot.running()||!document.body.classList.contains('live'))return
 if(!drifting&&!fireworks.active&&!layers.some(id=>enabled.has(id)&&movingLayer(id)))return
 motionTimer=setTimeout(()=>{motionFrame=requestAnimationFrame(time=>{
  if(queued||dragging||tween||document.hidden||!boot.running()||!document.body.classList.contains('live'))return
  advanceEffects(time)
  drawWeather()
  animate()
 })},fireworks.active?16:enabled.size?28:40)
}
function schedule(){
 clearTimeout(motionTimer);cancelAnimationFrame(motionFrame)
 clearTimeout(settle);if(!queued){queued=true;requestAnimationFrame(render)}
}
function render(time){
 queued=false
 if(!boot.running())return
 if(tween){
  let t=clamp((time-tween.start)/tween.time,0,1),u=t*t*(3-2*t)
  state=tween.from.map((v,i)=>v+(tween.to[i]-v)*u)
  // Clear the towers during large sweeps between opposite banks.
  state[4]=Math.min(1.536,state[4]+.48*Math.sin(PI*u)*smooth(1.1,2.4,Math.abs(tween.to[3]-tween.from[3])))
  if(t>=1){state=tween.to.slice();state[3]=tween.heading;tween=null}
 }
 let [x,y,z,a,b,d]=state
 // Let the actual paint and traffic show through at street level.
 if(mode===2){
  const opacity=clamp((d-55)/38,0,1)
  roads.visible=opacity>0
  $('legend').hidden=!roads.visible
  for(const m of roads.children)m.material.opacity=m.userData.alpha*opacity
 }
 let dir=V(Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b))
 camera.position.copy(dir).multiplyScalar(d).add(V(x,y,z));camera.lookAt(x,y,z);camera.updateMatrixWorld()
 updateLabels()
 advanceEffects(time)
 display(d,!!tween||dragging||scrubbing)
 if(fade&&!fade.started){
  const layer=fade
  layer.started=true
  layer.animate([{opacity:1},{opacity:0}],{duration:cycling?1050:480,easing:'ease-in-out'}).onfinish=()=>{
   if(fade===layer)clearFade()
  }
 }
 boot.firstFrame(renderer)
 $('status').hidden=true
 if(tween)schedule()
 else if(dragging)settle=setTimeout(()=>{dragging=false;schedule()},165)
 else if(!scrubbing){lastFrame=time;animate()}
}
let fade=null,cycling=false,cycleTimer,progress
function clearFade(){
 if(fade){fade.remove();fade=null}
}
function captureSeason(){
 clearFade()
 if(!document.body.classList.contains('live')||reduced||lessMotion.matches||tween||dragging)return
 // A single snapshot dissolves over the next frame without rendering two cities.
 const layer=document.createElement('canvas')
 if(!layer.animate)return
 const source=$('model'),ratio=Math.min(1,1600/source.width)
 layer.width=Math.round(source.width*ratio);layer.height=Math.round(source.height*ratio)
 const ctx=layer.getContext('2d')
 if(!ctx)return
 ctx.drawImage(source,0,0,layer.width,layer.height)
 layer.className='seasonFade';layer.setAttribute('aria-hidden','true')
 source.after(layer);fade=layer
}
function scheduleCycle(){
 clearTimeout(cycleTimer);progress?.cancel()
 if(!cycling||document.hidden||!document.body.classList.contains('live'))return
 const duration=8000
 if(!lessMotion.matches)progress=$('cycle').querySelector('.progress').animate?.(
  [{strokeDashoffset:'100'},{strokeDashoffset:'0'}],duration)
 cycleTimer=setTimeout(()=>{
  if(!document.hidden&&document.body.classList.contains('live')&&!tween&&!dragging)
   chooseSeason((season.value+1)%calendar.length,true)
  scheduleCycle()
 },duration)
}
function setCycle(on){
 cycling=on
 $('cycle').setAttribute('aria-pressed',on)
 $('cycle').title=on?'暂停四季轮播':'四季轮播 · 每 8 秒换季'
 scheduleCycle()
}
$('cycle').onclick=()=>setCycle(!cycling)
document.addEventListener('visibilitychange',scheduleCycle)
new MutationObserver(scheduleCycle).observe(document.body,{attributes:true,attributeFilter:['class']})
const music=createMusic()
function chooseSeason(i,automatic=false){
 if(!automatic&&cycling)setCycle(false)
 const {id,effect}=calendar[i]
 if($('seasons').dataset.season===id)return
 captureSeason()
 setSeason(i)
 calendarClock()
 $('seasons').dataset.season=id
 music.onSeason(i)
 calendar.forEach((item,n)=>mark($(item.id),n===i))
 $('effectName').textContent=effect
 $('drift').title='切换'+effect+'动效'
 if(drifting)prepareWeather()
 schedule()
}
calendar.forEach(({id},i)=>$(id).onclick=()=>chooseSeason(i))
const params=new URLSearchParams(location.search)
const startTime=params.get('time')
if(/^(?:[01]\d|2[0-3]):[0-5]\d$|^24:00$/.test(startTime)){
 const [h,m]=startTime.split(':').map(Number)
 minutes=h*60+m
}
const initialSeason=params.get('season')||(params.has('snow')?'winter':'spring')
chooseSeason(Math.max(0,calendar.findIndex(item=>item.id===initialSeason)))
if(startTime==='sunrise'||startTime==='sunset')watchSun(startTime==='sunrise'?'rise':'set')
$('reset').onclick=()=>modeTo(0)
$('full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{ $('help').style.display='block';$('help').innerText='当前窗口不支持全屏，可在 Edge 或 Chrome 中按 F11。' }
}
$('about').onclick=()=>{$('help').style.display=$('help').style.display==='block'?'none':'block'}
function manual(){clearFade();tween=null;dragging=true;select(-1);schedule()}
function zoom(f){state[5]=clamp(state[5]*f,presets[14][5],310);manual()}
$('plus').onclick=()=>zoom(.8);$('minus').onclick=()=>zoom(1.25)
const canvas=$('model'),points=new Map()
function pan(dx,dy){
 let a=state[3],c=Math.cos(a),s=Math.sin(a),k=2*state[5]*Math.tan(camera.fov*PI/360)/innerHeight
 dy/=Math.sin(Math.max(.116,state[4]))
 state[0]=clamp(state[0]-k*(dx*c+dy*s),-66,66)
 state[2]=clamp(state[2]-k*(dy*c-dx*s),-83,69)
}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.ondblclick=()=>modeTo(0)
canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY,-160,160)*.00145))}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);points.set(e.pointerId,v2(e.clientX,e.clientY));$('help').style.display='none'}
canvas.onpointermove=e=>{
 let prev=points.get(e.pointerId)
 if(!prev)return
 let cur=v2(e.clientX,e.clientY),dx=cur.x-prev.x,dy=cur.y-prev.y
 if(points.size===2){
  let other=[...points.values()].find(p=>p!==prev)
  zoom(Math.max(2,prev.distanceTo(other))/Math.max(2,cur.distanceTo(other)));pan(dx/2,dy/2)
 }else if(e.buttons!==1||e.shiftKey)pan(dx,dy)
 else{state[3]-=.0055*dx;state[4]=clamp(state[4]+dy*.004,fireworks.active?.018:Math.min(state[4],.116),1.536)}
 points.set(e.pointerId,cur);manual()
}
canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>{points.delete(e.pointerId);if(!points.size&&dragging){dragging=false;schedule()}}
window.onkeydown=e=>{
 if(!document.body.classList.contains('live'))return
 if(e.ctrlKey||e.metaKey||e.altKey)return
 if(/^[1-4]$/.test(e.key))chooseSeason(Number(e.key)-1)
 if(e.key.toLowerCase()==='h')$('ui').hidden=!$('ui').hidden
 if(e.key==='Escape'){
  $('ui').hidden=false;$('help').style.display='none'
  if(!$('life').hidden){showLayers(false);$('motion').focus()}
 }
 if(e.key==='Home'&&e.target!==track&&e.target!==$('volume'))modeTo(0)
 if(e.key==='+'||e.key==='=')zoom(.8)
 if(e.key==='-')zoom(1.25)
}
window.onresize=resize
window.addEventListener('pageshow',resize)
document.addEventListener('visibilitychange',()=>{lastFrame=0;if(!document.hidden)resize()})
resize()
