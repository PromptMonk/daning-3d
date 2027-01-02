// A repeating display above the park's eastern lake. Each cue specifies
// burst time, offset along the bank, height, radius, shell and colour pair.
const fireworks=(()=>{
 const button=$('fireworks'),period=26,lift=1.38
 const gold=0xffaa42,pearl=0xffecc0,ruby=0xff274f,jade=0x37ffd6,blue=0x47aaff,
       lilac=0xab6bff,rose=0xff59a4
 const cues=[
  [1.61,0,18,8.7,'mum',gold,pearl],
  [3.82,-12,16,7.3,'peony',ruby,gold],
  [4.06,11,17,7.6,'mum',blue,pearl],
  [6.44,1,19,8.8,'willow',gold,pearl],
  [9.78,-14,15,6.2,'peony',jade,pearl],
  [9.89,14,15,6.2,'peony',jade,pearl],
  [10.28,0,19,8.3,'mum',rose,lilac],
  [12.81,-7,17,7.8,'willow',pearl,gold],
  [14.05,10,16,6.9,'peony',lilac,blue],
  [16.57,-11,17,7.2,'mum',ruby,pearl],
  [16.81,10,17,7.2,'mum',ruby,pearl],
  [18.51,0,19,8.4,'peony',jade,gold],
  [20.6,-15,14,5.3,'mum',gold,ruby],
  [20.87,15,14,5.3,'mum',gold,ruby],
  [21.67,-9,17,6.5,'peony',rose,pearl],
  [21.74,9,17,6.5,'peony',blue,pearl],
  [22.17,0,19,9,'willow',gold,pearl]
 ]
 const colour=n=>V(n>>16,(n>>8)&255,n&255).divideScalar(255)
 const program=cues.map(([at,x,h,r,type,main,core],i)=>{
  const z=7+Math.sin(i*4.7)*1.6
  const end=V(-4.4+x,h,z+.105*x)
  const start=V(-4.4+.7*x,.25,7+.09*x)
  return {at,end,start,r,type,main:colour(main),core:colour(core),duration:type==='willow'?3.75:2.65}
 })
 const layer=new T.Scene(),viewport={value:v2(1,1)},sceneDepth={value:null},mask={value:null}
 const clock={value:0},shapes=new Map(),slots=[]
 const blend={transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending}
 let active=false

 // A star and its wake share an initial velocity. Evaluate the same path at
 // earlier instants for the embers so frame skips never leave broken trails.
 function sparks(type){
  if(shapes.has(type))return shapes.get(type)
  const willow=type==='willow',peony=type==='peony'
  const random=randomStream(willow?547:peony?386:820)
  const xyz=[],dust=[],seeds=[]
  function point(x,y,z,kind,lag,life,inner,id){
   xyz.push(x,y,z);dust.push(kind,lag,life,inner);seeds.push(id,random())
  }
  for(let inner=0;inner<2;inner++){
   const n=Math.round((inner?64:willow?141:peony?215:168)*(reduced?.64:1))
   const count=Math.round((inner?20:willow?82:peony?27:54)*(reduced?.67:1))
   for(let k=0;k<n;k++){
    const id=random(),a=k*2.399963+.32*random()+inner
    const b=1-2*(k+.15+.7*random())/n
    const speed=(inner?.45:1)*(.86+.18*random())
    const horiz=Math.sqrt(1-b*b)*speed
    const x=horiz*Math.cos(a),y=b*speed,z=horiz*Math.sin(a)
    const life=(inner?1.36:willow?2.6:peony?1.72:1.84)*(.77+.39*random())
    point(x,y,z,0,0,life,inner,id)
    if(!inner)point(x,y,z,6,0,life,inner,id)
    for(let j=0;j<count;j++){
     const lag=((j+random())/count)**1.22*(inner?.63:willow?1.58:peony?.5:1.09)
     point(x,y,z,1,lag,life,inner,id)
    }
   }
  }
  // Launch comet, drifting sparks, two soft lights for the flare and haze.
  point(0,0,0,2,0,1,0,0)
  for(let i=0;i<180;i++)point(random()-.5,random(),random()-.5,3,random()**1.35*.97,1,0,random())
  point(0,0,0,4,0,1,0,0)
  point(0,0,0,5,0,1,0,0)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('dust',new T.Float32BufferAttribute(dust,4))
  g.setAttribute('seeds',new T.Float32BufferAttribute(seeds,2))
  shapes.set(type,g)
  return g
 }
 const vertex=`
  attribute vec4 dust;
  attribute vec2 seeds;
  uniform vec2 viewport;
  uniform vec3 start,end,outerTint,innerTint;
  uniform float age,radius,willow,peony,lift;
  varying vec3 light;
  varying float kind;
  void main(){
   kind=dust.x;
   float lag=dust.y,t=age-lag;
   gl_Position=vec4(2.,2.,2.,1.);
   gl_PointSize=1.;
   float size;
   vec3 p;
   if(kind<1.5||kind>5.5){
    if(t<0.||t>dust.z||age>dust.z+.72)return;
    float seed=seeds.x,grain=seeds.y;
    float spread=1.-exp(-t*(2.11-.52*willow));
    float drop=(.98+.37*seed+.16*willow)*t*t;
    p=end+position*radius*spread;
    p.y+=.52*t-drop;
    p.x+=.15*t*t;
    float life=1.-smoothstep(.55,1.,t/dust.z);
    vec3 hue=mix(outerTint,innerTint,dust.w);
    hue=mix(vec3(1.,.8,.46),hue,smoothstep(.01,.21,t));
    float twinkle=.5+.5*sin(29.*age+seed*157.);
    if(kind>5.5){
     size=2.15;
     light=hue*.063*life*spread;
    }else if(kind<.5){
     size=.54+.27*seed+.11*peony;
     light=life*(1.05+.46*twinkle)*(hue+.36*life);
    }else{
     // The fine tail breaks up as the glowing grains separate and cool.
     p+=vec3(sin(482.*grain),cos(grain*194.),cos(818.*grain))*(.014+.17*lag);
     p.y-=lag*lag*(.56+.78*grain);
     float burn=exp(-lag*(2.64-1.54*willow+1.39*peony));
     float glitter=smoothstep(.06,.57,lag+.16*age);
     hue=mix(hue,vec3(1.,.41,.075),min(.95,lag*(.45+.32*willow)));
     size=.17+.2*grain;
     light=hue*life*burn*mix(.79,.33+2.2*pow(grain,4.)*twinkle,glitter);
    }
   }else if(kind<3.5){
    if(t< -lift||t>0.)return;
    float q=1.+t/lift;
    p=mix(start,end,q);
    p.y=mix(start.y,end.y,q*(1.83-.83*q));
    p.x+=.067*sin(24.*q)*sin(3.14159*q);
    if(kind<2.5){
     light=vec3(2.,1.36,.58);
     size=1.14;
    }else{
     p+=position*(.063+lag*.83);
     p.y-=lag*lag*1.98;
     light=vec3(1.,.5,.12)*exp(-lag*3.1)*(.4+seeds.y*1.4);
     size=.17+.34*seeds.x;
    }
   }else{
    if(age<0.)return;
    p=end;
    float flash=exp(-age*12.);
    if(kind<4.5){
     size=4.+5.*flash;
     light=vec3(2.,1.66,.98)*flash;
    }else{
     p.x+=age*.34;p.y-=age*.72;
     size=radius*(1.48+1.35*(1.-exp(-age*2.1)));
     light=(outerTint+.18)*(.21*flash+.19*exp(-age*1.14));
    }
   }
   gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   float scale=.5*viewport.y*projectionMatrix[1][1]/max(gl_Position.w,1.);
   float px=scale*size;
   float minSize=kind==1.||kind==3.?2.15:3.8;
   if(px<minSize)light*=max(.21,px/minSize);
   gl_PointSize=clamp(px,minSize,kind>=4.?512.:44.);
  }`
 const fragment=`
  uniform highp sampler2D sceneDepth;
  uniform vec2 viewport;
  varying vec3 light;
  varying float kind;
  void main(){
   ${supportsDepth?'if(gl_FragCoord.z>texture2D(sceneDepth,gl_FragCoord.xy/viewport).x+.000001)discard;':''}
   vec2 d=gl_PointCoord*2.-1.;
   float rr=dot(d,d);
   if(rr>1.)discard;
   float a=exp(-rr*4.)*.32+exp(-rr*27.)*1.18;
   if(kind==1.||kind==3.)a=exp(-rr*5.8);
   if(kind>=5.)a=exp(-rr*4.);
   gl_FragColor=vec4(light*a,1.);
  }`
 // Rippled light columns on the visible lake only. Reuse the original
 // water mask so neither the islands nor the bridge catch a reflection.
 const sources=Array.from({length:6},()=>new T.Vector4())
 const tints=sources.map(()=>V())
 function addReflections(){
  const mat=glsl(basicVert,`
   varying vec3 w;
   uniform vec2 viewport;
   uniform sampler2D mask;
   uniform vec4 sources[6];
   uniform vec3 tints[6];
   uniform float effectTime;
   float grain(vec2 v){return fract(sin(dot(v,vec2(12.9898,78.233)))*43758.5453);}
   void main(){
    vec2 uv=gl_FragCoord.xy/viewport;
    if(abs(texture2D(mask,uv).a-244./255.)>.0019)discard;
    vec2 eye=cameraPosition.xz-w.xz;
    vec2 axis=normalize(eye+vec2(.00001));
    vec2 wave=vec2(dot(w.xz,vec2(axis.y,-axis.x)),dot(w.xz,axis));
    float phase=effectTime*2.3;
    float r=sin(1.8*wave.x+sin(8.4*wave.y+phase)+phase)+sin(wave.y*12.+phase);
    float ripple=grain(floor(uv*viewport*vec2(.22,.86)+r*1.45));
    vec3 c=vec3(0.);
    for(int i=0;i<6;i++){
     if(sources[i].w<=0.)continue;
     vec2 span=w.xz-sources[i].xz;
     float d=dot(span,axis);
     float crossWave=dot(span,vec2(axis.y,-axis.x))+(.29+.027*abs(d))*r;
     float width=2.12+.078*abs(d);
     float s=crossWave/width;
     float pool=exp(-dot(span,span)*.009)*.21;
     float streak=exp(-s*s*.72)*smoothstep(-2.,4.,d)*(1.-smoothstep(12.,44.,d));
     c+=tints[i]*sources[i].w*(pool+streak*(.13+1.71*pow(ripple,5.)));
    }
    gl_FragColor=vec4(c,1.);
   }`,{mask,viewport,sources:{value:sources},tints:{value:tints},effectTime:clock},blend)
  const pool=new T.Mesh(water.geometry,mat)
  pool.renderOrder=-1
  layer.add(pool)
 }
 function slot(i,shape){
  if(!slots[i]){
   const mat=glsl(vertex,fragment,{viewport,sceneDepth,lift:{value:lift},
    start:{value:null},end:{value:null},outerTint:{value:null},innerTint:{value:null},
    age:{value:0},radius:{value:0},willow:{value:0},peony:{value:0}},blend)
   const points=new T.Points(shape,mat)
   points.frustumCulled=false
   layer.add(points);slots.push(points)
  }
  const points=slots[i]
  points.visible=true;points.geometry=shape
  return points.material.uniforms
 }
 function draw(buf){
  renderer.getDrawingBufferSize(viewport.value)
  sceneDepth.value=buf.depthTexture
  mask.value=buf.texture
  let i=0
  for(const cue of program){
   const t=clock.value-cue.at
   if(t< -lift||t>cue.duration)continue
   const u=slot(i,sparks(cue.type))
   u.start.value=cue.start;u.end.value=cue.end
   u.outerTint.value=cue.main;u.innerTint.value=cue.core
   u.radius.value=cue.r;u.age.value=t
   u.willow.value=+(cue.type==='willow');u.peony.value=+(cue.type==='peony')
   const power=t<0?.17:.99*Math.exp(-t*5)+.72*(1-smooth(.2,cue.duration,t))
   sources[i].set(...cue.end,power)
   tints[i].copy(cue.main).lerp(cue.core,.16)
   if(t<0)tints[i].set(1,.46,.1)
   i++
  }
  for(let j=i;j<slots.length;j++)slots[j].visible=false
  for(let j=i;j<sources.length;j++)sources[j].w=0
  if(!i)return
  renderer.autoClear=false
  try{renderer.render(layer,camera)}finally{renderer.autoClear=true}
 }
 function start(){
  if(!layer.children.length)addReflections()
  active=true;clock.value=0
  mark(button,true);button.title='停止烟花'
  button.querySelector('span').textContent='停止'
  button.setAttribute('aria-label',button.title)
 }
 function stop(){
  active=false;clock.value=0
  mark(button,false);button.title='大宁湖烟花 · 切到夜景并播放'
  button.querySelector('span').textContent='烟花'
  button.setAttribute('aria-label',button.title)
 }
 return {start,stop,draw,get active(){return active},get time(){return clock.value},
  advance(dt){clock.value=(clock.value+dt)%period}}
})()
