// Use the same inline offline assets for the HTML and the WebGL render fixture.
const fs=require('node:fs')
const path=require('node:path')
const read=(name,encoding)=>fs.readFileSync(path.join(__dirname,name),encoding)
const tracks=['spring','summer','autumn','winter'].map(id=>read('audio/'+id+'.mp3','base64'))
const scripts=['render','geography','traffic','side-streets','park','viaduct','blocks','architecture','seasons','time','meadow','motion','fireworks','music','viewer']
const body='const musicFiles='+JSON.stringify(tracks)+'\n'+scripts.map(id=>read(id+'.js','utf8')).join('\n')
const brand='<img class="brand" alt="金色狮子品牌标识" width="307" height="250" src="data:image/png;base64,'+read('brand.png','base64')+'">'
const template=read('page.html.in','utf8').replace('<!--BRAND-->',brand)
module.exports={body,brand,template}
