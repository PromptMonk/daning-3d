// Keep the HTML gallery on screen until the first frame has real pixels.
window.daning=(function(){
 const byId=id=>document.getElementById(id)
 const notice=byId('notice'),retry=byId('retry'),root=document.body
 let ready=false,stopped=false,manual=false,timer
 function gallery(text){
  root.classList.remove('live')
  byId('ui').hidden=false
  notice.textContent=text
  retry.hidden=false
 }
 function fail(message){
  stopped=true
  clearTimeout(timer)
  gallery((message||'3D 加载失败')+'，已切换至静态预览。请用下方按钮切换画面。')
  retry.textContent='重试 3D'
 }
 byId('model').addEventListener('webglcontextlost',()=>fail('图形连接中断'))
 byId('showStill').onclick=()=>{
  manual=true
  const key=byId('seasons').dataset.season
  const preview=byId('timeline').dataset.preview
  const id=preview==='Rise'||preview==='Set'?key+preview:
    key==='spring'?(preview==='Night'?'night':'view'):key+(preview==='Night'?'Night':'')
  byId('snap-'+id).checked=true
  gallery('静态预览 · 请用下方按钮切换画面')
  retry.textContent='返回 3D'
 }
 retry.onclick=()=>{
  if(stopped||!ready){
   const url=new URL(location.href)
   url.searchParams.set('safe','1')
   location.replace(url.href)
  }else{
   manual=false
   root.classList.add('live')
   window.dispatchEvent(new Event('resize'))
  }
 }
 byId('gallery').addEventListener('change',()=>{manual=true})
 window.addEventListener('error',event=>{
  if(event.error&&!stopped)fail('3D 运行出错')
 })
 const safe=new URLSearchParams(location.search).has('safe')
 return {
  safe,fail,
  running:()=>!stopped,
  start(fn){
   if(!window.THREE){fail('未能加载三维组件');return}
   notice.textContent='正在启动 3D · 可先用下方按钮查看静态预览'
   timer=setTimeout(()=>{if(!ready)gallery('3D 启动较慢 · 当前为静态预览')},10000)
   requestAnimationFrame(()=>requestAnimationFrame(()=>{
    try{fn()}catch(err){
     if(!stopped)fail('当前浏览器未能启动 3D')
     console.error(err)
    }
   }))
  },
  firstFrame(renderer){
   if(stopped||ready)return
   const gl=renderer.getContext()
   if(gl.isContextLost()){fail('图形连接中断');return}
   const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
   if(!w||!h)return
   const size=Math.min(64,w,h)
   const pixels=new Uint8Array(size*size*4)
   gl.readPixels((w-size)>>1,(h-size)>>1,size,size,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
   let lo=765,hi=0
   for(let i=0;i<pixels.length;i+=4){
    const l=pixels[i]+pixels[i+1]+pixels[i+2]
    lo=Math.min(lo,l);hi=Math.max(hi,l)
   }
   if(hi<40||hi-lo<6){fail('未检测到有效的 3D 画面');return}
   clearTimeout(timer)
   ready=true
   if(manual){
    gallery('静态预览 · 3D 已就绪')
    retry.textContent='进入 3D'
   }else root.classList.add('live')
  }
 }
})()
