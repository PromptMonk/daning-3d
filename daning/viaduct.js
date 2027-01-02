// A single continuous road surface. UV.x measures distance along the deck,
// UV.y measures lateral distance from the median, including through curves.
const elevated=streetPlan.roads[0]
function buildViaduct(){
 const {deck,parallel,measure}=streetPlan,{pts}=elevated,dist=measure(pts)
 const {y,width,lanes,period}=deck,half=width/2
 const left=parallel(pts,-half),right=parallel(pts,half)
 const vertices=[],uv=[],triangles=[]
 for(let i=0;i<pts.length;i++){
  vertices.push(left[i][0],y,left[i][1],right[i][0],y,right[i][1])
  uv.push(dist[i],-half,dist[i],half)
  const j=2*i
  if(i)triangles.push(j-2,j-1,j,j,j-1,j+1)
 }
 const surface=new T.BufferGeometry()
 surface.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 surface.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 surface.setIndex(triangles)
 const asphalt=glsl(basicVert,`
  varying vec2 v;varying vec3 w;
  uniform float night,period;
  uniform vec2 lanes;
  ${code}
  // Positive inside. The small filter keeps lines readable when zoomed out.
  float stroke(float d,float aa){
   return smoothstep(-aa,aa,d);
  }
  void main(){
   if(abs(w.x)>71.96||abs(w.z+7.)>79.96)discard;
   float s=v.x,r=abs(v.y);
   float aa=${legacy?'.018':'clamp(fwidth(v.y)*.53,.006,.14)'};
   float mid=(lanes.x+lanes.y)*.5;
   float lateral=min(abs(r-lanes.x),abs(r-lanes.y));
   float joint=abs(mod(s,period*.5)-period*.25);
   float dash=abs(mod(s,period/7.)-period/14.);
   float split=stroke(min(.047-abs(r-mid),.58-dash),aa);
   float border=stroke(.053-abs(r-2.33),aa);
   float amber=stroke(.049-abs(r-.205),aa);
   float u=(mod(s,period)-period*.5)*sign(v.y);
   float shaft=min(.072-lateral,.57-abs(u+.29));
   float head=min(.385-abs(u-.415),.27*(.8-u)/.77-lateral);
   float arrow=stroke(max(shaft,head),aa);
   float grain=hash(floor(w.xz*57.))-.5;
   vec3 c=vec3(.258,.267,.286)+grain*.037;
   c-=.038*(1.-smoothstep(.015,.115,abs(lateral-.179)));
   c=mix(c,vec3(.13,.138,.15),.72*stroke(.029-joint,aa));
   c=mix(c,vec3(1.,.69,.16),amber);
   c=mix(c,vec3(1.,.985,.91),max(arrow,max(split,border)));
   float light=1.-shadeAt(w,vec3(0.,1.,0.))*.44;
   c*=mix(sunTint*(.81+.29*sunDir.y)*light,vec3(.53,.59,.72),night);
   float d=abs(mod(s+period*.5,period)-period*.5);
   c+=vec3(1.,.69,.31)*streetLight*(.16+.46*c)*exp(-.15*d*d-.66*(r-1.28)*(r-1.28));
   if(snow>.5){
    float edge=smoothstep(2.34,2.52,r)+1.-smoothstep(.08,.2,r);
    c=mix(c,powder(.59,grain+.5),clamp(.08+edge+.08*grain,0.,1.));
   }
   gl_FragColor=vec4(c,1.);
  }`,{period:{value:period},lanes:{value:v2(...lanes)}},{side:T.DoubleSide})
 scene.add(new T.Mesh(surface,asphalt))
 for(let i=1;i<pts.length;i++){
  const a=pts[i-1],b=pts[i],dir=unit(a,b),yaw=-Math.atan2(dir[1],dir[0])
  const len=dist[i]-dist[i-1]
  let lo=0,hi=len
  for(let j=0;j<2;j++){
   const min=j?-87:-72,max=j?73:72
   if(Math.abs(dir[j])<1e-6)continue
   const u=(min-a[j])/dir[j],v=(max-a[j])/dir[j]
   lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v))
  }
  if(hi<=lo)continue
  const [x,z]=shift(a,dir,(lo+hi)/2)
  const span=hi-lo
  box(x,y-.237,z,span+.15,.44,width,0x988d7e,0,yaw)
  box(x,y-.51,z,span+.13,.19,width*.76,0x72695e,0,yaw)
  box(x,y+.106,z,span+.05,.22,.154,0xc6b9a8,0,yaw)
  for(const side of [-1,1]){
   const [u,v]=shift([x,z],dir,0,(half-.064)*side)
   box(u,y+.072,v,span+.16,.19,.128,0xd3c6ae,0,yaw)
   box(u,y+.245,v,span+.16,.047,.074,0xe6dfd0,2,yaw)
   box(u,y-.16,v,span+.16,.047,.159,0xf7c57c,lampFinish,yaw)
  }
  const gap=period/12
  for(let k=Math.ceil((dist[i-1]+lo)/gap);k*gap<dist[i-1]+hi-1e-6;k++){
   const centre=shift(a,dir,k*gap-dist[i-1])
   const [u,v]=centre
   for(const side of [-1,1]){
    const [px,pz]=shift(centre,dir,0,(half-.064)*side)
    box(px,y+.192,pz,.056,.111,.061,0x877f71,0,yaw)
    if(k%2===0)box(px,y+.155,pz,.12,.045,.15,0xffdb94,lampFinish,yaw)
   }
   if(k%6===3&&junctionClear(u,v)){
    box(u,1.62,v,.96,3.3,.28,0xbdb4a6,0,yaw)
    box(u,3.13,v,1.1,.47,3.28,ivory,0,yaw)
   }
   if(k%12!==0)continue
   draw(pole,u,y+1.19,v,.045,2.38,.045,0x655e56)
   for(const side of [-1,1]){
    const [px,pz]=shift(centre,dir,0,side*1.03)
    rod(V(u,y+2.22,v),V(px,y+2.56,pz),.029,0xa29b8c)
    box(px,y+2.56,pz,.146,.092,.405,0x776956,0,yaw)
    box(px,y+2.5,pz,.123,.04,.38,0xffefc2,lampFinish,yaw)
    lampGlow(px,y+2.48,pz,1.71,.58)
   }
  }
 }
}
buildViaduct()
