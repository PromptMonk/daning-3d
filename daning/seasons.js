// The city and paths stay fixed. Seasonal details are instanced on first use.
const calendar=[
 {id:'spring',effect:'花雨',day:91,date:'4月1日',tint:[1.02,.993,.984],wall:[1.13,1,1.07],
  deep:[.028,.265,.249],edge:[.24,.78,.66],plant:springGarden},
 {id:'summer',effect:'流萤',day:182,date:'7月1日',tint:[.97,1.025,1.06],wall:[.78,1.04,1.2],
  deep:[.007,.185,.246],edge:[.021,.715,.716],plant:lotusPonds},
 {id:'autumn',effect:'落叶',day:305,date:'11月1日',tint:[1.093,.96,.82],wall:[1.28,.99,.81],
  deep:[.032,.17,.177],edge:[.29,.55,.43],plant:reeds},
 {id:'winter',effect:'飘雪',day:15,date:'1月15日',tint:[.959,.986,1.07],wall:[1,1,1],
  deep:[.04,.222,.282],edge:[.43,.701,.728],plant:branches}
]
function setSeason(index){
 const entry=calendar[index]
 season.value=index;snow.value=+(index===3)
 deepWater.value.set(...entry.deep)
 shallows.value.set(...entry.edge);wallTint.value.set(...entry.wall)
 if(!entry.group){
  entry.group=new T.Group()
  entry.plant(randomStream(17832+index))
  flush(entry.group);scene.add(entry.group)
 }
 for(const item of calendar)if(item.group)item.group.visible=item===entry
}
// Red stores fallen cherry petals, green stores dry leaves. The texture includes
// the path edges below the actual corresponding parent trees.
function groundScatter(){
 const random=randomStream(7341)
 const layer=document.createElement('canvas')
 layer.width=1728;layer.height=1920
 const g=layer.getContext('2d')
 g.scale(12,12);g.translate(72,87)
 g.globalCompositeOperation='lighter'
 for(const {x,y,z,s,cherry,park} of orchard){
  if(y>0||!park)continue
  g.fillStyle=cherry?'#dddd00':'#00cc00'
  for(let j=0;j<48;j++){
   const a=random()*TAU,d=(.48+random()*1.61)*s
   g.beginPath();g.ellipse(x+Math.sin(a)*d+.46,z+Math.cos(a)*d,.04+random()*.09,.05,a,0,TAU);g.fill()
  }
 }
 return new T.CanvasTexture(layer)
}
floorMesh.material.uniforms.litter.value=groundScatter()

function springGarden(random){
 // Small clusters breaking up the silhouette of the flowering crowns.
 for(const {x,y,z,s,cherry,park,tone} of orchard){
  if(!cherry||!park)continue
  for(let i=0;i<9;i++){
   const a=i*2.4+tone*6,r=(.42+random()*.51)*s,b=(.115+random()*.145)*s
   draw(shrub,x+Math.cos(a)*r,y+(2.21-r/s*.63+random()*.41)*s,z+Math.sin(a)*r,b,b*.88,b,
    0xffe1ec,3,a,[1,Math.min(1,tone+.14+(i%3)*.08),0,0])
  }
 }
 // Drifts of tulips along both sides of the central parterre.
 for(const [x,z,w,d] of [[-24,-15.3,3.6,1.52],[-26,-8.5,2.73,2.51],[-19.2,-10,2.35,1.3],[-25.48,16.1,3.48,1.55],[-24,21,2.5,1.55]]){
  for(let j=0;j<200;j++){
   const a=j*2.39996,r=Math.sqrt(j/200)
   const X=x+w*Math.cos(a)*r,Z=z+d*Math.sin(a)*r
   if(walks.some(([p,b])=>inStroke(p,b+.13,X,Z)))continue
   const color=[0xfb5a71,0xffba84,0xe9345e,0xf3ce5b,0xffefdf][Math.floor(r*5)]
   draw(shrub,X,.14+random()*.13,Z,.12,.18,.112,color,0,a)
  }
 }
}
function lotusPonds(random){
 // A notched, rippled leaf and a pair of nested rings of cupped petals.
 const pad=new T.CircleGeometry(1,16,.15,TAU-.3).rotateX(-PI/2)
 const p=pad.attributes.position
 for(let i=1;i<p.count;i++)p.setY(i,.096+.057*Math.sin(2.5*i))
 pad.computeVertexNormals()
 const flower=(x,z,s)=>{
  const y=.12+.58*s
  rod(V(x,.055,z),V(x,y,z),.024,0x53732c)
  for(let j=0;j<13;j++){
   const a=j*TAU/7+(j>=7?.46:0),outer=j<7
   const r=(outer?.174:.089)*s
   const rot=new T.Quaternion().setFromEuler(new T.Euler(outer?1.03:.49,a,0,'YXZ'))
   draw(shrub,x+r*Math.sin(a),y+(outer?.06:.134)*s,z+r*Math.cos(a),.113*s,.22*s,.072*s,
    outer?0xff91aa:0xffe7df,0,rot,[5,0,0,0])
  }
  draw(shrub,x,y+.238*s,z,.09*s,.08*s,.09*s,0xffca46,1)
 }
 for(const [x,z,w,d,n] of [[2.18,20.23,1.7,2.6,44],[7.4,24.6,2.4,2.8,38],[-2.7,29,2.3,2.32,33],[-3.81,5.94,3.34,1.6,25],[-10,10.91,2.25,2.1,31],[1.15,36.6,2.31,3.16,33],[-4.3,52.1,3.3,3,42]]){
  for(let i=0;i<n;i++){
   const t=i*2.39996,r=Math.sqrt((i+.2)/n)
   const X=x+Math.sin(t)*w*r+(random()-.5)*.44,Z=z+Math.cos(t)*d*r
   if(!isOpenWater(X,Z)||inStroke(edge,.91,X,Z))continue
   const b=.27+.36*random()
   const color=[0x508934,0x9dbb43,0x216e46,0x488339,0x659337][i%5]
   draw(pad,X,.087+random()*.043,Z,b,b,b*.86,color,0,t)
   if(i%4===0)flower(X+.06,Z,.62+.72*random())
  }
 }
}
function reeds(random){
 for(const [x,z,w,d] of [[3.18,20.45,.64,1.95],[9.5,24.35,.68,1.94],[-3.31,30.87,1.66,1.08],[-11.2,26.76,2.14,.88],[-9.3,10.77,2.16,1]]){
  for(let i=0;i<63;i++){
   const a=i*2.4,r=Math.sqrt(i/63),X=x+w*Math.cos(a)*r,Z=z+d*Math.sin(a)*r
   if(!isOpenWater(X,Z))continue
   const h=(1.46-r*.69)*(.52+random()*.66)
   const base=V(X,.067,Z),tip=V(X+h*.21,h,Z+.12*Math.sin(a))
   rod(base,tip,.017,0xb58042)
   rod(tip,tip.clone().add(V(.21,.24,.043)),.056,i%3?0xffdc8c:0xd9903b)
  }
 }
}
function branches(random){
 const twig=new T.CylinderGeometry(.44,1,1,5,1,true)
 function branch(a,b,w){
  const d=b.clone().sub(a),q=new T.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize())
  draw(twig,...a.clone().lerp(b,.5),w,d.length(),w,0x664532,0,q)
 }
 for(const {x,y,z,s,bare,tall} of orchard){
  if(!bare)continue
  const point=(r,h,a)=>V(x+Math.cos(a)*r*s,y+h*s,z+Math.sin(a)*r*s)
  const height=tall?2.98:2.14
  branch(point(0,1,0),point(.035,height,0),s*.05)
  for(let k=0;k<6;k++){
   const a=k*2.4+random(),w=(tall?.45:.81)*(1.-k*.091),h=.77+k*(height-.94)/6
   const joint=point(.61*w,h+.36,a)
   branch(point(0,h,a),joint,.043*s)
   for(const sign of [-1,1])branch(joint,point(w,h+.58+.37*random(),a+sign*.49),s*.024)
   draw(shrub,...joint,.153*s,.077*s,.134*s,0xecf4ff)
  }
 }
}

// The postprocessed city is cached while the camera rests. Each tick draws
// a screen quad, optional ripples, and one batch of depth-tested particles.
const weatherBase=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
const backdrop=new T.Scene(),weather=new T.Scene()
backdrop.add(new T.Mesh(new T.PlaneGeometry(2,2),glsl(`
 varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,`
 varying vec2 v;uniform sampler2D image;
 void main(){gl_FragColor=texture2D(image,v);}`,{image:{value:weatherBase.texture}})))
const elapsed={value:0},weatherSize={value:v2(1,1)}
const particleMat=glsl(`
 attribute vec2 seed;
 uniform float season,elapsed;
 uniform vec2 viewport;
 varying float spin,opacity,variation;
 void main(){
  float t=elapsed*(.71+.47*seed.y);
  float cycle=fract(seed.x+t*(season==3.?.104:.132));
  vec3 p=position;
  variation=seed.y;
  spin=t*1.91+seed.x*6.28;
  float size=.24+.19*seed.y;
  if(season==1.){
   p.xz+=vec2(sin(spin*.55),cos(t+seed.y*16.))*1.17;
   p.y=.41+1.74*seed.x+.26*sin(spin);
   opacity=.25+.75*pow(.5+.5*cos(t*3.1+seed.x*18.),2.);
   size*=2.42;
  }else{
   p.x+=cycle*3.1+.74*sin(spin);
   p.z+=.62*cos(t+seed.x*27.);
   p.y=.12+(1.-cycle)*position.y;
   opacity=smoothstep(0.,.13,cycle)*(1.-smoothstep(.84,1.,cycle));
   if(season==3.)size*=.62;
  }
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  gl_PointSize=clamp(.5*viewport.y*projectionMatrix[1][1]*size/max(1.,gl_Position.w),1.7,24.);
 }`,`
 varying float spin,opacity,variation;
 uniform float season,night;
 uniform highp sampler2D sceneDepth;
 uniform vec2 viewport;
 void main(){
  if(gl_FragCoord.z>texture2D(sceneDepth,gl_FragCoord.xy/viewport).x+.000001)discard;
  vec2 p=gl_PointCoord*2.-1.;
  float r=length(p),a=opacity;
  vec3 c;
  if(season==1.){
   c=mix(vec3(1.,.73,.15),vec3(1.,1.,.73),1.-smoothstep(.03,.39,r));
   a*=(1.-smoothstep(.1,.265,r))+.71*pow(max(0.,1.-r),2.);
  }else if(season==3.){
   c=vec3(.88,.94,1.);
   a*=.87*(1.-smoothstep(.17,1.,r));
  }else{
   p=mat2(cos(spin),-sin(spin),sin(spin),cos(spin))*p;
   p.x*=1.27+1.46*abs(sin(spin*.78));
   float edge=length(p);
   if(season==2.)edge-=.18*cos(5.*atan(p.x,p.y+.00001));
   else edge+=.29*smoothstep(.46,.98,p.y)*(1.-smoothstep(.0,.21,abs(p.x)));
   a*=1.-smoothstep(.61,.92,edge);
   c=season==0.?mix(vec3(1.,.49,.66),vec3(1.,.96,.9),variation):mix(vec3(.93,.21,.04),vec3(1.,.86,.19),variation);
   c*=1.-.19*night;
  }
  gl_FragColor=vec4(c,a);
 }`,{elapsed,viewport:weatherSize,sceneDepth:{value:still.depthTexture}},
 {transparent:true,depthWrite:false,depthTest:false})
function prepareWeather(){
 weather.clear()
 const entry=calendar[season.value]
 if(!entry.particles){
  const random=randomStream(6739+season.value)
  const xyz=[],seeds=[]
  const sites=orchard.filter(t=>t.park&&(season.value!==0||t.cherry))
  const count=[550,250,475,2300][season.value]
  for(let i=0;i<count;i++){
   const tree=sites[Math.floor(random()*sites.length)]
   if(snow.value)xyz.push(random()*136-69,14+random()*24,random()*155-85)
   else if(i%3===0)xyz.push(random()*59-33,4+random()*5,random()*85-22)
   else xyz.push(tree.x-2+random()*4,2+tree.s*2.45,tree.z-2+random()*4)
   seeds.push(random(),random())
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geometry.setAttribute('seed',new T.Float32BufferAttribute(seeds,2))
  entry.particles=new T.Points(geometry,particleMat)
  entry.particles.frustumCulled=false
 }
 weather.add(entry.particles)
}
function drawWeather(){
 if(reduced){
  renderer.render(screen,ortho)
  if(fireworks.active)fireworks.draw(moving)
  return
 }
 renderer.render(backdrop,ortho)
 if(flowing)waveFrame()
 if(fireworks.active)fireworks.draw(playing?moving:still)
 drawActors(particleMat.uniforms.sceneDepth.value)
 if(!drifting)return
 renderer.getDrawingBufferSize(weatherSize.value)
 renderer.autoClear=false
 try{renderer.render(weather,camera)}finally{renderer.autoClear=true}
}
