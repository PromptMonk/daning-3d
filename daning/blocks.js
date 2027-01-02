// The long faces of the mapped slabs carry balconies. Building-local coordinates
// keep doors, railings, shading and machinery aligned on rotated plots.
const forecourts=[]
function cityBlock(x,z,w,d,h,style,r=0){
 const home=style===5,shop=style===6
 if(home&&d>w){[w,d]=[d,w];r+=PI/2}
 const c=choose([ivory,0xe8d5bb,0xd7b697,0xf8f2e4,0xe3d7c5])
 const rand=randomStream(Math.round(10093*x+15241*z))
 const variant=Math.floor(rand()*4),cs=Math.cos(r),sn=Math.sin(r)
 const metal=[0x536467,0x6b5041,0x454648,0x526560][variant]
 const stone=[0xf5ebd8,0xebd8be,0xfff7e5,0xf1dfc8][variant]
 const floors=Math.max(3,Math.round(h*(home?1.24:1.11))),step=h/floors
 const cols=Math.max(3,Math.round(w*(home?1.56:2.05)))
 function part(geo,u,y,v,a,b,e,tint,f=0,params){
  draw(geo,x+u*cs+v*sn,y,z-u*sn+v*cs,a,b,e,tint,f,r,params)
 }
 const add=detailAt(x,z,r),fine=(...args)=>part(trimBox,...args)
 const glass=(u,y,v,a,b,e,n,m,finish=4)=>part(cube,u,y,v,a,b,e,metal,finish,[n,m,Math.max(1,Math.round(n*e/a)),rand()*73])
 // A shallow paved apron and a plinth ground the model without changing its lot.
 ctx.save();ctx.translate(x,z);ctx.rotate(-r)
 rect(0,0,w+.78,d+.79,shop?'#dbc8ac':'#baaf99')
 rect(0,d/2+.33,Math.min(w*.67,2.04),.74,'#d6c7b3')
 shade(0,0,w*1.13,d*1.13,.74)
 ctx.shadowBlur=20;ctx.shadowOffsetX=h*4;ctx.shadowOffsetY=-h*3
 ctx.shadowColor='#36241792';rect(0,0,w,d,'#61594f');ctx.restore()
 facade(x,h/2,z,w,h,d,style,r,cols,floors,c)
 add(0,.086,0,w+.16,.16,d+.18,0x796758)
 add(0,step+.015,0,w+.21,.105,d+.2,metal)
 add(0,step+.074,0,w+.22,.038,d+.21,stone)
 for(const s of [-1,1])for(const t of [-1,1]){
  add(s*(w/2-.039),h/2,t*(d/2-.04),.174,h,.174,shop?metal:stone)
 }
 if(home){
  forecourts.push({x,z,w,d,r})
  // One or two outdoor bays per flat, with returned sides on the glass guards.
  const bays=w<3.2?[0]:[-w*.288,w*.288]
  const bw=Math.min(1.54,w*(bays.length===1?.48:.297))
  for(const u of bays){
   glass(u,(h+step)/2,d/2+.034,bw-.06,h-step,.103,Math.max(2,Math.round(bw*2)),floors-1)
   for(const s of [-1,1])add(u+s*bw*.49,(h+step)/2,d/2+.092,.071,h-step,.238,variant===2?metal:stone)
   for(let j=1;j<floors;j++){
    const y=j*step,rail=y+.34*step
    add(u,y,d/2+.174,bw+.125,.074,.439,stone)
    add(u,y+.17*step,d/2+.36,bw,.32*step,.034,0x577578,2)
    add(u,rail,d/2+.361,bw+.045,.036,.056,variant===1?brass:metal,2)
    for(const s of [-1,1])fine(u+s*bw*.473,y+.17*step,d/2+.244,.028,.32*step,.21,0x587376,2)
    fine(u,y+.17*step,d/2+.386,.024,.32*step,.024,stone)
    if(rand()<.33){
     fine(u+bw*.214,rail,d/2+.387,bw*.36,.091,.135,0xbc7749)
     fine(u+bw*.214,rail+.063,d/2+.389,bw*.39,.076,.141,0x527044,3)
    }
   }
   add(u,h-.052,d/2+.182,bw+.15,.09,.444,stone)
  }
  // Glazed stairs and service louvers break up the other three elevations.
  const core=Math.min(1.24,w*.32)
  glass(0,h/2,-d/2-.056,core,h,.18,2,floors)
  for(const s of [-1,1]){
   add(s*core*.5,h/2,-d/2-.063,.087,h,.24,metal)
   const outer=s*(w/2+.06),v=-d*.185
   add(outer,h/2,v,.141,h,.24*d,metal)
   for(let j=1;j<floors;j++){
    add(outer+s*.041,step*(j+.44),v,.099,.44*step,.185*d,0x998d79,2)
    for(let k=0;k<3;k++)fine(outer+s*.092,step*(j+.32+.12*k),v,.026,.028,.172*d,0x3d4140)
   }
  }
  for(let j=2;j<floors;j++){
   const major=j%3===0&&variant!==1
   add(0,j*step,0,w+.114,major?.109:.049,d+.117,major?stone:0xb69b7b)
  }
 }else if(shop){
  // Separate display windows, a continuous bronze fascia and fabric shades.
  const fabric=[0x22554f,0x9a4631,0x334457,0x966837][variant]
  for(let j=2;j<floors;j++)add(0,j*step,0,w+.16,.092,d+.165,brass,2)
  for(const s of [-1,1]){
   glass(0,step*.525,s*(d/2+.011),w-.161,step*.87,.093,6,1,6)
   for(let k=-1;k<=1;k++){
    const u=k*w*.311,awning=w*.293
    add(u,step*.918,s*(d/2+.189),awning,.084,.445,fabric)
    add(u,step*.85,s*(d/2+.392),awning,.11,.046,fabric)
    fine(u,step*.782,s*(d/2+.396),awning,.028,.051,stone)
    fine(u,step*.82,s*(d/2+.28),awning*.87,.028,.041,0xffd081,1)
    add(u,step+.183,s*(d/2+.048),awning,.187,.109,metal)
    for(let i=-2;i<=2;i++)fine(u+i*.107,step+.187,s*(d/2+.108),.07,.085,.019,ivory,1)
   }
   for(let k=-1;k<=1;k++){
    add(s*(w/2+.043),h/2,d*k*.292,.139,h,.104,stone)
    add(w*k*.315,(h+step)/2,s*(d/2+.032),.113,h-step,.139,stone)
   }
   add(s*(w/2+.114),step,0,.33,.139,d+.12,metal)
   add(s*(w/2+.265),step-.063,0,.041,.04,d+.127,gold,1)
   for(const side of [-1,1]){
    add(s*(w/2+.169),.133,side*d*.348,.259,.213,d*.232,0xac9577)
    add(s*(w/2+.169),.287,side*d*.348,.238,.162,d*.217,0x45632b,3)
   }
  }
 }else{
  for(const s of [-1,1])for(let k=-2;k<=2;k++){
   add(w*k/6,h/2,s*(d/2+.072),.086,h,.21,k===0?brass:stone,k===0?2:0)
   add(s*(w/2+.072),h/2,d*k/6,.21,h,.086,k===0?brass:stone,k===0?2:0)
  }
  for(let j=3;j<floors;j+=4)add(0,h*j/floors,0,w+.31,.123,d+.311,metal,2)
 }
 // Recessed lobby with sidelights, two steps and a cantilevered entrance.
 const lobby=Math.min(w*.65,shop?1.18:1.79),front=d/2
 glass(0,.49*step,front+.066,lobby*.77,.897*step,.168,4,1,6)
 add(0,.07,front+.285,lobby+.17,.14,.65,stone)
 add(0,.138,front+.189,lobby+.06,.097,.413,0xc2ae94)
 for(const s of [-1,1]){
  add(s*lobby*.423,step*.5,front+.103,.111,step,.226,metal)
  add(s*lobby*.423,step*.61,front+.226,.048,.232,.04,0xffe6ae,1)
  fine(s*.053,step*.43,front+.171,.019,.224,.044,brass,2)
  if(home&&w>3){
   add(s*w*.348,.141,front+.211,.215*w,.18,.292,stone)
   add(s*w*.348,.28,front+.211,.204*w,.18,.246,0x446135,3)
  }
 }
 if(!shop){
  add(0,step+.022,front+.283,lobby+.18,.128,.6,metal,2)
  add(0,step-.035,front+.584,lobby+.148,.049,.018,gold,1)
 }
 if(shop||h>11)glow(x+(front+.19)*sn,step,z+(front+.19)*cs,1.72,.36)
 blockRoof({add,fine,part,glass,w,d,h,home,shop,variant,metal,stone})
}

// Only put entry courts in the space that remains clear after placing all lots.
function landscapeEntrances(){
 for(const {x,z,w,d,r} of forecourts){
  const cs=Math.cos(r),sn=Math.sin(r),add=detailAt(x,z,r)
  const point=(u,v)=>[x+u*cs+v*sn,z-u*sn+v*cs]
  const clear=(u,v)=>{
   const [a,b]=point(u,v)
   return Math.abs(a)<71.7&&Math.abs(b+7)<79.7&&!nearStreet(a,b,.49)
    &&!locals.some(p=>inStroke(p,2.6,a,b))&&!inPath(edge,a,b)&&!inPath(plot,a,b)
    &&!occupied.some(([px,pz,s,t])=>(px!==x||pz!==z)&&Math.abs(a-px)<s/2+.32&&Math.abs(b-pz)<t/2+.32)
  }
  const front=d/2,landing=front+1.39
  if(![-.68,0,.68].every(u=>clear(u,landing)&&clear(u,front+.82)))continue
  const walk=route([point(0,front+.3),point(0,landing)])
  line(walk,1.33,'#a89780');line(walk,1.22,'#d8c6ab')
  for(const s of [-1,1]){
   let end=.56
   while(end<w*.5+.67&&clear(s*(end+.24),landing))end+=.24
   const path=route([point(0,landing),point(end*s,landing)])
   line(path,.68,'#b3a08a');line(path,.59,'#d6c4aa')
   if(end<1.12||!clear(s*(end-.15),front+.77))continue
   const mid=s*(.37+end/2)
   add(mid,.101,front+.753,end-.68,.165,.38,0xc0a486)
   add(mid,.238,front+.753,end-.75,.195,.338,0x516f2c,3)
   add(s*.738,.23,front+.835,.074,.416,.074,0x4f4539)
   add(s*.738,.426,front+.835,.112,.102,.112,0xffe5ab,lampFinish)
   const [a,b]=point(s*.738,front+.835)
   lampGlow(a,.446,b,.96,.39)
  }
 }
}

function blockRoof({add,fine,part,glass,w,d,h,home,shop,variant,metal,stone}){
 const y=h+.158,roof=[0x988a7a,0xb9aa96,0x837e76,0xa69f8f][variant]
 add(0,h-.113,0,w+.104,.056,d+.114,0xffda91,1)
 add(0,h+.022,0,w+.24,.155,d+.244,stone)
 add(0,y-.037,0,w-.045,.074,d-.041,roof)
 for(const s of [-1,1]){
  add(0,y+.044,s*(d/2-.017),w+.115,.174,.121,stone)
  add(s*(w/2-.018),y+.046,0,.12,.178,d-.157,stone)
  fine(0,y+.139,s*(d/2-.018),w+.14,.024,.132,metal,2)
  fine(s*(w/2-.014),y+.139,0,.131,.024,d-.162,metal,2)
 }
 const roofGarden=shop?variant%2===0:variant===3
 const coreX=-w*.193,coreZ=-d*.159
 const a=Math.min(1.76,w*.389),b=Math.min(d*.36,1.25)
 const height=(shop?.29:.43)+variant*.089
 if(!shop&&!home&&variant===2){
  glass(0,y+.408,0,w*.869,.814,d*.863,12,2)
  for(const k of [0,1,2])add(0,y+.387*k,0,w*.899,.072,d*.88,k===2?gold:brass,k===2?1:2)
  add(0,y+.865,0,w*.83,.112,d*.819,roof)
  add(0,y+1.015,0,w*.58,.25,d*.51,metal)
  for(let k=-3;k<=3;k++)fine(w*.078*k,y+1.158,0,.062,.047,d*.507,stone)
  return
 }
 // Stepped lift headhouse, access door and louvered top.
 add(coreX,y+height*.5,coreZ,a,height,b,stone)
 add(coreX,y+height-.06,coreZ,a+.052,.071,b+.05,metal)
 add(coreX,y+height+.032,coreZ,a+.115,.078,b+.109,stone)
 fine(coreX-a*.22,y+height*.36,coreZ+b*.5,a*.27,height*.72,.042,metal)
 fine(coreX,y+height+.075,coreZ,a*.78,.045,b*.65,0x534e43)
 for(let k=-2;k<=2;k++)fine(coreX+a*.137*k,y+height+.112,coreZ,a*.076,.048,b*.638,0xb9b3a0,2)
 const n=d>2.96?2:1,unit=Math.min(.728,w*.288,d*.31)
 for(let k=0;k<n;k++){
  const u=w*.237,v=-d*.248+k*unit*1.225
  add(u,y+.131,v,unit,.261,unit,0xc3bbae)
  add(u,y+.045,v,unit+.054,.093,unit+.049,metal)
  part(trimFan,u,y+.266,v,unit*.413,.028,unit*.413,0x454b4c)
  part(trimFan,u,y+.282,v,unit*.126,.029,unit*.126,0xc8beae)
  for(let j=-2;j<=2;j++)fine(u+unit*.132*j,y+.289,v,.019,.014,unit*.844,0xa8a698)
  fine(u-unit*.52,y+.071,v,w*.414,.064,.061,0xd8c3a6,2)
 }
 if(roofGarden){
  // Dining terrace with timber decking, slats and a planted screen.
  const u=-w*.114,v=d*.229,a=w*.61,b=d*.257
  add(u,y+.019,v,a,.049,b,0xa17651)
  for(const s of [-1,1])for(const t of [-1,1])add(u+s*a*.459,y+.289,v+t*b*.461,.067,.553,.068,metal)
  for(const s of [-1,1])add(u,y+.561,v+s*b*.456,a,.081,.073,metal)
  for(let i=-4;i<=4;i++)add(u+a*.113*i,y+.626,v,a*.067,.056,b+.14,variant===2?stone:0xc9965b)
  add(0,y+.157,d*.409,w*.783,.248,.159,0x4e732e,3)
  add(w*.374,y+.146,d*.264,.191,.209,d*.306,0x577c37,3)
 }else if(shop){
  // Raised lantern roof on alternate shops.
  const a=w*.653,b=d*.227,v=d*.235
  glass(0,y+.17,v,a,.34,b,10,1)
  add(0,y+.369,v,a+.117,.075,b+.11,stone)
  add(0,y+.439,v,a,.067,b,0x516c72,2)
  for(let i=-3;i<=3;i++)add(i*a/6,y+.489,v,.053,.047,b+.032,metal,2)
  for(const s of [-1,1])add(s*w*.406,y+.132,0,.182,.218,d*.725,0x51723b,3)
 }else{
  const u=variant===2?w*.136:-w*.119,v=d*.242
  const a=w*.516,b=d*.189
  add(u,y+.064,v,a+.126,.128,b+.094,stone)
  add(u,y+.162,v,a,.087,b,0x354f5b,2)
  for(let i=-3;i<=3;i++)fine(u+i*a/6,y+.217,v,.032,.042,b+.027,0xd2c9b6)
  fine(u,y+.214,v,a,.037,.033,0xc9baa5)
 }
}
