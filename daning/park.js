const gold=0xffd487,ivory=0xffefd0,white=0xfff8e7,brown=0x5c4931,brass=0xac7a3d
const tex=document.createElement('canvas'),scale=20
tex.width=144*scale;tex.height=160*scale
const ctx=tex.getContext('2d',{willReadFrequently:true})
ctx.scale(scale,scale);ctx.translate(72,87)
function rect(x,z,w,d,c){ctx.fillStyle=c;ctx.fillRect(x-w/2,z-d/2,w,d)}
function ellipse(x,z,a,b,c,rot=0){
 ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,z,a,b,rot,0,TAU);ctx.fill()
}
function shade(x,z,r,d=r,opacity=.55){
 ctx.save();ctx.translate(x,z);ctx.scale(r,d)
 let grad=ctx.createRadialGradient(0,0,0,0,0,1)
 grad.addColorStop(0,'rgba(25,19,9,'+opacity+')');grad.addColorStop(.52,'rgba(32,24,10,'+opacity*.65+')');grad.addColorStop(1,'rgba(54,25,10,0)')
 ctx.fillStyle=grad;ctx.fillRect(-1,-1,2,2);ctx.restore()
}
function line(path,width,color,dash=[]){
 ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke(path);ctx.setLineDash([])
}
function curve(list,loop=false){return new T.CatmullRomCurve3(list.map(([x,z])=>V(x,0,z)),loop)}
function pathOf(chain){
 let path=new Path2D();for(let p of chain.getPoints(300))path.lineTo(p.x,p.z)
 if(chain.closed)path.closePath()
 return path
}
function path(points,w,c){let p=pathOf(curve(points));line(p,w,c);return p}
function inStroke(p,w,x,z){ctx.lineWidth=w;return ctx.isPointInStroke(p,(x+72)*scale,(z+87)*scale)}
function inPath(p,x,z){return ctx.isPointInPath(p,(x+72)*scale,(z+87)*scale)}
// Project the same survey points into the ground texture, mesh and picking masks.
function polygon(list){
 const path=new Path2D()
 list.forEach(p=>path.lineTo(...site(p)));path.closePath()
 return path
}
function paint(path,color){ctx.fillStyle=color;ctx.fill(path)}
function route(points){
 const p=new Path2D()
 points.forEach(q=>p.lineTo(...q))
 return p
}
const parkBoundary=polygon(geography.park),beach=polygon(geography.sand)
const plot=polygon(geography.mall),circusAt=site([0,7]),mallAt=site([203,24])
const trafficColors=[ivory,0xe8ded4,0x8c918b,0xa94736,0x343440,0x363d4e,0x8a553c,0x286273]
rect(0,-7,144,160,'#b7a995')
for(const block of geography.blocks){
 const p=polygon(block)
 paint(p,'#83885a');line(p,1,'#ded2bc')
}
paint(parkBoundary,'#83954c')
ctx.save();ctx.clip(parkBoundary)
for(let i=0;i<3800;i++){
 const x=rng()*106-42,z=rng()*125-50
 ellipse(x,z,rng()*2.7,rng()*1.5,choose(['#aabe531c','#39512513','#bdc85c1b']))
}
ctx.restore()
paint(plot,'#d4c6ae');line(plot,.34,'#e4d4bb')
const lampSites=[]
function lamp(x,z,h=.98){
 lampSites.push([x,z,h])
 draw(pole,x,h/2,z,.032,h,.032,0x4d3923)
 draw(pole,x,.13,z,.074,.26,.074,brass)
 draw(ball,x,h,z,.094,.12,.094,0xfff9df,1)
 glow(x,h,z,1.78,.96)
 ellipse(x,z,.37,.37,'#ffe3a04d')
}
const junctionClear=(x,z,r=6.4)=>streetPlan.junctions.every(j=>Math.hypot(x-j.x,z-j.z)>r)
// Wanrong Road passes below the park between the two portals.
const streets=[],[northPortal,southPortal]=streetPlan.portals
for(const road of streetPlan.roads){
 const {pts,half,k}=road
 const lines=k!==2?[pts]:[
  [...pts.filter(([x])=>x>southPortal[0]),southPortal],
  [northPortal,...pts.filter(([x])=>x<northPortal[0])]
 ]
 for(const points of lines)streets.push({points,p:route(points),half,k})
}
const nearStreet=(x,z,pad=0)=>streets.some(({p,half})=>inStroke(p,2*(half+pad),x,z))
const sideStreets=makeSideStreets(streets),locals=sideStreets.paths
const {shift,unit}=streetPlan
function offsetLine(points,side){
 return route(points.map((p,i)=>shift(p,unit(points[Math.max(0,i-1)],points[Math.min(i+1,points.length-1)]),0,side)))
}
ctx.lineJoin='round'
for(const {p,half} of streets)line(p,2*half+1.59,'#e1cfaf')
for(const {p,half} of streets)line(p,2*half,'#474849')
for(const {points,half} of streets){
 for(const side of [-1,1]){
  line(offsetLine(points,.068*side),.048,'#edcc79')
  line(offsetLine(points,(half-.18)*side),.065,'#f6efdc')
  for(let d=.99;d<half-.5;d+=.99)line(offsetLine(points,d*side),.064,'#efe6d6',[.83,.86])
 }
 let next=1
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],dir=unit(a,b),length=Math.hypot(a[0]-b[0],a[1]-b[1])
  for(;next<length;next+=4.8)for(const s of [-1,1]){
   const [x,z]=shift(a,dir,next,s*(half+.43))
   if(Math.abs(x)<71&&Math.abs(z+7)<79&&junctionClear(x,z,7)&&!sideStreets.near(x,z,.51))lamp(x,z,1.62)
  }
  next-=length
 }
}
for(const {x,z,arms} of streetPlan.junctions){
 ellipse(x,z,4.4,4.4,'#474849')
 for(const {dx,dz,half,stop} of arms){
  ctx.save();ctx.translate(x,z);ctx.rotate(Math.atan2(dz,dx))
  rect(-3,0,5.91,2*half,'#474849')
  for(let k=-half+.35;k<half-.24;k+=.35)rect(-stop+.92,k,1.02,.19,'#e7e2d7')
  rect(-stop,half/2,.145,half-.24,'#fffbed')
  ctx.restore()
 }
}
for(const [x,z] of streetPlan.portals){
 box(x,1.05,z,.5,2.1,5.3,0x504d44)
 box(x,2.15,z,.95,.23,5.48,ivory)
 for(const s of [-1,1]){
  box(x,1,z+2.47*s,.92,2,.32,ivory)
  box(x,1.9,z+1.23*s,.97,.08,2.15,gold,1)
 }
}
const lake=curve(geography.water.map(site),true)
const edge=pathOf(lake)
const walks=[]
function walk(list,width=1.12){
 const chain=curve(list.map(site)),p=pathOf(chain)
 walks.push([p,width,chain])
}
const bridgeRoute=curve([[116,441],[133,443],[146,444],[180,448],[190,452],[203,455],[220,458],[241,465],[253,471],[271,476]].map(site))
const bridgeWay=pathOf(bridgeRoute)
function archHeight(u){
 const x=bridgeRoute.getPointAt(u).x
 let rise=0
 for(const endpoints of geography.bridges){
  const [a,b]=endpoints.map(p=>site(p)[0])
  rise+=.56*Math.max(0,1-((2*x-a-b)/(Math.abs(a-b)+1.17))**2)
 }
 return .36*Math.min(1,12*u,12*(1-u))+rise
}
const mainPaths=geography.paths
// The beach loop, eastern promenade, northern gardens and southern wetland.
walk(mainPaths[0].slice(0,36))
walk(mainPaths[1])
walk(mainPaths[2].slice(21).reverse())
walk(mainPaths[3].slice(8).reverse())
walk(mainPaths[4])
for(const pts of mainPaths.slice(5))walk(pts,.79)
walk([[-94,10],[-78,39],[-69,110],[-55,195],[-72,280]],1.55)
walk([[-71,56],[-36,120],[7,177],[53,203],[77,272],[74,361]])
walk([[-86,366],[-72,352],[-48,333],[-26,325]])
walk([[-60,529],[-45,530],[-33,541]],1.68)
walk([[72,360],[50,388],[28,414],[19,448]])
walk([[426,585],[391,575],[342,569]])
walk([[370,734],[326,697],[301,645]],.95)
// Join all walks before adding their edging so a side path never paints its
// borders across a through path.
for(const [extra,color] of [[.29,'#667137'],[.13,'#fff1cf'],[0,'#ceb38a']]){
 for(const [p,w] of walks)line(p,w+extra,color)
}
paint(beach,'#fae8bd');line(beach,.28,'#f4dfaf')
line(edge,1.21,'#b6986e');line(edge,.87,'#decaa3');line(edge,.31,'#816849')
paint(edge,'#126964')
const shape=new T.Shape(lake.getPoints(620).map(p=>v2(p.x,-p.z)))
const water=new T.Mesh(new T.ShapeGeometry(shape).rotateX(-PI/2).translate(0,.072,0),waterMat)
scene.add(water)
const islands=geography.isles.map(polygon)
const onIsland=(x,z)=>islands.some(p=>inPath(p,x,z))
const isOpenWater=(x,z)=>inPath(edge,x,z)&&!onIsland(x,z)
const bank=lake.getSpacedPoints(660)
const conference=polygon(geography.conference)
const shoreVisitors=[]
for(let i=0;i<660;i++){
 const p=bank[i],a=bank[i+1].clone().sub(p).normalize()
 const sign=inPath(edge,p.x+a.z*.23,p.z-a.x*.23)?-1:1
 const x=p.x+sign*a.z*.75,z=p.z-sign*a.x*.75
 if(inPath(edge,x,z)||inStroke(bridgeWay,2.5,x,z)||nearStreet(x,z,.65)||inPath(beach,x,z))continue
 if(i%10===0)lamp(x,z,.86)
 if(i%19===0){
  if(!inStroke(edge,.83,x,z)&&!inPath(conference,x,z)){
   const yaw=Math.atan2(-a.z,a.x)
   box(x,.17,z,.95,.085,.22,0x966738,0,yaw)
   box(x+sign*.104*a.z,.28,z-sign*.104*a.x,.93,.17,.04,0xb67d43,0,yaw)
   for(const side of [-.36,.36])box(x+side*a.x,.082,z+side*a.z,.079,.16,.22,0x57452d,0,yaw)
  }
 }
}
for(let i=0;i<28;i++){
 const u=.012+i*.0348,p=walks[0][2].getPointAt(u),a=walks[0][2].getTangentAt(u)
 shoreVisitors.push({x:p.x-.46*a.z,z:p.z+.46*a.x,yaw:Math.atan2(-a.x,-a.z),
  coat:choose([ivory,0xbf582b,0xfae0be,0x567178,0x7a4031])})
}
// Shallow banks and lamplight share one texture, including the western inlets.
const depthLayer=document.createElement('canvas')
depthLayer.width=768;depthLayer.height=1152
const bed=depthLayer.getContext('2d')
bed.scale(16,16);bed.translate(24,0)
bed.fillStyle='#000';bed.fillRect(-24,0,48,72)
bed.lineJoin='round'
const banks=new Path2D(edge)
for(const island of islands)banks.addPath(island)
for(let k=36;k>0;k--){
 bed.lineWidth=.21*k;bed.strokeStyle='rgb('+Math.round(255*(1-k/37)**2)+',0,0)';bed.stroke(banks)
}
bed.globalCompositeOperation='lighter'
for(const [x,z,h] of lampSites){
 if(h>1)continue
 let g=bed.createRadialGradient(x,z,0,x,z,2.7)
 g.addColorStop(0,'#00ff00');g.addColorStop(1,'#000')
 bed.fillStyle=g;bed.fillRect(x-3,z-3,6,6)
}
waterMat.uniforms.bed.value=new T.CanvasTexture(depthLayer)
// The same fluted profile is instanced for each tier of a conifer.
const fir=new T.ConeGeometry(1,1,14,2)
const tips=fir.attributes.position
for(let i=0;i<tips.count;i++){
 const x=tips.getX(i),z=tips.getZ(i),y=tips.getY(i)
 const t=Math.cos(7*Math.atan2(x,z)),r=.94+.095*t
 tips.setXYZ(i,x*r,y+.075*t*(.5-y),z*r)
}
fir.computeVertexNormals()
const orchard=[]
function tree(x,z,s,y=0){
 const palette=[0x526322,0x91a338,0x758227,0x315329,0x41672f,0x636f23,0x235441,0x364821,0xb2a337]
 const c=choose(palette),a0=rng()*TAU,kind=a0/TAU
 // Sampling stays independent of the species so the street layout is stable.
 const pine=kind<.21,tall=kind>.83,russet=kind>.748&&!tall
 // A tree keeps its identity through the year, including all side branches.
 const tone=(Math.sin(x*27.23+z*7.41+s)*473.11%1+1)%1
 const park=inPath(parkBoundary,x,z)
 const cherry=!pine&&!tall&&(park?kind<.54||russet:kind<.31)
 const bare=!pine&&(tall?tone<.56:tone<.25)
 const traits=[pine?4:tall?3:cherry?1:2,tone,+bare,0]
 if(!pine)orchard.push({x,y,z,s,tone,bare,tall,cherry,park})
 const bark=0x60422b
 if(!y)shade(x+.07*s,z-.045*s,1.21*s,.92*s,.69)
 draw(pole,x,.63*s+y,z,.062*s,1.26*s,.062*s,bark)
 let foliage=pine?(kind<.095?0x244c3a:0x3e602e):russet?(kind>.79?0xc67d28:0xa2471e):c
 if(pine){
  for(let k=0;k<4;k++){
   let radius=(.836-k*.147)*s
   draw(fir,x,y+(1.14+k*.51)*s,z,radius,(1.56-k*.12)*s,radius,foliage,3,a0+k*1.4,traits)
  }
 }else{
  draw(leaf,x,(tall?1.98:1.53)*s+y,z,(tall?.51:.69)*s,(tall?1.39:.77)*s,.62*s,foliage,3,a0,traits)
 }
 for(let j=0;j<4;j++){
  let a=j*1.57+rng()*.75,r=(.37+rng()*.285)*s,lift=rng(),accent=j===0?choose(palette):c
  if(pine)continue
  const spread=(tall?.28:.55)*s,px=x+Math.cos(a)*spread,pz=z+Math.sin(a)*spread
  const py=(tall?1.38+.81*lift:1.04+.61*lift)*s+y
  if(j%2===0&&s>.65)rod(V(x,y+.62*s,z),V(px,py,pz),.034*s,bark)
  if(tall)r*=.72
  draw(leaf,px,py,pz,r,r*(tall?2.11:.94),r,russet?foliage:accent,3,a,traits)
 }
}
// The six connected and detached landforms come from the inner water rings.
for(const [i,outline] of geography.isles.entries()){
 const points=outline.map(site)
 const top=new T.Shape(points.map(([x,z])=>v2(x,-z)))
 const g=new T.ExtrudeGeometry(top,{depth:.39,bevelEnabled:false}).rotateX(-PI/2)
 draw(g,0,0,0,1,1,1,0x718740)
 const shore=curve(points,true)
 for(const {x,z} of shore.getSpacedPoints(Math.round(shore.getLength()/.26))){
  if(inStroke(bridgeWay,1.62,x,z))continue
  const s=.16+rng()*.29
  draw(shrub,x,.2,z,s,s*.72,s,0x897c66)
  draw(leaf,x,.4,z,s,s,s,0x769239,3,0,[2,rng(),0,0])
 }
 for(let j=0;j<(i===5?140:66);j++){
  const [x,z]=points[Math.floor(rng()*points.length)]
  const u=x+2.7*rng()-1.35,v=z+2.7*rng()-1.35
  if(inPath(islands[i],u,v)&&!inStroke(bridgeWay,2,u,v)&&!walks.some(([p,w])=>inStroke(p,w+.6,u,v)))tree(u,v,.39+rng()*.51,.4)
 }
}
const roosts=[
 [4.12,2.48,21.06],[5.07,2.97,19.18],[5.95,2.43,21.81],[6.97,3.05,19.87],[7.85,2.35,21.17],
 [3.79,2.32,15.37],[4.52,2.92,14.67],[5.25,2.32,16.21],[5.93,2.68,15.32]
].map(p=>V(...p))
const islandTrees=orchard.filter(t=>t.y===.4)
const twigRng=randomStream(401),straw=[0xc19768,0xb1936a,0x805a39,0xdfbc85,0x825c37]
for(const [i,home] of roosts.entries()){
 const {x,y,z}=home
 const distance=t=>(x-t.x)**2+(z-t.z)**2+.4*(y-t.y-2*t.s)**2
 const tree=islandTrees.reduce((a,b)=>distance(a)<distance(b)?a:b)
 const fork=V((x+tree.x)*.5,y-.58,(z+tree.z)*.5)
 rod(V(tree.x,.4+tree.s,tree.z),fork,.045,0x614228)
 for(const side of [-1,1])rod(fork,V(x+.19*side,y-.14,z),.03,0x805335)
 draw(ball,x,y-.111,z,.33,.132,.29,0x815837)
 // Short overlapping twigs flare outwards at the lip of the nest.
 for(let layer=0;layer<4;layer++)for(let j=0;j<14;j++){
  const a=(j+.38*layer)*TAU/14+i,r=.302+.028*layer+.025*twigRng()
  const h=y-.177+.055*layer+.034*twigRng(),tilt=.22*twigRng()-.11
  const tip=k=>V(x+r*Math.cos(a+k),h+k*tilt,z+.91*r*Math.sin(a+k))
  rod(tip(-.44),tip(.4+.12*twigRng()),.021+.014*twigRng(),straw[(j+layer)%5],0,[5,0,0,0])
 }
}
// Build clearings around the entrances, hotel, sand, causeway and promenades.
const onWalk=(x,z,pad=.6)=>walks.some(([p,w])=>inStroke(p,w+pad,x,z))
function groveSite(x,z){
 return inPath(parkBoundary,x,z)&&!inPath(edge,x,z)&&!inStroke(edge,1.7,x,z)&&
  !nearStreet(x,z,1.13)&&!sideStreets.near(x,z,.66)&&!inPath(beach,x,z)&&!inPath(conference,x,z)&&!inStroke(conference,1.4,x,z)&&
  !inStroke(bridgeWay,2,x,z)&&!onWalk(x,z,1.24)&&Math.hypot(x-circusAt[0],z-circusAt[1])>10
}
for(let i=0;i<3660;i++){
 const x=rng()*93-36,z=rng()*117-45
 if(!groveSite(x,z))continue
 if((x+22)**2/82+(z+12)**2/134<1||(x+26)**2/34+(z-18)**2/115<1)continue
 const s=.49+rng()*(z>35||x< -25?1.06:.78)
 tree(x,z,s)
}
for(const [,width,chain] of walks.slice(0,5)){
 const n=Math.ceil(chain.getLength()/4.2)
 for(let i=0;i<n;i++){
  const p=chain.getPointAt(i/n),d=chain.getTangentAt(i/n)
  const x=p.x+.68*d.z,z=p.z-.68*d.x
  if(!inPath(edge,x,z)&&!nearStreet(x,z,.5))lamp(x,z,.72)
 }
}
for(let i=0;i<7;i++){
 const [x,z]=site([[29,527],[35,516],[26,543],[23,558],[26,571],[34,583],[41,594]][i])
 draw(pole,x,.42,z,.035,.85,.035,brown)
 draw(newCone(),x,.93,z,.52,.28,.52,choose([ivory,0xe8a75a]))
}
function newCone(){return newCone.geom??=new T.ConeGeometry(1,1,10)}
// Blossom ribbons follow the open meadow between the gates.
for(let j=0;j<4;j++){
 const color=[0xd95832,0xffcb62,0xf3c4ac,0xbc424f][j]
 for(let i=0;i<183;i++){
  const z=-22+18*i/183,x=-20+.61*j-.049*(z+12)**2
  if(!groveSite(x,z))continue
  for(let k=0;k<3;k++)draw(shrub,x+k*.146,.21+rng()*.1,z+rng()*.2,.11,.164,.11,color,0,rng(),[j,0,0,-2])
 }
}
// Encoded once on demand. Red is snow coverage, green is lamp falloff,
// blue is contact shade. Coordinates match the diffuse ground map.
function winterMap(){
 const layer=document.createElement('canvas')
 layer.width=layer.height=1024
 const a=layer.getContext('2d')
 a.scale(1024/144,1024/160);a.translate(72,87)
 a.fillStyle='#ff0000';a.fillRect(-72,-87,144,160)
 a.lineCap='round';a.lineJoin='round'
 for(let [p,width] of [...walks,[edge,1.8]]){
  a.strokeStyle='#aa0000';a.lineWidth=width;a.stroke(p)
  a.strokeStyle='#600000';a.lineWidth=width*.69;a.stroke(p)
 }
 for(const {p,half} of streets){
  a.lineWidth=2*half;a.strokeStyle='#2c0000';a.stroke(p)
  a.lineWidth=2*half-.63;a.strokeStyle='#160000';a.stroke(p)
 }
 for(const p of locals){
  a.lineWidth=2.12;a.strokeStyle='#330000';a.stroke(p)
  a.lineWidth=1.71;a.strokeStyle='#180000';a.stroke(p)
 }
 a.globalCompositeOperation='lighter'
 function patch(x,z,r,c){
  const g=a.createRadialGradient(x,z,0,x,z,r)
  g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)')
  a.fillStyle=g;a.fillRect(x-r,z-r,r*2,r*2)
 }
 for(let [x,z,h] of lampSites)patch(x,z,Math.max(1.75,h*1.67),'#00ff00')
 for(let i=0;i<24;i++){
  const a=i*TAU/24
  patch(circusAt[0]+4.43*Math.sin(a),circusAt[1]+4.43*Math.cos(a),2.82,'#008100')
  patch(mallAt[0]+13*Math.sin(a),mallAt[1]+12*Math.cos(a),3.51,'#008b00')
 }
 for(let [x,z,s] of [[-25,-11,1.09],[-23.63,-10.97,.73]]){
  patch(x+.18,z-.05,s,'#0000ff')
 }
 for(let i=0;i<14;i++){
  const x=-23.18+i*.33,z=-11.14+Math.sin(i*.44)*.32+.085*i+.093*(i%2)
  a.fillStyle='#000086'
  a.beginPath();a.ellipse(x,z,.156,.086,.08+.24*Math.cos(i*.44),0,TAU);a.fill()
 }
 return new T.CanvasTexture(layer)
}
function board(){
 const map=new T.CanvasTexture(tex);map.anisotropy=4
 const mat=glsl(basicVert,`varying vec2 v;uniform sampler2D map,blanket,litter;uniform float night;
 ${code}
 void main(){
 vec3 c=texture2D(map,v).rgb;
 c+=.034*(hash(floor(v*vec2(1680.,980.)))-.5);
 vec3 mask=texture2D(blanket,v).rgb;
 float shadow=shadeAt(vec3(v.x*144.-72.,0.,73.-v.y*160.),vec3(0.,1.,0.));
 if(snow>.5){
  vec2 p=v*vec2(144.,160.);
  float rough=noise(p*1.6)*.64+.36*noise(p*7.);
  float shade=smoothstep(.18,.55,c.g);
  vec3 fresh=powder(.47+.22*rough+.12*noise(p*.43),rough);
  fresh*=(.6+.4*shade)*(1.-mask.b*.54);
  vec3 wet=vec3(.68,.78,.92)*c.g*mix(1.,.48,night);
  c=mix(wet,fresh,clamp(mask.r+.13*(rough-.5),0.,1.));
 }else{
  float lawn=smoothstep(.005,.045,c.g-c.r)*smoothstep(.055,.18,c.g-c.b);
  vec3 grass=season==0.?vec3(1.025,1.16,1.05):(season==1.?vec3(.624,.97,.92):vec3(1.34,.86,.68));
  c*=mix(vec3(1.),grass,lawn);
  if(season!=1.){
   vec2 scatter=texture2D(litter,v).rg;
   float seed=hash(floor(v*vec2(1728.,1920.)));
   if(season==0.)c=mix(c,vec3(1.,.66+.27*seed,.79+.15*seed),scatter.r*.87);
   else c=mix(c,vec3(.88,.24+.45*seed,.047),scatter.g*.82);
  }
  c*=mix(sunTint*vec3(1.,.97,.935),vec3(.245,.307,.43),night);
 }
 c*=1.-shadow*vec3(.45,.37,.242);
 c+=vec3(.49,.285,.082)*mask.g*(.24+.69*night);
 gl_FragColor=vec4(c,1.);
 }`,{map:{value:map},blanket:{value:winterMap()},litter:{value:null}})
 let m=new T.Mesh(new T.PlaneGeometry(144,160).rotateX(-PI/2),mat);m.position.z=-7;scene.add(m)
 box(0,-2.55,-7,144,4.94,160,0x433835)
 box(0,-.13,-7,144.08,.23,160.08,0xbb9358,2)
 box(0,-.3,-7,144.1,.055,160.1,0xffde93,1)
 box(0,-4.95,-7,143.88,.15,159.9,0xffbe60,1)
 box(0,-5.3,-7,142,.57,158,0x2c2721)
 return m
}
