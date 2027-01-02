function facade(x,y,z,w,h,d,kind=4,angle=0,cols=9,rows=12,c=ivory){
 box(x,y,z,w,h,d,c,kind,angle,[cols,rows,Math.round(cols*d/w),rng()*73])
}
// Local coordinates keep ledges, balconies and trim aligned with each facade.
function detailAt(x,z,a){
 const cs=Math.cos(a),sn=Math.sin(a)
 return (u,y,v,w,h,d,c,f=0)=>box(x+u*cs+v*sn,y,z-u*sn+v*cs,w,h,d,c,f,a)
}
// Three separate spans along the mapped causeway, joined by a low footpath
// on the two islands. Pedestrians sample this same height function.
function archWay(){
 const n=136,length=bridgeRoute.getLength()
 let prev
 for(let i=0;i<=n;i++){
  const u=i/n,p=bridgeRoute.getPointAt(u),a=bridgeRoute.getTangentAt(u)
  const y=archHeight(u),yaw=-Math.atan2(a.z,a.x)
  const depth=Math.min(y,Math.max(.14,.39-y*.23))
  box(p.x,y-depth/2,p.z,length/n+.047,depth,1.18,0xe8d2ae,0,yaw)
  if(i%2)continue
  const rails=[]
  for(const side of [-1,1]){
   const pos=V(p.x-.54*side*a.z,y,p.z+.54*side*a.x)
   rails.push(pos)
   if(i%4===0){
    box(pos.x,y+.23,pos.z,.098,.49,.105,ivory,0,yaw)
    box(pos.x,y+.498,pos.z,.135,.065,.13,white,0,yaw)
    if(i%16===4)lampAt(pos.x,y+.61,pos.z)
   }
   if(prev){
    const last=prev[rails.length-1]
    for(const level of [.01,.21,.45]){
     const delta=V(0,level,0)
     rod(last.clone().add(delta),pos.clone().add(delta),level===.21?.025:.047,level?white:gold,level?0:lampFinish)
    }
   }
  }
  prev=rails
 }
}
function lampAt(x,y,z){draw(ball,x,y,z,.077,.092,.077,white,lampFinish);lampGlow(x,y,z,1.53,.83)}
archWay()
function circus(x,z){
 ellipse(x,z,5.41,5.36,'#baa890');shade(x,z,5.48,5.37)
 for(let i=0;i<5;i++)round(x,i*.127+.068,z,8.51-i*.28,.135,ivory)
 round(x,2,z,6.84,2.95,0x483d32)
 for(let i=0;i<64;i++){
  let a=i*TAU/64,dx=Math.sin(a),dz=Math.cos(a)
  box(x+6.86*dx,1.86,z+6.86*dz,.62,2.48,.11,i%3?0xf2bc74:0xffeac7,1,a)
  draw(pole,x+7.08*dx,1.87,z+7.08*dz,.093,2.61,.093,ivory)
  const at=detailAt(x+7*dx,z+7*dz,a)
  at(0,2.38,0,.68,.071,.14,brass,2)
  at(0,1.44,0,.68,.048,.09,0x805338)
  if(i%2===0){
   draw(pole,x+7.08*dx,.75,z+7.08*dz,.144,.24,.144,brass,2)
   draw(pole,x+7.08*dx,2.87,z+7.08*dz,.142,.19,.142,brass,2)
  }
  if(i%3===0)glow(x+7.13*dx,1,z+7.13*dz,2,.56)
 }
 for(let [y,r,h,c,f] of [[3,7.28,.21,gold,1],[3.32,7.65,.49,ivory,0],[3.61,7.58,.113,white,1],[3.78,7.35,.24,brass,2],[3.96,7.45,.096,gold,1]])round(x,y,z,r,h,c,f)
 // Staggered triangle courses around the circular theatre.
 let vertices=[],col=[],N=40
 function at(i,j){let a=(i+.5*(j%2))*TAU/N,b=j*PI/24
 return V(x+7.27*Math.cos(b)*Math.sin(a),4+6.8*Math.sin(b),z+7.27*Math.cos(b)*Math.cos(a))}
 function triangle(a,b,c){
  let m=a.clone().add(b).add(c).multiplyScalar(1/3)
  let k=.76+rng()*.34
  for(let v of [a,b,c]){vertices.push(...v.clone().lerp(m,.042));col.push(k,k*.72,k*.32)}
 }
 for(let i=0;i<N;i++)for(let j=0;j<12;j++){
  let a=at(i,j),b=at(i+1,j),c=at(i+j%2,j+1),d=at(i+1+j%2,j+1)
  triangle(a,b,c);if(j<11)triangle(c,b,d)
  rod(a,b,j%4===0?.034:.022,0xfce5a6,1)
  if(j<9)draw(shrub,...a,.047,.047,.047,0xfff2c3,1)
  rod(a,c,.016,0xffe59c,1);rod(b,c,.016,0xfde5ae,1)
 }
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.computeVertexNormals()
 let m=glsl(`attribute vec3 color;varying vec3 C,W,N;void main(){C=color;W=(modelMatrix*vec4(position,1.)).xyz;N=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,`
 varying vec3 C,W,N;uniform float night;
 ${code}
 void main(){
 vec3 n=normalize(N);vec3 r=reflect(normalize(W-cameraPosition),n);
 float h=sin(10.*r.x+3.*r.z)*.5+.5;
 float l=pow(max(0.,dot(r,normalize(vec3(-.64,.76,.25)))),7.);
 vec3 c=C*(.43+.43*h+.14*max(0.,n.y))+.56*l*vec3(1.,1.,.8);
 c*=mix(vec3(1.),vec3(.76,.68,.64),night);
 c+=vec3(.48,.25,.083)*night*pow(1.-clamp((W.y-2.36)/6.,0.,1.),2.);
 c+=pow(max(0.,dot(r,normalize(vec3(.71,.34,.47)))),30.)*vec3(.81,.65,.43);
 c+=vec3(.34,.22,.12)*pow(1.-clamp((W.y-2.36)/3.,0.,1.),2.);
 if(snow>.5){
  float flake=noise(W.xz*2.4);
  float cap=smoothstep(5.17,5.65,W.y+.68*(flake-.5)+.57*sin(W.x*2.+W.z*.68));
  c=mix(c,powder(.63-.07*(W.x+21.275),flake),cap);
 }
 gl_FragColor=vec4(c,1.);
 }`,{},{side:T.DoubleSide})
 const dome=new T.Mesh(geo,m)
 dome.scale.setScalar(domeScale);dome.position.set(x*(1-domeScale),0,z*(1-domeScale))
 scene.add(dome)
 round(x,10.8,z,1.05,.16,0xffe5b4,1)
 round(x,10.96,z,.83,.2,brass,2)
 for(let i=0;i<12;i++){
  const a=i*PI/6
  draw(pole,x+.69*Math.sin(a),11.2,z+.69*Math.cos(a),.037,.37,.037,brass,2)
 }
 round(x,11.34,z,.8,.087,white,1)
 round(x,11.42,z,.7,.092,brass,2)
 box(x,2.76,z+7,6,.24,2.26,ivory)
 for(let i=-3;i<=3;i++){
  box(x+i*.76,1.57,z+7.21,.73,1.83,.064,0x493a31)
  box(x+i*.76,1.63,z+7.25,.63,1.61,.045,i%2?0xffce85:0xf9e4bb,1)
  box(x+i*.76,1.38,z+7.285,.061,.49,.058,brass,2)
  box(x+i*.76,2.88,z+7.5,.048,.075,1.18,brass,2)
 }
 for(let j=0;j<3;j++)box(x,.22+j*.137,z+8.51-j*.245,5.68,.14,.41,ivory)
 box(x,2.66,z+8.1,6,.1,.1,gold,1)
 const sign=document.createElement('canvas')
 sign.width=640;sign.height=96
 const s=sign.getContext('2d')
 s.fillStyle='#64462a';s.fillRect(0,0,640,96)
 s.font='bold 62px Microsoft YaHei';s.fillStyle='#ffebb6'
 s.textAlign='center';s.textBaseline='middle'
 s.fillText('上  海  马  戏  城',320,52)
 const plaque=glsl(basicVert,`varying vec2 v;uniform sampler2D map;
 void main(){gl_FragColor=texture2D(map,v);}`,{map:{value:new T.CanvasTexture(sign)}})
 let entry=new T.Mesh(new T.PlaneGeometry(4.56,.68),plaque)
 entry.scale.setScalar(domeScale);entry.position.set(x,2.96*domeScale,z+8.18*domeScale);scene.add(entry)
 for(let dx of [-2.76,-1.8,1.8,2.76])draw(pole,x+dx,1.53,z+7.92,.086,2.2,.086,ivory)
}
const domeScale=.59
landmark={x:circusAt[0],z:circusAt[1],scale:domeScale}
circus(...circusAt)
landmark=null
function tower(x,z,a){
 const w=7.9,d=6.7,base=5.4/.77,h=15.16
 const local=detailAt(x,z,a)
 facade(x,base+h/2,z,w,h,d,4,a,30,20)
 for(let j=1;j<20;j++){
  local(0,base+j*h/20,0,w+.08,.115,d+.1,0xa19b8b)
  local(0,base+j*h/20+.065,0,w+.082,.044,d+.105,0xffe4b0,j%4===0?1:0)
 }
 for(let side of [-1,1]){
  for(let j=0;j<=15;j++){
   let big=j%5===0
   local((j/15-.5)*w,base+h*.5,d*.505*side,big?.115:.048,h+.41,.135,big?ivory:0xdfcbb2)
  }
  for(let j=0;j<=12;j++)local(w*.505*side,base+h*.5,(j/12-.5)*d,.145,h+.36,.074,0xffedce)
  local(w*.51*side,base+h*.5,-d*.491,.095,h+.39,.084,gold,1)
 }
 for(let j=0;j<=20;j+=5)local(0,base+j*h/20,0,w+.21,.1,d+.22,j===20?white:ivory,j===20?1:0)
 const roof=base+h
 for(let side of [-1,1]){
  local(side*(w/2-.19),base+h/2,d*.51,.145,h+.26,.145,0xffd99c,1)
  local(side*(w/2-.34),base+h/2,d*.51,.104,h+.26,.146,brass,2)
  for(let j=1;j<4;j++){
   const y=base+h*j/4
   local(0,y,0,w+.25,.35,d+.24,0x524336,2)
   local(0,y+.13,d*.52*side,w+.26,.062,.09,gold,1)
  }
 }
 // Recessed mechanical crown, ventilated screen and pin lights.
 local(0,roof+.57,0,w-.06,1.08,d-.06,0x394b50)
 for(let j=0;j<5;j++)local(0,roof+.18+j*.192,0,w+.15,.058,d+.12,j===2?gold:0xa79478,j===2?1:2)
 for(let side of [-1,1]){
  for(let k=-7;k<=7;k++)local(k*.532,roof+.54,side*d*.51,.061,1.03,.147,ivory)
  for(let k=-6;k<=6;k++)local(side*w*.51,roof+.54,k*.515,.144,1.03,.063,ivory)
 }
 local(0,roof+1.1,0,w+.19,.121,d+.18,white,1)
 local(0,roof+1.23,0,w-.24,.17,d-.32,0x8a8379)
 local(0,roof+1.63,0,w*.73,.72,d*.65,0x766f68)
 for(let j=0;j<3;j++)local(0,roof+1.43+j*.23,0,w*.75,.087,d*.67,0xd8c6ab)
 for(let i=-2;i<=2;i++){
  local(i*1.03,roof+2.11,0,.87,.25,2.91,0xc7baae)
  for(let k of [-1,1])local(i*1.03,roof+2.25,k*.71,.6,.06,.67,0x4f5652)
 }
}
function mall(){
 let [x,z]=mallAt
 shade(x,z,19,16)
 ellipse(x,z,6.85,5.63,'#d1c4ab')
 for(let r of [5.5,4.5,3.5]){
  round(x,.11,z,r,.16,ivory)
  round(x,.21,z,r-.13,.06,0xb69a72)
 }
 round(x,.32,z,2.6,.22,ivory);round(x,.46,z,2.49,.07,0x188681)
 for(let i=0;i<18;i++){
  let a=i*TAU/18
  tree(x+4.69*Math.cos(a),z+4.51*Math.sin(a),.62+.18*Math.cos(i),.21)
 }
 for(let i=0;i<19;i++){
  let a=TAU*i/19,dx=Math.sin(a),dz=Math.cos(a),X=x+dx*10,Z=z+dz*8.8
  let h=4.55+.58*Math.cos(a*3)
  facade(X,h*.5,Z,4.73,h,5.81,6,a,8,5)
  box(X,h+.12,Z,4.84,.31,5.94,ivory,0,a)
  box(X+2.93*dx,1.31,Z+2.93*dz,4.66,.091,.13,gold,1,a)
  for(let k=0;k<13;k++){
   let u=(k/13-.5)*4.54,l=(h-1.8)*(.75+Math.cos(k*.5+a)*.25)
   box(X+3*dx+u*dz,h-l/2,Z+3*dz-u*dx,.154,l,.16,ivory,0,a)
  }
  const shop=detailAt(X,Z,a)
  shop(0,1.44,3.17,4.71,.18,.74,0x725439,2)
  shop(0,1.38,3.54,4.71,.072,.054,0xffdb9b,1)
  shop(0,h+.22,2.99,4.74,.132,.14,gold,1)
  for(let u of [-1.86,-.95,0,.95,1.86])shop(u,.67,3.25,.08,1.34,.1,brass,2)
  shop(0,h+.32,0,3.13,.12,3.4,0x7f9048)
  for(let sign of [-1,1]){
   shop(0,h+.49,sign*2.33,4.2,.06,.067,brass,2)
   for(let u of [-2,-1,0,1,2])shop(u,h+.37,sign*2.33,.04,.3,.04,brass,2)
  }
  for(let j=0;j<4;j++)draw(leaf,X+rng()*2-1,h+.58,Z+rng()*2-1,.39,.48,.39,0x687e39,3)
  glow(X+3*dx,.68,Z+3*dz,2.52,.71)
 }
 const sign=document.createElement('canvas')
 sign.width=768;sign.height=126
 const pen=sign.getContext('2d')
 pen.fillStyle='#4c382b';pen.fillRect(0,0,768,126)
 pen.font='bold 74px Microsoft YaHei';pen.textBaseline='middle';pen.textAlign='center'
 pen.fillStyle='#ffe0a1';pen.fillText('上 海 久 光 中 心',384,67)
 const logo=new T.Mesh(new T.PlaneGeometry(4.43,.73),glsl(basicVert,`
 varying vec2 v;uniform sampler2D board;
 void main(){gl_FragColor=texture2D(board,v);}`,{board:{value:new T.CanvasTexture(sign)}}))
 logo.position.set(x,1.93,z+12.36);scene.add(logo)
 box(x,1.94,z+12.23,4.51,.8,.22,brass,2)
 for(let j=0;j<3;j++)box(x,.048+j*.083,z+12.91-j*.28,5.2,.128,.46,ivory)
 for(let [X,Z,a] of [[x-8.96,z-2,.16],[x+3.9,z-6.43,-.19]]){
  facade(X,2.69,Z,9.54,5.38,8.49,6,a,16,5)
  landmark={x:X,z:Z,scale:.77}
  tower(X,Z,a)
  landmark=null
 }
}
mall()
// Daning International: low shopfronts along two pedestrian streets across
// Daning Road, with a taller block at the southern end of the retail parcel.
const retail=polygon(geography.blocks[2])
paint(retail,'#d7bf99')
sideStreets.paintRoads()
for(const [s,w,h] of [
 [348,-87,3.52],[382,-47,3.97],[420,3,3.37],[452,48,4.14],
 [403,-115,3.85],[437,-69,3.38],[470,-21,4.63],[502,15,3.5],
 [459,-149,4.3],[487,-98,3.68],[526,-47,8.02],[556,-12,5.58]
]){
 const [x,z]=site([s,w])
 if(!nearStreet(x,z,2.3))cityBlock(x,z,3.83,4.34,h,h>6?4:6,.57)
}
for(const [s,w] of [[375,-86],[418,-34],[454,23],[512,-75],[476,-124]]){
 const [x,z]=site([s,w])
 ellipse(x,z,.95,.95,'#efdbb1')
 tree(x,z,.74);lamp(x+.51,z+.52,.73)
}
const occupied=[]
const entrances=geography.metro.map(site)
function freeBlock(x,z,w,d){
 if(Math.abs(x)+w*.54>71||Math.abs(z+7)+d*.55>79)return false
 if(inPath(parkBoundary,x,z)||inPath(plot,x,z)||inStroke(plot,4,x,z)||inPath(retail,x,z))return false
 if(x> -30&&x< -14&&z< -24&&z> -44)return false
 if(Math.hypot(x-circusAt[0],z-circusAt[1])<6+Math.max(w,d)*.57)return false
 if(entrances.some(([u,v])=>Math.hypot(u-x,v-z)<3+Math.max(w,d)*.56))return false
 if(occupied.some(([u,v,a,b])=>Math.abs(x-u)<(w+a)*.5+.67&&Math.abs(z-v)<(d+b)*.5+.67))return false
 for(const u of [x-w/2,x+w/2])for(const v of [z-d/2,z+d/2]){
  if(nearStreet(u,v,.91)||locals.some(p=>inStroke(p,3.1,u,v))||inPath(edge,u,v))return false
 }
 occupied.push([x,z,w,d])
 return true
}
function neighbourhood(x,z,w,d,h,r,style){
 cityBlock(x,z,w,d,h,style,r)
 for(const s of [-1,1]){
  const u=x+s*w*.43,v=z+d*.5+1.02
  if(!nearStreet(u,v,1.04)&&!sideStreets.near(u,v,.53)&&!inPath(edge,u,v))tree(u,v,.49+rng()*.54)
 }
}
// Recover the dominant wall direction and footprint size for mapped buildings.
for(const footprint of geography.buildings){
 const pts=footprint.map(site)
 let len=0,r=0
 for(let i=0;i<pts.length;i++){
  const [x,z]=pts[i],[u,v]=pts[(i+1)%pts.length],l=Math.hypot(u-x,v-z)
  if(l>len){len=l;r=Math.atan2(z-v,u-x)}
 }
 r-=Math.round(r/(PI/2))*PI/2
 const cs=Math.cos(r),sn=Math.sin(r)
 const U=pts.map(([x,z])=>x*cs-z*sn),W=pts.map(([x,z])=>x*sn+z*cs)
 const u=(Math.max(...U)+Math.min(...U))/2,v=(Math.max(...W)+Math.min(...W))/2
 const x=u*cs+v*sn,z=v*cs-u*sn
 const w=clamp(Math.max(...U)-Math.min(...U),1.72,7.6),d=clamp(Math.max(...W)-Math.min(...W),1.86,7.5)
 if(freeBlock(x,z,w,d))neighbourhood(x,z,w,d,2.55+rng()*(z>6?4.4:z< -16?2.3:5.6),r,5)
}
// Fill blocks without building coverage with illustrative residential slabs.
// Leave the park boundary and both carriageways clear.
for(let j=0;j<22;j++)for(let i=0;i<18;i++){
 const x=-67+i*7.91+rng()*1.4,z=-82+j*7.17+rng()
 const w=3.58+rng()*2,d=3.2+rng()*1.04
 if(!freeBlock(x,z,w,d))continue
 const hotel=Math.abs(x+44)<9&&Math.abs(z-18)<8
 const commercial=z< -54||x< -38||x>22&&z< -31
 const h=hotel?10+rng()*4:(z>21?2.3:3.6)+rng()*(commercial?7.7:z>18?3.7:5.2)
 neighbourhood(x,z,w,d,h,z< -50&&x>9?.45:x< -39&&z>4?-.18:.087,commercial?choose([4,6]):5)
}
landscapeEntrances()
for(let j=0;j<1580;j++){
 const x=rng()*142-71,z=rng()*158-86
 if(inPath(parkBoundary,x,z)||inPath(plot,x,z)||inPath(retail,x,z)||nearStreet(x,z,.78)||locals.some(p=>inStroke(p,3,x,z)))continue
 if(occupied.some(([u,v,w,d])=>Math.abs(u-x)<w*.54+.18&&Math.abs(v-z)<d*.57+.5))continue
 if(Math.hypot(x-circusAt[0],z-circusAt[1])>6.4)tree(x,z,.51+rng()*.73)
}
// The conference centre sits at the narrow western neck of the main basin.
const hallAt=site([132,652])
cityBlock(...hallAt,3.71,4.35,2.01,6,.05)
// Two park entrances and the metro pavilions.
function wayfinding(text,x,y,z,yaw,width,height,bg){
 const sign=document.createElement('canvas')
 sign.width=512;sign.height=Math.round(512*height/width)
 const pen=sign.getContext('2d')
 pen.fillStyle=bg;pen.fillRect(0,0,sign.width,sign.height)
 pen.fillStyle='#fff6d6';pen.font='600 '+Math.round(.81*sign.height)+'px Microsoft YaHei'
 pen.textBaseline='middle';pen.textAlign='center';pen.fillText(text,256,sign.height*.53,475)
 const m=new T.Mesh(new T.PlaneGeometry(width,height),glsl(basicVert,
 'varying vec2 v;uniform sampler2D map;void main(){gl_FragColor=texture2D(map,v);}',
 {map:{value:new T.CanvasTexture(sign)}}))
 m.position.set(x,y,z);m.rotation.y=yaw;scene.add(m)
}
const gates=[site([-57,531]),site([-80,1])]
for(const [i,[x,z]] of gates.entries()){
 const a=i?0:PI/2,at=detailAt(x,z,a)
 for(const dx of [-2.1,-1.45,1.45,2.1]){
  at(dx,.81,0,.17,1.62,.23,ivory)
  at(dx,1.53,0,.22,.23,.26,gold,1)
 }
 at(0,1.88,0,4.75,.44,.48,0x70533a)
 at(0,2.17,0,5.03,.12,.63,brass,2)
 at(0,1.63,0,4.75,.053,.52,gold,1)
 for(const side of [-1,1])wayfinding('大 宁 公 园',x+.25*side*Math.sin(a),1.88,z+.25*side*Math.cos(a),side>0?a:a+PI,2.39,.438,'#624028')
}
for(const [i,[x,z]] of entrances.entries()){
 box(x,.47,z,2.25,.94,1.06,0x36515c,0,.1)
 box(x,1.05,z,2.46,.16,1.26,ivory,0,.1)
 box(x,1.17,z,2.44,.15,1.23,0xe73637,0,.1)
 box(x,1.32,z,.14,.14,1.32,white,1,.1)
 wayfinding('上海马戏城  '+(i+1),x+.057,.77,z+.555,.1,2.1,.35,'#a62e30')
 glow(x,1.1,z+.5,1.6,.64)
}
const roads=new T.Group()
function highlight(points,color,width,alpha,dash=false,height=.095,order=dash?9:8){
 const vertices=[]
 // Use the same mitered offsets as the deck. Clip each edge at the table
 // boundary instead of scaling the off-table endpoints toward its centre.
 const left=streetPlan.parallel(points,-width/2),right=streetPlan.parallel(points,width/2)
 function strip(a,b,c,d){
  let poly=[a,b,c,d]
  for(const [axis,bound,sign] of [[0,-72,-1],[0,72,1],[1,-87,-1],[1,73,1]]){
   const next=[]
   for(let i=0;i<poly.length;i++){
    const p=poly[i],q=poly[(i+1)%poly.length]
    const inside=(p[axis]-bound)*sign<=0
    if(inside)next.push(p)
    if(inside!==((q[axis]-bound)*sign<=0)){
     const t=(bound-p[axis])/(q[axis]-p[axis])
     next.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])])
    }
   }
   poly=next
  }
  for(let i=2;i<poly.length;i++)for(const [x,z] of [poly[0],poly[i-1],poly[i]])vertices.push(x,height,z)
 }
 for(let i=1;i<points.length;i++){
  if(!dash){strip(left[i-1],right[i-1],right[i],left[i]);continue}
  const p=points[i-1],q=points[i],dir=unit(p,q),len=Math.hypot(p[0]-q[0],p[1]-q[1])
  for(let s=0;s<len;s+=1.88){
   const end=Math.min(len,s+1.03),r=width/2
   strip(shift(p,dir,s,-r),shift(p,dir,s,r),shift(p,dir,end,r),shift(p,dir,end,-r))
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 const m=new T.Mesh(g,new T.MeshBasicMaterial({color,transparent:true,opacity:alpha,depthTest:false,depthWrite:false,side:T.DoubleSide}))
 m.renderOrder=order;roads.add(m)
}
for(const {points,half} of streets)highlight(points,0xffbe51,half*2,.32)
highlight(streetPlan.portals,0xffce75,.62,.9,true)
const metroLine=[[-440,-18],[-202,-30],[-95,-36],[-20,-42],[90,-58],[180,-78],[257,-102],[310,-119],[370,-145],[466,-191],[555,-241],[646,-298],[749,-356]].map(site)
highlight(elevated.pts,0x52d6ff,3.48,.67,false,streetPlan.deck.y+.05,9)
highlight(metroLine,0xe63232,.87,.96,false,.095,10)
for(const [r,color] of [[1.48,0xc22332],[.96,0xfff6e3]]){
 const disc=new T.Mesh(new T.CircleGeometry(r,36).rotateX(-PI/2),new T.MeshBasicMaterial({color,transparent:true,depthTest:false,depthWrite:false}))
 disc.position.set(metroLine[1][0],.18,metroLine[1][1]);disc.renderOrder=r>1?11:12;roads.add(disc)
}
for(const m of roads.children)m.userData.alpha=m.material.opacity
roads.visible=false;scene.add(roads)
// A winter detail on the lawn. Flagged instances share the regular draw calls.
function snowman(x,z,s){
 const part=(geo,u,y,v,w,h,d,color,rot=0)=>draw(geo,x+s*u,s*y,z+s*v,s*w,s*h,s*d,color,0,rot,[0,0,0,-1])
 part(ball,0,.51,0,.59,.61,.58,0xf3faff)
 part(ball,0,1.37,0,.425,.438,.43,0xf6fcff)
 part(disc,0,1.043,0,.42,.144,.424,0xc32a29)
 part(cube,-.19,.84,.484,.17,.51,.085,0xc32a29)
 part(disc,0,1.704,0,.483,.086,.49,0x233044)
 part(disc,0,1.906,0,.319,.34,.321,0x253449)
 part(disc,0,1.815,0,.324,.082,.327,0xd23822)
 for(let k of [-1,1]){
  part(ball,k*.15,1.454,.39,.049,.049,.048,0x241c16)
  part(pole,k*.66,.866,0,.031,.55,.031,0x68412b,new T.Quaternion().setFromAxisAngle(V(0,0,1),-k*.94))
 }
 part(newCone(),0,1.348,.538,.075,.327,.074,0xef6621,new T.Quaternion().setFromAxisAngle(V(1,0,0),PI/2))
 for(let y of [.39,.65,.85])part(ball,.066,y,.562-(y>.72?.07:0),.047,.047,.055,0x35251e)
}
snowman(-25,-11,1.09)
snowman(-23.63,-10.97,.73)
const floorMesh=board()
flush();lights()
