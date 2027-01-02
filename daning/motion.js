// Only the moving miniatures are drawn again between changes of viewpoint or light.
// The depth of the cached city keeps them behind buildings, railings and trees.
const cityMotion=(()=>{
 const world=new T.Scene(),depth={value:null},overlay={value:0},viewport={value:v2(1,1)}
 const vertex=`
 attribute vec4 pigment;
 varying vec4 ink;
 varying vec3 n,w;
 varying vec2 local;
 void main(){
  vec4 p=instanceMatrix*vec4(position,1.);
  w=p.xyz;
  n=normalize(mat3(instanceMatrix)*normal);
  ink=pigment;
  local=uv*2.-1.;
  gl_Position=projectionMatrix*viewMatrix*p;
 }`
 const fragment=`
 uniform highp sampler2D cityDepth;
 uniform vec2 viewport;
 uniform float overlay,night;
 varying vec4 ink;
 varying vec3 n,w;
 varying vec2 local;
 ${code}
 void main(){
  if(w.y>2.7&&ink.a>=0.&&distance(cameraPosition,w)<5.)discard;
  if(abs(w.x)>71.95||abs(w.z+7.)>79.95||w.y< -1.)discard;
  if(overlay>.5 && gl_FragCoord.z>texture2D(cityDepth,gl_FragCoord.xy/viewport).x+.0000006)discard;
  if(ink.a<0.){
   float alpha=1.-smoothstep(.13,1.,length(local));
   if(ink.a< -2.5)alpha*=.29+.21*night;
   else if(ink.a< -1.5)alpha*=.48*night;
   else alpha*=.58;
   gl_FragColor=vec4(ink.rgb,alpha);
   return;
  }
  vec3 N=normalize(n);
  float sun=max(0.,dot(N,sunDir))*(1.-shadeAt(w,N));
  vec3 fill=mix(vec3(.56,.529,.49),vec3(.30,.34,.42),night);
  vec3 c=ink.rgb*(fill+.19*max(0.,N.y)+sun*sunTint*.55*(1.-night));
  c+=night*vec3(.17,.105,.044)*max(0.,N.y);
  if(ink.a>1.5){
   // Soft reflected light on the folded wings and a cool moonlit edge.
   float rim=pow(1.-clamp(dot(N,normalize(cameraPosition-w)),0.,1.),2.);
   c+=night*ink.rgb*(vec3(.19,.16,.1)+vec3(.3,.4,.47)*rim);
  }else if(ink.a>.5)c=ink.rgb*(.93+.55*night);
  gl_FragColor=vec4(c,1.);
 }`
 const uniforms={cityDepth:depth,overlay,viewport}
 const solid=glsl(vertex,fragment,uniforms,{side:T.DoubleSide})
 const soft=glsl(vertex,fragment,uniforms,{transparent:true,depthWrite:false})
 const batches=[]
 function batch(geometry,capacity,mat=solid,dynamicPaint=false){
  const g=geometry.clone()
  const mesh=new T.InstancedMesh(g,mat,capacity)
  const colors=new T.InstancedBufferAttribute(new Float32Array(4*capacity),4)
  g.setAttribute('pigment',colors)
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.frustumCulled=false
  world.add(mesh)
  const b={mesh,colors,index:0,dynamicPaint}
  batches.push(b)
  return b
 }
 const blocks=batch(new T.BoxGeometry(),3300),round=batch(new T.SphereGeometry(1,8,5),450)
 const spots=batch(new T.PlaneGeometry().rotateX(-PI/2),540,soft,true)
 const wheels=batch(new T.CylinderGeometry(1,1,1,10).rotateX(PI/2),400)
 const windshield=new T.BoxGeometry()
 const verts=windshield.attributes.position
 for(let i=0;i<verts.count;i++)if(verts.getY(i)>0){
  verts.setX(i,.67*verts.getX(i)-.02)
  verts.setZ(i,.86*verts.getZ(i))
 }
 windshield.computeVertexNormals()
 const glass=batch(windshield,200)
 // The second wing is rolled through 180° about its forward axis, preserving
 // the sweep of the leading edge on both sides of the body.
 function wing(points){
  const profile=new T.Shape(points.map(([x,z])=>v2(x,-z)))
  const shape=new T.ExtrudeGeometry(profile,{depth:.027,bevelSegments:1,bevelSize:.01,bevelThickness:.008})
  return batch(shape.translate(0,0,-.0135).rotateX(-PI/2),24)
 }
 const arms=wing([[-.19,0],[.11,0],[.184,.32],[.175,.58],[-.093,.58],[-.176,.28]])
 const tips=wing([[-.093,0],[.175,0],[.141,.186],[.032,.371],[-.15,.54],[-.255,.59],[-.162,.306]])
 const primaries=wing([[-.116,.5],[-.235,.624],[-.34,.66],[-.298,.603],[-.353,.614],[-.218,.474]])
 const base=new T.Object3D(),part=new T.Object3D(),matrix=new T.Matrix4()
 let painted=false,paintedSeason=-1
 // Local +X is forward, +Z is the right hand side of a vehicle or animal.
 function pose(x,y,z,yaw,size=1,bank=0,pitch=0){
  base.position.set(x,y,z)
  base.rotation.set(bank,yaw,pitch,'YXZ')
  base.scale.setScalar(size)
  base.updateMatrix()
 }
 function put(group,color,x,y,z,sx,sy,sz,roll=0,tilt=0,kind=0){
  const i=group.index++
  if(!painted||group.dynamicPaint)group.colors.setXYZW(i,(color>>16)/255,((color>>8)&255)/255,(color&255)/255,kind)
  part.position.set(x,y,z)
  part.rotation.set(roll,0,tilt,'XYZ')
  part.scale.set(sx,sy,sz)
  part.updateMatrix()
  group.mesh.setMatrixAt(i,matrix.multiplyMatrices(base.matrix,part.matrix))
 }
 function contact(x,y,w,d,light=false){
  put(spots,light?0xffdc90:0x201917,x,y,0,w,.01,d,0,0,light?-2:-1)
 }
 const rand=randomStream(1888182043)
 const vehicles=createTraffic()
 // Keep other actors independent of fleet size.
 for(const [i,car] of vehicles.cars.entries()){
  car.color=car.bus?0x43928f:car.taxi?0xffb933:trafficColors[i%trafficColors.length]
 }
 const lamps=batch(new T.SphereGeometry(1,12,8),48,solid,true)
 const auras=batch(new T.PlaneGeometry().rotateY(-PI/2),16,soft,true)
 const signalColors=[0xff3025,0xffb517,0x1dff87]
 function signals(t){
  for(const arm of streetPlan.approaches){
   const {x,z,dx,dz,half,across}=arm
   const lit=streetPlan.light(arm,t)
   const mast=half+.35,head=half*.47
   pose(x+dx*(across+.39),0,z+dz*(across+.39),-Math.atan2(dz,dx))
   put(blocks,0x494849,0,1.32,mast,.095,2.64,.095)
   put(blocks,0x777369,0,.27,mast,.18,.54,.18)
   put(blocks,brass,0,.56,mast,.155,.058,.155)
   put(blocks,0x67645f,0,2.51,(mast+head)/2,.105,.104,mast-head+.24)
   put(blocks,0x191d21,0,2.18,head,.263,1.19,.515)
   put(blocks,0x595c56,.14,2.18,head,.046,1.115,.444)
   for(let i=0;i<3;i++){
    const y=2.54-i*.36
    put(blocks,0x2a2a27,-.157,y+.163,head,.12,.028,.35)
    put(lamps,lit===i?signalColors[i]:0x393839,-.153,y,head,.083,.147,.147,0,0,lit===i?1:0)
   }
   put(auras,signalColors[lit],-.217,2.54-lit*.36,head,.01,.88,.88,0,0,-3)
  }
 }
 function traffic(t){
  signals(vehicles.advance(t))
  for(const {path,s,bus,taxi,color,v} of vehicles.cars){
   path.place(s,pose)
   const L=bus?2.16:1.21,d=bus?.62:.55
   contact(0,.023,L+.72,d+.53)
   contact(L*.5+.62,.022,2.03,1.03,true)
   put(blocks,color,0,.202,0,L,.245,d)
   put(bus?blocks:glass,0x284054,-.035,bus?.49:.398,0,bus?2.02:.842,bus?.35:.189,d-.026)
   put(blocks,bus?ivory:color,-.05,bus?.677:.5,0,bus?2.1:.575,.048,d-(bus?.045:.093))
   put(blocks,color,-.09,bus?.48:.4,0,.048,bus?.36:.19,d-.034)
   put(blocks,0x33363d,L/2,.185,0,.031,.068,.163)
   put(blocks,0xafd5e2,-L/2,.168,0,.033,.066,.15)
   if(taxi)put(blocks,ivory,-.03,.56,0,.146,.083,.235,0,0,1)
   if(bus)for(const dx of [-.59,.46,.78])put(blocks,color,dx,.48,0,.058,.36,d-.03)
   for(let side of [-1,1]){
    put(wheels,0x1e222a,L*.318*side,.103,0,.102,.102,d+.024)
    put(blocks,0xfff5c9,L/2,.216,side*.176,.035,.091,.144,0,0,1)
    put(blocks,0xff4024,-L/2,.225,side*.179,.032,v<1.2?.133:.079,.123,0,0,1)
   }
  }
 }

 // Connect the outbound and inbound sides of a footpath with two half circles.
 const walkers=[]
 function outAndBack(chain,r,from,to,bridge=false){
  const length=chain.getLength()*(to-from),lap=2*(length+PI*r)
  function locate(distance,size,place=pose){
   const half=distance%lap>=lap/2
   const pos=distance%(lap/2),turn=Math.max(0,(pos-length)/r)
   const u=Math.min(1,pos/length)
   const fraction=from+(to-from)*(half?1-u:u)
   const p=chain.getPointAt(fraction),dir=chain.getTangentAt(fraction)
   const yaw=-Math.atan2(dir.z,dir.x)+(half?PI:0)
   const x=p.x+r*Math.sin(yaw+turn),z=p.z+r*Math.cos(yaw+turn)
   let y=.016
   if(bridge)y+=archHeight(fraction)
   place(x,y,z,yaw+turn,size)
  }
  return {locate,lap}
 }
 function footpath(chain,count,speed,bridge=false,from=0,to=1){
  // On shared paths pedestrians keep to the edges, leaving the middle free.
  const r=(bridge||chain===walks[0][2]) ? .203 : .44
  const {locate,lap}=outAndBack(chain,r,from,to,bridge)
  for(let i=0;i<count;i++){
   const coat=[0xcf4c28,0x266670,ivory,0x364966,0xf4b740,0xa34657,0x82acaf][Math.floor(rand()*7)]
   walkers.push({locate,coat,size:.88+rand()*.24,speed,start:lap*(i+.74*rand())/count,step:rand()*TAU})
  }
 }
 footpath(walks[1][2],24,.57,false,.03,.96)
 footpath(walks[2][2],14,.52)
 footpath(walks[3][2],14,.61)
 footpath(bridgeRoute,12,.48,true)
 footpath(walks[0][2],28,.6)
 // Two narrow running lines inside the pedestrian lanes. Turn back before
 // the ends of the three park paths, away from the causeway and stairs.
 const tracks=[2,1,3].map(i=>outAndBack(walks[i][2],.15,.063,.937))
 const runners=[
  [0,.172,1.47,1.04,0xe9572e,0xfbf4e9],
  [1,.286,1.29,.96,0x088689,0xffca43],
  [2,.622,1.51,1.02,0x464f9a,0xffede3],
  [0,.151,1.42,.97,0x1f689c,0xfada59],
  [1,.735,1.58,1.05,0xf3c337,0x234c52],
  [2,.304,1.34,.95,0xbe3654,0xffeccc]
 ].map(([id,at,speed,size,shirt,accent],i)=>{
  const {locate,lap}=tracks[id]
  return {locate,start:at*lap,speed,size,shirt,accent,phase:i*.29}
 })
 function runnerView(){
  const {locate,start,speed,size}=runners[0]
  let result
  locate(start+clocks.runners*speed,size,(x,y,z,a)=>{
   const u=x+.68*Math.cos(a),v=z-.68*Math.sin(a)
   // Choose a clear side of the path just once when the close-up is requested.
   // Keeping the camera still lets the normal cached background stay in use.
   const nearby=orchard.filter(t=>Math.hypot(t.x-u,t.z-v)<6)
   for(const [angle,pitch] of [[a+.32,.56],[a+PI-.32,.6],[a+.55,.96],[a-.55,1.22]]){
    result=[u,y+.39,v,angle,pitch,10.3]
    const sn=Math.sin(angle),cs=Math.cos(angle)
    const occluded=nearby.some(t=>{
     const dx=t.x-u,dz=t.z-v,along=dx*sn+dz*cs
     return along>0&&Math.abs(dx*cs-dz*sn)<.95*t.s+.55&&along*Math.tan(pitch)<2.78*t.s
    })
    if(!occluded)break
   }
  })
  return result
 }
 function limb(c,x,y,u,v,z,w){
  const dx=u-x,dy=v-y
  put(blocks,c,(x+u)*.5,(y+v)*.5,z,w,Math.hypot(dx,dy)+.016,w,0,Math.atan2(-dx,dy))
 }
 function jog(t){
  for(let i=0;i<population.running;i++){
   const {locate,start,speed,size,shirt,accent,phase}=runners[i]
   locate(start+speed*t,size)
   const cycle=(phase+t*speed/(size*1.06))%1
   const hip=.293-.033*Math.cos(2*TAU*(cycle-.16))
   const skin=0xe8ac7e,pants=0x243245
   contact(0,.006,.52,.3)
   put(blocks,pants,0,hip,0,.133,.081,.158)
   put(blocks,shirt,.03,hip+.137,0,.146,.223,.179,0,-.22)
   put(blocks,accent,.026,hip+.098,0,.153,.022,.183,0,-.22)
   put(round,skin,.09,hip+.315,0,.078,.093,.076)
   put(round,accent,.083,hip+.371,0,.088,.056,.082)
   put(blocks,accent,.159,hip+.367,0,.106,.018,.121,0,-.1)
   for(const side of [-1,1]){
    const f=(cycle+(side<0 ? .5 : 0))%1,q=Math.max(0,(f-.32)/.68)
    // The shoe stays planted for the stance phase, then lifts behind the hip.
    const fx=f<.32?(.16-f)*1.06:.17*(2*smooth(.1,.9,q)-1)-.081*Math.sin(TAU*q)
    const fy=.034+.162*Math.sin(PI*q)*(1+.45*Math.cos(PI*q))
    const dz=.047*side,dy=fy-hip
    // Bend the knee forward while keeping thigh and shin lengths equal.
    const bend=Math.sqrt(Math.max(0,.175**2/(fx*fx+dy*dy)-.25))
    const kx=fx*.5-dy*bend,ky=hip+dy*.5+fx*bend
    limb(pants,0,hip,kx,ky,dz,.073)
    limb(skin,kx,ky,fx,fy,dz,.055)
    put(blocks,accent,fx+.019,fy,dz,.135,.053,.071,0,-.36*Math.sin(PI*q))
    put(blocks,white,fx+.023,fy-.02,dz,.133,.018,.074)
    const swing=Math.cos(TAU*(f+.09))
    const ex=.035-.103*swing,ey=hip+.112+.018*swing*swing
    limb(shirt,.057,hip+.22,ex,ey,.11*side,.058)
    limb(skin,ex,ey,ex+.111,ey+.038-.077*swing,.11*side,.048)
   }
  }
 }
 // Stagger arrival and departure across all paths, without changing identities
 // when the clock is scrubbed backwards or the animation layer is paused.
 const visitors=[...walkers,...shoreVisitors]
 for(const [i,v] of visitors.entries())v.threshold=(.28+i*.61803398875)%1
 const meadow=createMeadow({batch,put,pose,contact})
 const population={walking:0,shore:0,airborne:0,running:0,children:0}
 let density=1,dayMargin=720,returning=false
 function setTime(m,{rise,set,noon}){
  const morning=smooth(rise-40,rise+130,m)
  const evening=smooth(set-60,set+110,m)
  const late=smooth(1260,1410,m)
  const fraction=.04+.96*morning*(1-.79*evening)*(1-late)
  const margin=clamp(Math.min(m-rise,set-m),0,60)
  const active=smooth(rise-16,rise+64,m)*(1-.82*smooth(set-30,set+88,m))*(1-smooth(1260,1365,m))
  const count=Math.round(active*runners.length)
  if(count!==population.running)painted=false
  population.running=count
  const children=m>=Math.max(480,rise+45)&&m<set ? 4 : 0
  if(children!==population.children)painted=false
  population.children=children
  // Changing the visible set also changes instance indices and their colours.
  if(fraction!==density||margin!==dayMargin||returning!==(m>noon))painted=false
  density=fraction
  dayMargin=margin
  returning=m>noon
 }
 function stroll(t){
  population.walking=population.shore=0
  for(const {locate,coat,size,speed,start,step,threshold} of walkers){
   if(threshold>=density)continue
   population.walking++
   const stride=Math.sin(step+t*speed*10.7/size)
   locate(start+speed*t,size)
   const h=.256+.024*(1-stride*stride)
   contact(0,.007,.53,.32)
   put(blocks,coat,0,h+.115,0,.146,.245,.184,0,-.08)
   put(round,0xf2bc8e,.018,h+.314,0,.084,.099,.08)
   put(round,0x42312d,0,h+.355,0,.092,.076,.09)
   for(const side of [-1,1]){
    const swing=stride*side
    put(blocks,0x303843,.053*swing,h-.126,.046*side,.068,.269,.068,0,.43*swing)
    put(blocks,0x382c2a,.109*swing+.026,h-.25+.019*swing*swing,.046*side,.113,.05,.072)
    put(blocks,coat,-.045*swing,h+.11,.112*side,.056,.231,.057,0,-.43*swing)
   }
  }
  for(const {x,z,yaw,coat,threshold} of shoreVisitors){
   if(threshold>=density)continue
   population.shore++
   pose(x,.012,z,yaw)
   contact(0,.007,.41,.31)
   for(const s of [-1,1])put(blocks,0x453938,0,.14,.043*s,.067,.27,.063)
   put(blocks,coat,0,.33,0,.14,.204,.166)
   put(round,0xe7b485,0,.477,0,.07,.081,.071)
   put(round,0x4c3929,-.01,.512,0,.076,.055,.074)
  }
 }
 function swim(t){
  for(let i=0;i<4;i++){
   const second=i>1,sign=second?-1:1,small=i%2===1
   const a=(second?1.15:2.51)+sign*(t*(second?.136:.121)-(small?.376:0))
   const rx=second?2.02:2.85,rz=second?1.42:2.52
   const x=(second?-.4:-9.02)+rx*Math.cos(a),z=(second?14.38:19.87)+rz*Math.sin(a)
   const heading=headings.value[i].set(-sign*rx*Math.sin(a),sign*rz*Math.cos(a)).normalize()
   ripples.value[i].set(x,z)
   pose(x,.079,z,-Math.atan2(heading.y,heading.x),small?.87:1.16)
   contact(0,.005,.95,.55)
   const bob=.015*Math.sin(3*t+i)
   put(round,white,0,.09+bob,0,.36,.156,.19)
   put(round,0xe4d3b3,-.089,.148+bob,0,.25,.12,.18)
   put(round,white,.217,.242+bob,0,.089,.199,.095)
   put(round,white,.263,.393+bob,0,.126,.115,.11)
   put(round,0xf59a2e,.408,.369+bob,0,.098,.046,.068)
   for(const side of [-1,1])put(round,0x201914,.305,.41+bob,.096*side,.022,.022,.022)
  }
 }
 function sleepInNest(home,i){
  const side=i%2?-1:1
  pose(home.x,home.y+.115,home.z,(side<0?3.56:-.28)+.44*Math.sin(i*2),.96)
  put(round,white,0,0,0,.312,.176,.182,0,0,2)
  put(round,white,.149,.137,.028*side,.143,.131,.132,0,0,2)
  put(round,0xe59925,.175,.088,.138*side,.057,.033,.066,0,0,2)
  put(blocks,0xf1eee6,-.304,.054,0,.2,.041,.185,0,-.21,2)
  for(const s of [-1,1]){
   put(round,0xcbd0d0,-.057,.035,.136*s,.237,.105,.067,0,-.16,2)
   put(round,0x54606a,-.245,.06,.126*s,.118,.048,.042,0,-.2,2)
   put(blocks,0x352d27,.189,.163,.028*side+.122*s,.058,.013,.014,0,-.12)
  }
 }
 function flight(t){
  population.airborne=0
  for(const [i,home] of roosts.entries()){
   const delay=2*((i*5)%9)
   const air=smooth(delay,delay+44,dayMargin)
   if(!air){sleepInNest(home,i);continue}
   population.airborne++
   const first=i<5,k=first?i:i-5,side=k%2?1:-1
   const row=Math.ceil(k/2),dir=first?-1:1
   const angle=(first?.86:4.5)+dir*(t*(first?.225:.254)-row*.147-.016*k)
   const rx=(first?8.6:7.4)+side*row*1.14,rz=(first?6.6:7.2)+side*row*.85
   const x=(first?-4:1.3)+rx*Math.cos(angle),z=17.7+rz*Math.sin(angle)
   const y=(first?4.82+1.2*smooth(4,9,-x):9.5)+.69*Math.sin(angle*2+i*.54)+.24*k
   let yaw=-Math.atan2(dir*rz*Math.cos(angle),-dir*rx*Math.sin(angle))
   if(air<1){
    const approach=-Math.atan2(z-home.z,x-home.x)+(returning?PI:0)
    yaw+=Math.atan2(Math.sin(approach-yaw),Math.cos(approach-yaw))*(1-smooth(.45,1,air))
   }
   const beat=t*(10.8+i*.13)+1.63*i
   const active=smooth(.05,.59,Math.sin(t*1.36+i*.85))
   const flap=Math.sin(beat)*active
   // Clear the crowns on approach and level out just above the nest.
   const lift=1.42*Math.sin(PI*air)
   const above=home.y+.115+(y-.073*flap-home.y-.115)*air+lift
   pose(home.x+(x-home.x)*air,above,home.z+(z-home.z)*air,yaw,
    1-.047*k,air*(.23*dir+.11*Math.cos(angle*3)),.068*Math.cos(angle*2)*air)
   put(round,white,0,0,0,.326,.127,.132)
   put(round,white,.251,.06,0,.148,.119,.11)
   put(round,0xe59925,.418,.048,0,.093,.039,.055)
   put(blocks,0xf1eee6,-.34,.027,0,.26,.041,.252,0,-.16)
   // Wrist bends slightly behind the upper wing and straightens on the glide.
   for(const s of [-1,1]){
    put(round,0x201914,.309,.086,.092*s,.022,.022,.022)
    const spread=smooth(0,.12,air)
    const upper=.31+.58*flap*spread,outer=-.18+.63*active*Math.sin(beat-.78)*spread
    const dy=.57*Math.sin(upper),dz=.57*s*Math.cos(upper)
    const flip=s<0?PI:0
    put(arms,white,0,0,0,1,1,spread,flip-upper*s)
    put(tips,0xe3e3df,0,dy*spread,dz*spread,1,1,spread,flip-outer*s)
    put(primaries,0x43505b,0,dy*spread,dz*spread,1,1.12,spread,flip-outer*s)
   }
  }
 }
 const clocks={traffic:0,walkers:0,runners:0,waves:0,birds:0}
 function update(){
  for(const b of batches)b.index=0
  traffic(clocks.traffic)
  stroll(clocks.walkers)
  jog(clocks.runners)
  swim(clocks.waves)
  flight(clocks.birds)
  meadow.update(season.value,clocks.walkers,population.children)
  for(const b of batches){
   if(b.index>b.mesh.instanceMatrix.count)throw Error('Motion batch '+b.mesh.geometry.type+' needs '+b.index+' slots, has '+b.mesh.instanceMatrix.count)
   if(!painted||b.dynamicPaint&&b.index)b.colors.needsUpdate=true
   b.mesh.count=b.index
   b.mesh.instanceMatrix.needsUpdate=true
  }
  painted=true
  paintedSeason=season.value
 }
 function draw(texture){
  if(!painted||paintedSeason!==season.value)update()
  overlay.value=texture?1:0
  depth.value=texture
  renderer.getDrawingBufferSize(viewport.value)
  renderer.autoClear=false
  try{
   if(texture)renderer.clearDepth()
   renderer.render(world,camera)
  }finally{renderer.autoClear=true}
 }
 update()
 return {clocks,update,draw,setTime,population,runnerView,tracks,meadow,get roosting(){return dayMargin===0}}
})()
const drawActors=cityMotion.draw
