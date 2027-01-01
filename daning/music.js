// Decode only on demand. The transport follows the audio clock independently
// of the simulated day and the 3D renderer's frame rate.
function createMusic(){
 const titles=['樱雨初晴','荷风轻摇','枫影圆舞','雪夜微光']
 const notes=['春樱 · 古筝与钢琴','夏荷 · 湖畔轻爵士','秋枫 · 大提琴与钢琴','冬雪 · 钟音与弦乐']
 const panel=$('musicPanel'),opener=$('musicOpen'),follow=$('musicFollow')
 const toggle=$('musicToggle'),play=$('musicPlay'),slider=$('volume'),status=$('musicStatus')
 let selected=0,automatic=true,enabled=false,context,master,voice,retiring,request=0
 let cache,offset=0,active=false,idleTimer
 const pending=new Map()
 const rows=calendar.map(({id},i)=>{
  const row=document.createElement('button')
  row.style.setProperty('--tone',getComputedStyle($(id)).getPropertyValue('--tone'))
  const art=$(id).querySelector('svg').cloneNode(true)
  row.innerHTML='<span class="art"></span><span><b>'+titles[i]+'</b><small>'+notes[i]+'</small></span><i aria-hidden="true"><span></span><span></span><span></span><span></span></i>'
  row.firstChild.append(art)
  row.onclick=()=>pick(i)
  $('musicList').append(row)
  return row
 })
 function show(on){
  panel.hidden=!on
  opener.setAttribute('aria-expanded',on)
  if(on){showLayers(false);$('help').style.display='none'}
 }
 function sync(){
  const action=enabled?'暂停':'播放'
  const title=action+'背景音乐 · '+titles[selected]
  toggle.title=title+' (M)'
  toggle.setAttribute('aria-label',title)
  play.title=action
  play.setAttribute('aria-label',action+'音乐')
  toggle.setAttribute('aria-pressed',enabled)
  play.setAttribute('aria-pressed',enabled)
  follow.setAttribute('aria-pressed',automatic)
  $('musicTitle').textContent=enabled?titles[selected]:'音乐'
  panel.classList.toggle('sounding',!!voice&&enabled)
  rows.forEach((row,i)=>row.setAttribute('aria-pressed',i===selected))
 }
 function decode(i){
  if(cache?.i===i)return Promise.resolve(cache.buffer)
  if(!pending.has(i)){
   const binary=atob(musicFiles[i])
   const bytes=new Uint8Array(binary.length)
   for(let n=0;n<binary.length;n++)bytes[n]=binary.charCodeAt(n)
   pending.set(i,context.decodeAudioData(bytes.buffer).finally(()=>pending.delete(i)))
  }
  return pending.get(i)
 }
 function fadeOut(seconds,remember){
  if(!voice)return
  const {source,level,start,at,i}=voice
  const now=context.currentTime
  if(remember&&i===selected)offset=(at+now-start)%source.buffer.duration
  // Bound concurrent sources even when the user races through the list.
  if(retiring)retiring.source.stop(now+.02)
  retiring=voice
  voice=null
  const gain=level.gain
  const current=gain.value
  gain.cancelScheduledValues(now)
  gain.setValueAtTime(current,now)
  gain.linearRampToValueAtTime(0,now+seconds)
  source.stop(now+seconds+.01)
 }
 async function update(){
  const token=++request,i=selected
  clearTimeout(idleTimer)
  status.textContent=''
  if(!enabled||!active){
   fadeOut(active ? .09 : .025,true)
   if(context)idleTimer=setTimeout(()=>{
    if(request===token)context.suspend().catch(()=>{})
   },250)
   sync()
   return
  }
  if(voice?.i===i){sync();return}
  sync()
  try{
   if(!context){
    context=new (window.AudioContext||window.webkitAudioContext)()
    master=context.createGain()
    master.gain.value=Number(slider.value)/100
    master.connect(context.destination)
   }
   // Resume during the original click, before waiting for the first decode.
   const [buffer]=await Promise.all([decode(i),context.resume()])
   if(token!==request)return
   cache={i,buffer}
   const source=context.createBufferSource(),level=context.createGain()
   source.buffer=buffer;source.loop=true
   source.connect(level);level.connect(master)
   const duration=voice ? 1.1 : .24
   fadeOut(duration,false)
   const start=context.currentTime,at=offset
   level.gain.setValueAtTime(0,start)
   level.gain.linearRampToValueAtTime(1,start+duration)
   source.onended=()=>{
    source.disconnect();level.disconnect()
    if(retiring?.source===source)retiring=null
   }
   source.start(start,at)
   voice={source,level,start,at,i}
   sync()
  }catch{
   if(token!==request)return
   enabled=false
   fadeOut(.08,false)
   show(true)
   status.textContent='音乐未能播放，请点击播放重试。'
   sync()
  }
 }
 function change(i){
  if(selected!==i){selected=i;offset=0}
  update()
 }
 function pick(i){
  automatic=false;enabled=true
  change((i+titles.length)%titles.length)
 }
 function visibility(){
  const next=!document.hidden&&document.body.classList.contains('live')
  if(next===active)return
  active=next
  update()
 }
 function onSeason(i){
  if(automatic)change(i)
 }
 opener.onclick=()=>show(panel.hidden)
 toggle.onclick=play.onclick=()=>{enabled=!enabled;update()}
 $('musicPrev').onclick=()=>pick(selected-1)
 $('musicNext').onclick=()=>pick(selected+1)
 follow.onclick=()=>{
  automatic=!automatic
  if(automatic)change(season.value)
  else sync()
 }
 slider.oninput=()=>{
  slider.setAttribute('aria-valuetext',slider.value+'%')
  slider.title='音量 '+slider.value+'%'
  if(master)master.gain.setTargetAtTime(Number(slider.value)/100,context.currentTime,.025)
 }
 slider.oninput()
 document.addEventListener('pointerdown',e=>{
  if(!panel.hidden&&!panel.contains(e.target)&&!$('musicBar').contains(e.target)&&!$('seasons').contains(e.target))show(false)
 })
 document.addEventListener('keydown',e=>{
  if(!active||e.ctrlKey||e.altKey||e.metaKey)return
  if(e.key==='Escape'&&!panel.hidden){show(false);opener.focus()}
  if(!e.repeat&&e.key.toLowerCase()==='m')toggle.click()
 })
 document.addEventListener('visibilitychange',visibility)
 new MutationObserver(visibility).observe(document.body,{attributes:true,attributeFilter:['class']})
 visibility();sync()
 return {onSeason}
}
