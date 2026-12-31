const fs=require('node:fs')
process.chdir(__dirname)
const read=file=>fs.readFileSync(file,'utf8')
const body=['render','park','architecture','viewer'].map(f=>read(f+'.js')).join('\n')
const engine='/*'+read('../node_modules/three/LICENSE')+'*/\n'+read('../node_modules/three/build/three.min.js')
const views=[['view','日景'],['night','夜景'],['winter','雪后日景'],['winterNight','雪后夜景'],['lake','大宁湖'],['circus','上海马戏城'],['mall','久光中心'],['places','俯瞰']]
let inputs='',images='',labels='',rules=''
views.forEach(([name,title],i)=>{
 const id='snap-'+name
 const bytes=fs.readFileSync(name+'.jpg')
 if(bytes.readUInt16BE(0)!==0xffd8||bytes.readUInt16BE(bytes.length-2)!==0xffd9)throw Error('Invalid preview '+name)
 inputs+='<input type="radio" name="scene" id="'+id+'" autocomplete="off" '+(i?'':'checked')+'>'
 labels+='<label for="'+id+'">'+title+'</label>'
 images+='<img alt="大宁沙盘 · '+title+'截图" id="image-'+id+'" src="data:image/jpeg;base64,'+bytes.toString('base64')+'">'
 rules+='#'+id+':checked~figure #image-'+id+'{display:block}\n'
 rules+='#'+id+':checked~.choices [for="'+id+'"]{background:#795624;color:#fff0c1;border-color:#eabe70}\n'
 rules+='#'+id+':focus-visible~.choices [for="'+id+'"]{outline:2px solid #ffd68a}\n'
})
const page=read('page.html.in').replace('/*GALLERY_RULES*/',()=>rules)
function gallery(lite){
 const caption=lite?'大宁沙盘 · 静态预览，请用下方按钮切换画面':'<span id="notice" role="status">大宁沙盘 · 静态预览，请用下方按钮切换画面</span><button id="retry" hidden>重试 3D</button>'
 return '<section id="gallery" aria-label="大宁沙盘静态预览">'+inputs+'<div class="caption">'+caption+'</div><figure>'+images+'</figure><div class="choices">'+labels+'</div></section>'
}
const script=s=>'<script>'+s.replace(/<\/script/gi,'<\\/script')+'</script>'
const scripts=script(read('boot.js'))+script(engine)+script('window.daning.start(function(){\n'+body+'\n})')
const full=page.replace('<!--GALLERY-->',()=>gallery(false)).replace('<!--scripts-->',()=>scripts)
const lite=page.split('<body>')[0]+'<body>'+gallery(true)+'</body></html>'
fs.writeFileSync('../Daning.html',full)
fs.writeFileSync('page.html',full)
fs.writeFileSync('../Daning-lite.html',lite)
