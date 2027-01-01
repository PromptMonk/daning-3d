const {chromium}=require('playwright-core')
const mode=process.argv[2]
;(async()=>{
let browser=await chromium.launch({channel:'msedge'})
try{
const p=await browser.newPage({viewport:{width:1440,height:810}})
p.on('pageerror',e=>{console.error(e);process.exitCode=1})
p.on('console',msg=>{if(msg.type()==='error')console.error(msg.text())})
await p.goto(require('url').pathToFileURL(require('path').resolve('Daning.html')).href)
console.log('document',await p.title())
// UI diagnostics must not replace the clean renders bundled by build.cjs.
const path=require('node:path')
const output=require('node:fs').mkdtempSync(path.join(require('node:os').tmpdir(),'daning-ui-'))
console.log('UI screenshots:',output)
const snap=async(name,ms=1300)=>{await p.waitForTimeout(ms);await p.screenshot({path:path.join(output,name+'.jpg'),quality:95,timeout:45000})}
await p.waitForSelector('body.live #model',{state:'visible',timeout:20000})
await snap('view',300)
if(!mode)return
await p.click('#night');await snap('night',700)
await p.click('#day')
for(let [i,id] of ['lake','circus','mall'].entries()){await p.locator('nav button').nth(i+1).click();await snap(id,1760)}
await p.locator('aside button').nth(1).click();await snap('places',1800)
await p.locator('aside button').nth(2).click();await snap('transit',1700)
await p.locator('#pins button:visible').first().click();await snap('route',1600)
await p.click('#plus');await p.waitForTimeout(450);await p.click('#minus')
await p.click('#about');await p.waitForSelector('#help',{state:'visible'});await p.click('#about')
await p.keyboard.press('h');await p.waitForSelector('#ui',{state:'hidden'});await p.keyboard.press('h')
await p.locator('aside button').nth(3).click();await p.mouse.move(600,450);await p.mouse.down();await p.mouse.move(710,410);await p.mouse.up()
await p.mouse.wheel(0,-130)
await p.mouse.down({button:'right'});await p.mouse.move(720,460);await p.mouse.up({button:'right'});await snap('orbit')
await p.click('#reset');await p.setViewportSize({width:390,height:844});await snap('mobile',1700)
console.log('checks completed')
}finally{await browser.close()}
})()
