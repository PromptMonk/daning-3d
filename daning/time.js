// Shanghai local clock (UTC+8). NOAA fractional-year approximation evaluated
// at noon on each illustrative date in a common year. No network or OS clock.
// https://www.gml.noaa.gov/grad/solcalc/solareqns.PDF
const degree=PI/180,latitude=31.278*degree
function solarDay(day){
 const a=TAU*(day-1)/365,{sin,cos,tan,acos}=Math
 const eq=229.18*(.000075+.001868*cos(a)-.032077*sin(a)-.014615*cos(2*a)-.040849*sin(2*a))
 const dec=.006918-.399912*cos(a)+.070257*sin(a)-.006758*cos(2*a)+.000907*sin(2*a)-.002697*cos(3*a)+.00148*sin(3*a)
 const noon=720-4*(121.443-120)-eq
 const span=4*acos(cos(90.833*degree)/(cos(latitude)*cos(dec))-tan(latitude)*tan(dec))/degree
 return {dec,noon,rise:Math.round(noon-span),set:Math.round(noon+span)}
}
const smooth=(lo,hi,x)=>T.MathUtils.smoothstep(x,lo,hi)
const timeText=m=>[Math.floor(m/60),m%60].map(t=>String(t).padStart(2,'0')).join(':')
const timeline=$('timeline'),track=$('hours')
// On this model Gonghexin Road runs along the east edge (-Z), and
// Guangzhong West Road is on the north side (-X). Bearings increase clockwise.
const solarRay=V(),viewRay=V()
function bearing(ray){return (Math.atan2(-ray.z,-ray.x)/degree+360)%360}
function headingText(a){
 const octant=['北','东北','东','东南','南','西南','西','西北'][Math.round(a/45)%8]
 return octant+' '+String(Math.round(a)%360).padStart(3,'0')+'°'
}
function directionAt(m,out){
 const {dec,noon}=solar
 const H=(m-noon)*degree/4,{sin,cos}=Math
 const east=-cos(dec)*sin(H)
 const south=cos(dec)*cos(H)*sin(latitude)-sin(dec)*cos(latitude)
 const up=sin(latitude)*sin(dec)+cos(latitude)*cos(dec)*cos(H)
 return out.set(south,up,-east)
}
let solar,minutes=720,playing=false,rate=1,clockTimer,clockStart,clockOrigin,scrubbing=false
function calendarClock(){
 const item=calendar[season.value]
 solar=solarDay(item.day)
 $('dateLabel').textContent=item.date
 for(const [id,m] of [['rise',solar.rise],['set',solar.set]]){
  $(id+'At').textContent=timeText(m)
  timeline.style.setProperty('--'+id,(m/14.4)+'%')
  const caption=(id==='rise'?'观看日出':'观看日落')+' · '+headingText(bearing(directionAt(m,viewRay)))
  $(id).title=caption;$(id).setAttribute('aria-label',caption+' '+timeText(m))
 }
 setMinutes(minutes)
}
function setMinutes(m){
 minutes=clamp(Math.round(m),0,1440)
 const {noon,rise,set}=solar
 const height=Math.min(minutes-rise,set-minutes)
 if(height>=0&&fireworks.active)endShow()
 cityMotion.setTime(minutes,solar)
 const running=cityMotion.population.running>0
 $('runnerCaption').textContent=running?'公园慢跑':'慢跑休息中'
 $('runnerView').hidden=!running
 const asleep=cityMotion.roosting
 const caption=asleep?'夜宿鸟巢':height>=60?'湖上飞鸟':minutes>noon?'飞鸟归巢':'清晨离巢'
 if($('birdCaption').textContent!==caption){
  $('birdCaption').textContent=caption
  $('birdView').dataset.view=asleep?'14':'12'
  $('birdView').setAttribute('aria-label',asleep?'近看鸟巢':'近看飞鸟')
 }
 const evening=smooth(noon-90,noon+90,minutes)
 const warmth=smooth(-56,0,height)*(1-smooth(0,102,height))
 const dark=1-smooth(-50,75,height)
 const quiet=smooth(1260,1440,minutes)*.71+(1-smooth(rise-90,rise+38,minutes))*(.71+.29*smooth(0,122,minutes))
 night.value=dark
 // Fade only outside daylight hours, even while scrubbing or changing season.
 streetLight.value=smooth(0,20,-height)
 daylight.value.set(warmth,evening,smooth(-9,53,height),quiet)
 const tint=calendar[season.value].tint
 sunTint.value.set(...tint).lerp(V(1.24,.86-.17*evening,.69-.27*evening),warmth)
 // The low-angle clamp keeps the tiny display table's shadows legible.
 // Quantize only while scrubbing/playing. A stopped frame uses its exact minute.
 const sample=(playing||scrubbing)&&height>100?Math.round(minutes/5)*5:minutes
 directionAt(minutes,solarRay)
 directionAt(sample,sunDir.value)
 sunDir.value.setY(Math.max(.19,sunDir.value.y))
  .normalize().lerp(V(-.5,.8,.35),1-smooth(-45,-9,Math.min(sample-rise,set-sample))).normalize()
 sunCam.position.copy(sunDir.value).multiplyScalar(154).add(V(0,0,-7))
 sunCam.lookAt(0,0,-7);sunCam.updateMatrixWorld()
 sunVP.value.multiplyMatrices(sunCam.projectionMatrix,sunCam.matrixWorldInverse)
 lightKey=season.value*1441+sample
 const label=Math.abs(height)<=5?(evening?'日落':'日出')
  :height< -50?(minutes<300||minutes>=1380?'深夜':'夜晚')
  :height<0?(evening?'暮色':'破晓')
  :height<90?(evening?'黄昏':'清晨')
  :minutes<660?'上午':minutes<780?'正午':'午后'
 const clock=timeText(minutes)
 $('timeNow').textContent=clock
 $('period').textContent=label
 $('sunBearing').textContent=height<0?'太阳在地平线下':'太阳 '+headingText(bearing(solarRay))
 track.value=minutes
 track.setAttribute('aria-valuetext',clock+' '+label)
 const nearRise=Math.abs(minutes-rise)<=5,nearSet=Math.abs(minutes-set)<=5
 mark($('rise'),nearRise);mark($('set'),nearSet)
 mark($('day'),height>5);mark($('night'),height< -5)
 timeline.dataset.preview=height>=-29&&height<=58?(evening?'Set':'Rise'):dark>.5?'Night':'Day'
}
// Perspective projection of a direction at infinity, not a fixed point on
// the background. Never divide through a negative depth (a sun behind us).
function projectSun(){
 const heading=bearing(camera.getWorldDirection(viewRay))
 $('viewBearing').textContent='朝向 '+headingText(heading)
 $('needle').style.transform='rotate('+(-heading)+'deg)'
 const ray=viewRay.copy(solarRay).transformDirection(camera.matrixWorldInverse)
 if(ray.z>=-.01||solarRay.y<-.036){
  skySun.value.set(-10,-10,camera.aspect,0)
  return
 }
 const m=camera.projectionMatrix.elements
 skySun.value.set(.5-.5*m[0]*ray.x/ray.z,.5-.5*m[5]*ray.y/ray.z,
  camera.aspect,smooth(-.036,-.015,solarRay.y))
}
function resetClockTimer(){
 clearTimeout(clockTimer)
 if(!playing||document.hidden||!document.body.classList.contains('live'))return
 clockStart=performance.now();clockOrigin=minutes
 function tick(){
  if(!playing||document.hidden||!document.body.classList.contains('live'))return
  const value=(clockOrigin+(performance.now()-clockStart)*.024*rate)%1440
  setMinutes(Math.floor(value))
  schedule()
  clockTimer=setTimeout(tick,reduced?220:120)
 }
 clockTimer=setTimeout(tick,120)
}
function runClock(on){
 playing=on
 mark($('playTime'),on)
 const caption=on?'暂停时间':'播放一天'
 $('playTime').title=caption;$('playTime').setAttribute('aria-label',caption)
 resetClockTimer()
 if(!on){setMinutes(minutes);schedule()}
}
function jumpTo(m){
 clearFade();scrubbing=false
 if(playing)runClock(false)
 setMinutes(m);schedule()
}
function light(n){jumpTo(n?1260:720)}
$('day').onclick=()=>light(0);$('night').onclick=()=>light(1)
function watchSun(event){
 jumpTo(solar[event])
 const yaw=Math.atan2(-solarRay.x,-solarRay.z)
 if(mode===2){mode=0;roads.visible=false;$('legend').hidden=true;tools.forEach((b,i)=>mark(b,i===0))}
 if(event==='rise')go(-1,[-11,5,-3,yaw,.19,96])
 else{
  // Look out over the bridge from the east bank, clear of the theatre.
  const pitch=.178,d=32,reach=d*Math.cos(pitch)
  go(-1,[-3-reach*Math.sin(yaw),7.65-d*Math.sin(pitch),-1-reach*Math.cos(yaw),yaw,pitch,d])
 }
}
$('rise').onclick=()=>watchSun('rise');$('set').onclick=()=>watchSun('set')
$('playTime').onclick=()=>runClock(!playing)
$('speed').onclick=()=>{
 rate=rate===1?2:rate===2?.5:1
 $('speed').textContent=rate+'×'
 $('speed').title='切换速度 · '+(60/rate)+' 秒一天'
 resetClockTimer()
}
track.oninput=()=>{
 const next=+track.value
 clearFade()
 if(playing)runClock(false)
 scrubbing=true
 setMinutes(next);schedule()
}
track.onchange=track.onpointerup=track.onpointercancel=track.onblur=()=>{
 if(scrubbing){scrubbing=false;setMinutes(minutes);schedule()}
}
document.addEventListener('visibilitychange',resetClockTimer)
new MutationObserver(resetClockTimer).observe(document.body,{attributes:true,attributeFilter:['class']})
