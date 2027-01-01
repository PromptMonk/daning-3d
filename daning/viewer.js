const icons={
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
 [1.7,7,0,.245,.31,104],
 [-6,1.7,3,-.41,.59,75],
 [6,4.4,-23,.42,.31,42],
 [29,13.5,-23,-.3,.39,87],
 [-30,1,7,.47,.53,32],
 [-2,1,-8,.29,.245,34],
 [-2,1,-37.5,.52,1.25,83],
 [-48,1,-5,-.6,.87,55],
 [0,1,-7,0,1.18,202],
 [0,1,-7,0,1.51,216],
 [-47.3,1,-34.6,.235,.788,26.2],
 [0,.6,5,-.22,.26,29],
 [-3.6,5.7,3,.25,.46,39],
 [-1.6,1.4,-8,.51,.392,20.6],
 [-16,2.35,4.44,.34,.535,8.6]
]
let state=presets[0].slice(),tween,queued=false,settle,mode=0,index=0
const nav=[...document.querySelectorAll('nav button')],tools=[...document.querySelectorAll('aside button')]
function mark(btn,on){btn.classList.toggle('active',on);btn.setAttribute('aria-pressed',on)}
function select(n){index=n;nav.forEach((b,i)=>mark(b,i===n))}
function go(n,target=presets[n].slice()){
 clearFade()
 select(n)
 const heading=target[3]
 target[3]=state[3]+Math.atan2(Math.sin(target[3]-state[3]),Math.cos(target[3]-state[3]))
 tween={heading,from:state.slice(),to:target,start:performance.now(),time:window.matchMedia('(prefers-reduced-motion: reduce)').matches?1:980}
 schedule()
}
const places=[
 ['大宁湖',-9,.2,10,1],['上海马戏城',6,10.5,-23.6,2],['久光中心',35,28,-26,3],['白沙滩',-34,0,8,4],['三拱堤桥',-2,1.76,-8,5],
 ['共和新路',-4,0,-37.5,6],['广中西路',-48,0,-5,7]
].map(([name,x,y,z,key])=>{
 let el=document.createElement('button');el.textContent=name
 el.onclick=()=>go(key);$('pins').append(el)
 return {el,p:V(x,y,z),key}
})
function modeTo(m){
 mode=m;tools.forEach((b,i)=>mark(b,i===m));roads.visible=mode===2
 if(m===0)go(0);else if(m===2)go(9);else if(m===1)go(8);else schedule()
}
tools.forEach((b,i)=>b.onclick=()=>modeTo(i))
nav.forEach((b,i)=>b.onclick=()=>{if(mode===2||i===0)modeTo(0);go(i)})
function updateLabels(){
 let used=[]
 for(let {el,p,key} of places){
  let q=p.clone().project(camera),x=(1+q.x)*innerWidth/2,y=(1-q.y)*innerHeight/2
  let show=mode===0?key<=2:mode===1?key<6:mode===2?key>5:false
  if(index>0&&index<=5&&mode===0)show=key===index
  if(q.z>1||q.z<-1||x<30||x>innerWidth-30||y<79||y>innerHeight-65)show=false
  let reverse=x>innerWidth-140||key===4||(innerWidth<520&&key===2)
  let cx=x+(reverse?-1:1)*76
  if(used.some(([xx,yy])=>Math.abs(cx-xx)<128&&Math.abs(y-yy)<51))show=false
  if(cx<(innerWidth<520?105:140)&&y<innerHeight*.57+60)show=false
  el.hidden=!show
  if(show){used.push([cx,y]);el.style.left=x+'px';el.style.top=y+'px';el.classList.toggle('reverse',reverse)}
 }
}
function resize(){
 clearFade()
 let w=innerWidth,h=innerHeight
 if(w<2||h<2)return
 const ratio=Math.min(devicePixelRatio,1.5,Math.sqrt((reduced?800000:2400000)/(w*h)))
 renderer.setSize(w,h);renderer.setPixelRatio(ratio)
 camera.aspect=w/h;camera.fov=2*Math.atan(Math.tan(33*PI/360)*clamp(1.58/camera.aspect,1,2.84))*180/PI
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
 mode=0;roads.visible=false;tools.forEach((button,i)=>mark(button,i===0))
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
}
function animate(){
 if(!(enabled.size||drifting)||document.hidden||!boot.running()||!document.body.classList.contains('live'))return
 if(!drifting&&enabled.size===1&&enabled.has('birds')&&cityMotion.roosting)return
 motionTimer=setTimeout(()=>{motionFrame=requestAnimationFrame(time=>{
  if(queued||dragging||tween||document.hidden||!boot.running()||!document.body.classList.contains('live'))return
  advanceEffects(time)
  drawWeather()
  animate()
 })},enabled.size?28:40)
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
function zoom(f){state[5]=clamp(state[5]*f,state[5]<20?presets[14][5]:20,235);manual()}
$('plus').onclick=()=>zoom(.8);$('minus').onclick=()=>zoom(1.25)
const canvas=$('model'),points=new Map()
function pan(dx,dy){
 let a=state[3],c=Math.cos(a),s=Math.sin(a),k=2*state[5]*Math.tan(camera.fov*PI/360)/innerHeight
 dy/=Math.sin(state[4])
 state[0]=clamp(state[0]-k*(dx*c+dy*s),-66,66)
 state[2]=clamp(state[2]-k*(dy*c-dx*s),-54,40)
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
 else{state[3]-=.0055*dx;state[4]=clamp(state[4]+dy*.004,.116,1.536)}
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
