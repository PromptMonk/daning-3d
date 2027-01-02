const T=THREE,$=id=>document.getElementById(id), PI=Math.PI, TAU=2*PI
const V=(...args)=>new T.Vector3(...args),clamp=T.MathUtils.clamp
let seed=27382
const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),choose=arr=>arr[Math.floor(rng()*arr.length)]
const boot=window.daning
let renderer
try{renderer=new T.WebGLRenderer({canvas:$('model'),powerPreference:'default',alpha:false,preserveDrawingBuffer:true})}
catch(err){boot.fail('此浏览器无法启动 WebGL');throw err}
const legacy=!renderer.capabilities.isWebGL2
const reduced=boot.safe||legacy
renderer.debug.onShaderError=()=>boot.fail('显卡未能编译场景着色器')
const scene=new T.Scene(),camera=new T.PerspectiveCamera(33,1,.6,450),mirrorCam=camera.clone()
renderer.setClearColor(0,0)
const night={value:0},snow={value:0},season={value:0},v2=(x,y)=>new T.Vector2(x,y)
// Negative finish marks switched lights. Keep the glass in the model by day.
const lampFinish=-1,streetLight={value:0}
const sunDir={value:V()},sunTint={value:V()},deepWater={value:V()},shallows={value:V()},wallTint={value:V()}
// Cache the light-space pass by season and solar angle, independent of the viewer.
const daylight={value:new T.Vector4()},skySun={value:new T.Vector4()}
const sunSize=reduced?1024:2048
const sunMap=new T.WebGLRenderTarget(sunSize,sunSize,{minFilter:T.NearestFilter,magFilter:T.NearestFilter})
const sunCam=new T.OrthographicCamera(-111,111,111,-111,4,284)
const sunVP={value:new T.Matrix4()}
const glsl=(vertexShader,fragmentShader,uniforms={},args={})=>new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:{night,streetLight,snow,season,sunDir,sunTint,daylight,skySun,deepWater,shallows,wallTint,sunVP,shadeMap:{value:sunMap.texture},...uniforms},...args})
let shadowKey=-1,lightKey=0
// Use the same crown sizes and dormant branches in both depth and colour passes.
const seasonalVertex=`
uniform float snow,season;
#ifdef USE_INSTANCING
attribute vec4 paint,props;
vec4 plantedPosition(){
 vec3 q=position;
 if(props.w== -1.&&snow<.5)return vec4(0.);
 if(paint.a==3.&&props.x>0.&&props.x<4.){
  if(snow>.5&&props.z>.5)return vec4(0.);
  q*=season==1.?1.17:(season==0.?.99:(season==2.?.93:.85));
 }
 vec4 p=instanceMatrix*vec4(q,1.);
 if(snow>.5&&paint.a==3.)p.y+=.09*max(0.,q.y);
 if(props.w== -2.)p.y*=snow>.5?.46:(season==0.?1.24:.88);
 return p;
}
#endif
`
const depthPass=glsl(`
 ${seasonalVertex}
 void main(){
 vec4 p=vec4(position,1.);
 #ifdef USE_INSTANCING
 p=plantedPosition();
 if(p.w==0.){gl_Position=vec4(2.,2.,2.,1.);return;}
 #endif
 gl_Position=projectionMatrix*modelViewMatrix*p;
 }`,`void main(){
 float z=gl_FragCoord.z*255.;
 gl_FragColor=vec4(floor(z)/255.,fract(z),0.,1.);
 }`,{},{side:T.DoubleSide})
function castShadows(){
 if(shadowKey===lightKey||daylight.value.z===0)return
 const hidden=scene.children.filter(m=>m.visible&&(m===roads||m.material?.transparent))
 for(const m of hidden)m.visible=false
 scene.overrideMaterial=depthPass
 renderer.setClearColor(0xffffff,1);renderer.setRenderTarget(sunMap);renderer.render(scene,sunCam)
 renderer.setClearColor(0,0);scene.overrideMaterial=null
 for(const m of hidden)m.visible=true
 shadowKey=lightKey
}
const code=`
uniform float snow,season,streetLight;
uniform vec3 sunDir,sunTint;
uniform vec4 daylight,skySun;
uniform mat4 sunVP;
uniform sampler2D shadeMap;
float shadeAt(vec3 world,vec3 norm){
 if(daylight.z<=0.||cameraPosition.y<0.)return 0.;
 vec3 p=(sunVP*vec4(world+norm*.103,1.)).xyz*.5+.5;
 float shadow=0.;
 for(int i=0;i<${reduced?4:9};i++){
  float a=float(i)*2.39996;
  vec2 uv=p.xy+vec2(cos(a),sin(a))*(.61*sqrt(float(i))/${sunSize}.);
  float blocker=dot(texture2D(shadeMap,uv).rg,vec2(1.,1./255.));
  shadow+=smoothstep(.00029,.00132,p.z-blocker);
 }
 return daylight.z*shadow/${reduced?'4.':'9.'};
}
float hash(vec2 p){
 vec3 h=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
 h+=dot(h,h.yzx+33.33); return fract((h.x+h.y)*h.z);
}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
}
vec3 powder(float light,float grain){
 vec3 shade=mix(vec3(.605,.707,.827),vec3(.235,.315,.463),night);
 vec3 bright=mix(vec3(.953,.956,.955),vec3(.58,.683,.807),night);
 return mix(shade,bright,clamp(light,0.,1.))*mix(vec3(1.),vec3(1.13,.85,.78),daylight.x)+.043*(grain-.5);
}
`
const instMat=glsl(`
${seasonalVertex}
varying vec4 C, P;
varying vec3 N,W,Q;
vec3 planting(vec3 base){
 float t=props.y;
 if(props.w== -2.){
  if(season==1.)return props.x<2.?vec3(.38,.48,.83):vec3(.68,.56,.91);
  if(season==2.)return props.x<2.?vec3(1.,.72,.17):vec3(.82,.31,.095);
  return base;
 }
 if(paint.a!=3.)return base;
 if(props.x==4.)return base*(season==1.?vec3(.77,1.08,1.09):vec3(1.));
 if(season==0.){
  if(props.x==1.)return mix(vec3(.96,.39,.54),vec3(1.08,.93,.91),t);
  return mix(base,vec3(.61,.8,.24),.22+.33*t);
 }
 if(season==1.){
  vec3 green=mix(vec3(.045,.278,.17),vec3(.38,.65,.17),t);
  return mix(green,base,.19);
 }
 if(season==2.){
  if(props.x==3.||t>.79)return mix(vec3(.96,.52,.04),vec3(1.07,.88,.205),t);
  if(props.x==0.)return mix(base,vec3(.72,.39,.11),.48);
  return mix(vec3(.62,.056,.036),vec3(1.,.56,.044),t*1.25);
 }
 return base*vec3(.65,.8,.91);
}
void main(){
 vec4 world=plantedPosition();
 if(world.w==0.){gl_Position=vec4(2.,2.,2.,1.);return;}
 W=world.xyz;Q=position;
 C=vec4(planting(paint.rgb),paint.a);P=props;
 mat3 m=mat3(instanceMatrix);
 N=normalize(m*(normal/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]))));
 gl_Position=projectionMatrix*viewMatrix*world;
}`,`
uniform float night;
varying vec4 C,P;
varying vec3 N,W,Q;
${code}
void main(){
 if(cameraPosition.y<0.&&W.y<.05)discard;
 vec3 n=normalize(N),v=normalize(cameraPosition-W);
 float sun=max(0.,dot(n,sunDir));
 vec3 c=C.rgb*(vec3(.61,.59,.585)+vec3(.5,.47,.415)*sun+.08*n.y);
 c*=mix(sunTint,vec3(.32,.395,.56),night);
 vec3 apricot=mix(vec3(1.,.59,.37),vec3(1.,.39,.12),daylight.y);
 c+=daylight.x*sun*C.rgb*apricot*.34;
 float f=C.a;
 float reflectance=1.;
 if(f<.5){
   c*=.85+.15*smoothstep(0.,1.4,W.y);
   if(f<0.)c*=vec3(.65,.73,.82);
   if(P.x==5.)c+=C.rgb*vec3(.61,.34,.36)*night;
   if(P.w== -2.)c+=C.rgb*.23*night;
 }else if(f<1.5){
   c=C.rgb;
 }else if(f<2.5){
   vec3 refl=reflect(-v,n);
   float h=.5+.5*sin(refl.x*8.+refl.z*5.);
   float l=pow(max(0.,dot(refl,normalize(vec3(-.38,.58,.5)))),10.);
   float b=pow(max(0.,dot(refl,normalize(vec3(.9,.24,-.43)))),34.);
   c+=C.rgb*(h*.21+pow(h,8.)*.16)+vec3(1.,.87,.54)*(l+b);
 }else if(f<3.5){
   vec2 t=(W.xz+vec2(.68,.89)*W.y)*18.;
   float grain=noise(t)*.64+hash(floor(t*1.4))*.36;
   float clump=noise(W.xz*4.6+W.y);
   c*=.37+.28*max(0.,n.y)+.62*grain+.31*clump+.14*Q.y;
   c+=vec3(.18,.154,.06)*pow(1.-max(0.,dot(n,v)),3.)*sun;
   c+=vec3(.17,.126,.054)*pow(sun,4.)*grain;
   if(season==0.&&P.x==1.){
    float blossom=smoothstep(.38,.8,grain+.1*clump);
    c+=vec3(.23,.178,.19)*blossom*(.32+.68*sun);
    c+=night*C.rgb*vec3(.54,.31,.34)*(.41+.59*clump);
   }else if(season==2.&&P.x!=4.){
    c+=night*C.rgb*vec3(.55,.36,.13)*(.31+.69*clump);
   }
 }else if(abs(n.y)<.5){
   bool side=abs(Q.x)>.49995;
   float x=side?Q.z:Q.x;
   vec2 uv=(vec2(x,Q.y)+.5)*vec2(side?P.z:P.x,P.y);
   vec2 index=floor(uv);
   vec2 t=fract(uv);
   float id=hash(index+P.w);
   float column=hash(vec2(index.x,P.w));
   vec2 aa=${legacy?'vec2(.08)':'clamp(fwidth(uv)*.36,.01,.35)'};
   vec2 edge=min(t,1.-t);
   vec2 trim=smoothstep(vec2(.062,.105)-aa,vec2(.062,.105)+aa,edge);
   float pane=trim.x*trim.y;
   vec3 reflected=reflect(-v,n);
   float glare=.5+.5*sin(13.*reflected.x+4.*reflected.z+W.x*.21+P.w);
   float skyline=smoothstep(-.36,.48,Q.y+.25*glare);
   vec3 glass=mix(vec3(.085,.148,.18),vec3(.52,.65,.71),.46*skyline+.26*column+.25*glare);
   float row=hash(vec2(index.y,P.w));
   float suite=hash(vec2(floor(index.x/3.),index.y)+P.w);
   glass*=.83+id*.29;
   float lit=smoothstep(.52,.66,id*.6+.4*suite+.105*night);
   if(f<4.5){
    lit=mix(lit,smoothstep(.39,.7,suite),.58)*(.37+.63*row);
    glass+=vec3(.23,.213,.165)*pow(glare,10.)*skyline;
    glass*=.8+.2*smoothstep(.0,.27,edge.x);
   }
   bool apartment=f>4.5&&f<5.5;
   if(apartment){
     pane*=smoothstep(.106-aa.x,.106+aa.x,edge.x)*smoothstep(.207-aa.y,.207+aa.y,edge.y);
     glass*=.81;
     lit*=.9;
   }
   if(f>5.5){lit=.12+.46*suite+.31*night;glass*=.78;}
   reflectance=1.-lit*pane*.88;
   vec3 lamp=mix(vec3(1.,.69,.33),vec3(1.,.972,.84),hash(index+17.2));
   float blind=step(.62,column)*smoothstep(.46+id*.36,.57+id*.36,t.y);
   lamp*=.76+.28*t.y+.17*night-.24*blind;
   lamp+=vec3(.18,.12,.065)*smoothstep(.72,.86,t.y)*(1.-blind);
   lamp*=.83+.17*smoothstep(.0,.16,edge.x);
   glass*=mix(vec3(1.),vec3(.23,.32,.52),night);
   // Rooms dim in clusters after midnight. West/east glazing catches the low sun.
   lit*=1.-daylight.w*smoothstep(.22,.62,hash(vec2(floor(index.y*.5),P.w)+floor(index.x/4.)))*.86;
   glass+=daylight.x*apricot*(.13+.45*sun+.33*pow(glare,4.))*(.58+.42*column);
   vec3 interior=mix(glass,lamp,lit);
   // Recess, transom and a central mullion, filtered away at map scale.
   float detail=1.-smoothstep(.035,.156,max(aa.x,aa.y));
   if(detail>0.){
    float mullion=1.-smoothstep(.019-aa.x,.019+aa.x,abs(t.x-.5));
    float transom=1.-smoothstep(.018-aa.y,.018+aa.y,abs(t.y-(apartment?.64:.722)));
    float blindEdge=smoothstep(.59,.65,t.y+.22*id)*step(.68,suite);
    vec3 shade=mix(vec3(.76,.655,.51),vec3(1.,.893,.638),lit);
    interior=mix(interior,shade,blindEdge*detail*(.42-.23*night));
    float reveal=apartment?.21:.108;
    interior*=1.-detail*.41*(1.-smoothstep(reveal,reveal+.104,edge.y));
    interior=mix(interior,c*.48,detail*max(transom,mullion)*.86);
    interior+=detail*vec3(.088,.105,.124)*(1.-night)*smoothstep(.7,.96,sin(t.x*2.9+t.y*5.3+id));
    float sill=1.-smoothstep(.017-aa.y,.017+aa.y,abs(t.y-(apartment?.169:.074)));
    c+=detail*sill*vec3(.22,.2,.15)*(.95-.71*night);
   }
   if(f<4.5){c=mix(c,glass,.43);c+=.12*glare;}
   c=mix(c,interior,pane);
   c+=vec3(.165,.087,.027)*lit*(1.-trim.y);
   c-=vec3(.104,.085,.064)*smoothstep(.36,.45,abs(t.y-.5));
   c+=vec3(.25,.145,.045)*pow(1.-max(0.,Q.y+.5),8.);
 }
 if(snow>.5&&W.y>.018&&(f<.5||f>1.5)){
   vec2 p=W.xz+vec2(.48,.81)*W.y;
   float dust=noise(p*6.)*.67+.33*noise(p*17.);
   float facing=n.y+.27*(dust-.5);
   float cover=smoothstep(.38,.72,facing);
   float light=.22+.66*sun+.12*max(0.,n.y);
   if(f==3.){
     // Needles remain dark below the fresh snow on each canopy.
     cover=smoothstep(-.12,.28,.28*n.y+.72*Q.y+.71*(dust-.5));
     light-=.19*(1.-smoothstep(.0,.74,Q.y));
     c*=vec3(.59,.77,1.06);
   }else if(P.w< -1.5){
     cover=1.;light=.46+.31*sun;
   }else if(P.w< -.5){
     cover=C.b>.87?1.:0.;
     light=.26+.68*sun;
   }else if(f<3.5){
     c=mix(c,c*vec3(.87,.95,1.09),.65);
   }
   c=mix(c,powder(light,dust),cover);
 }
 if(f!=1.&&W.y>0.)c*=1.-vec3(.37,.308,.221)*shadeAt(W,n)*reflectance;
 if(f<0.)c=mix(c,C.rgb,streetLight);
 gl_FragColor=vec4(c,1.);
}`)
const batches=new Map(),tmp=new T.Object3D(),levels=[]
const cube=new T.BoxGeometry(),pole=new T.CylinderGeometry(1,1,1,7),disc=new T.CylinderGeometry(1,1,1,56)
// Keep tiny metalwork out of the shadow map, water reflection and distant views.
const trimBox=cube.clone(),trimFan=new T.CylinderGeometry(1,1,1,12),closeDetails=[]
const ball=new T.SphereGeometry(1,12,8),leaf=new T.IcosahedronGeometry(1,1),shrub=new T.IcosahedronGeometry(1,0)
const canopy=leaf.attributes.position
for(let i=0;i<canopy.count;i++){
 let p=V().fromBufferAttribute(canopy,i)
 p.multiplyScalar(.98+.115*Math.cos(7*p.z+5*p.y+20*p.x))
 canopy.setXYZ(i,...p)
}
let landmark=null
function draw(geo,x,y,z,w,h,d,col,finish=0,rot=0,props=[0,0,0,0]){
 let batch=batches.get(geo)
 if(!batch){batch={matrix:[],colors:[],props:[]};batches.set(geo,batch)}
 if(landmark){
  const k=landmark.scale
  x=landmark.x+(x-landmark.x)*k;z=landmark.z+(z-landmark.z)*k
  y*=k;w*=k;h*=k;d*=k
 }
 tmp.position.set(x,y,z);tmp.scale.set(w,h,d)
 if(typeof rot==='number')tmp.rotation.set(0,rot,0);else tmp.quaternion.copy(rot)
 tmp.updateMatrix()
 batch.matrix.push(...tmp.matrix.elements)
 batch.colors.push((col>>16)/255,((col>>8)&255)/255,(col&255)/255,finish)
 batch.props.push(...props)
}
function flush(parent=scene){
 for(let [source,b] of batches){
  // Seasonal groups share primitive shapes but own their instance attributes.
  const geo=parent===scene?source:source.clone()
  geo.setAttribute('paint',new T.InstancedBufferAttribute(new Float32Array(b.colors),4))
  geo.setAttribute('props',new T.InstancedBufferAttribute(new Float32Array(b.props),4))
  let m=new T.InstancedMesh(geo,instMat,b.matrix.length/16)
  m.instanceMatrix.array.set(b.matrix);parent.add(m)
  if(source===trimBox||source===trimFan)closeDetails.push(m)
  if([leaf,pole,ball,shrub].includes(geo)){
   const low=geo===pole?new T.CylinderGeometry(1,1,1,4,1,true):geo===shrub?new T.OctahedronGeometry():new T.IcosahedronGeometry(1)
   for(let name of ['paint','props'])low.setAttribute(name,geo.attributes[name])
   levels.push({m,geo,low})
  }
 }
 batches.clear()
}
const box=(...a)=>draw(cube,...a),round=(x,y,z,r,h,c,f=0)=>draw(disc,x,y,z,r,h,r,c,f)
function rod(a,b,r,c,f=0,props){
 let d=b.clone().sub(a),m=a.clone().lerp(b,.5)
 draw(pole,...m,r,d.length(),r,c,f,new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()),props)
}
const halos=[]
function lampGlow(x,y,z,size,intensity){glow(x,y,z,size,intensity,true)}
function glow(x,y,z,size,intensity=1,switched=false){
 if(landmark){
  const k=landmark.scale
  x=landmark.x+(x-landmark.x)*k;z=landmark.z+(z-landmark.z)*k
  y*=k;size*=k
 }
 halos.push(x,y,z,size,intensity,+switched)
}
function lights(){
 let g=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1))
 let data=new T.InstancedInterleavedBuffer(new Float32Array(halos),6)
 g.setAttribute('light',new T.InterleavedBufferAttribute(data,4,0))
 g.setAttribute('gain',new T.InterleavedBufferAttribute(data,2,4));g.instanceCount=data.count
 const m=new T.Mesh(g,glsl(`
 attribute vec4 light;attribute vec2 gain;uniform float streetLight;
 varying vec2 v;varying float l,power;
 void main(){
 power=mix(1.,streetLight,gain.y);
 if(power==0.){gl_Position=vec4(2.,2.,2.,1.);return;}
 v=position.xy*2.;l=gain.x;vec4 pos=viewMatrix*vec4(light.xyz,1.);
 pos.xy+=position.xy*light.w;pos.z+=.16;gl_Position=projectionMatrix*pos;}`,`
 varying vec2 v;varying float l,power;uniform float night;
 void main(){float d=length(v);float a=pow(max(1.-d,0.),3.5);
 // Only the bright part of the lamp contributes to the silhouette mask.
 gl_FragColor=power*vec4(vec3(1.,.51,.143)*a*l*(1.+.48*night)+vec3(1.,.91,.69)*(1.-smoothstep(.01,.125,d))*l,a*.23);
 }`,{},{transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor}))
 m.frustumCulled=false;scene.add(m)
}
const basicVert=`varying vec2 v;varying vec3 w;void main(){v=uv;w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`
const mirror=new T.WebGLRenderTarget(880,520),mirrorVP={value:new T.Matrix4()}
const ripples={value:Array.from({length:4},()=>v2(0,0))}
const headings={value:Array.from({length:4},()=>v2(1,0))}
const waterMat=glsl(basicVert,`
 uniform sampler2D mirror,bed;uniform mat4 mirrorVP;uniform float night;
 uniform vec3 deepWater,shallows;
 uniform vec2 ripples[4],headings[4],viewport;
 uniform sampler2D sceneColor;
 uniform float overlay,phase;
 varying vec3 w;
 ${code}
 void main(){
 vec2 screenUV=gl_FragCoord.xy/viewport;
 if(overlay>.5){
  // Only the original water pixels can change. Keep the bridge, trees and birds in front.
  if(abs(texture2D(sceneColor,screenUV).a-244./255.)>.0019)discard;
 }
 vec2 p=w.xz;
 vec2 shore=texture2D(bed,vec2((p.x+24.)/48.,(72.-p.y)/72.)).rg;
 vec3 eye=normalize(cameraPosition-w);
 vec2 axis=normalize(vec2(viewMatrix[0].z,viewMatrix[2].z)+vec2(.00001));
 vec2 wind=vec2(dot(p,vec2(axis.y,-axis.x)),dot(p,axis));
 float swell=noise(p*vec2(.48,1.13)+phase*vec2(.039,.095));
 wind+=phase*vec2(.062,-.073);
 float n=noise(wind*vec2(1.28,7.2)+swell*1.43)+.45*noise(wind*vec2(3.1,17.))-.725;
 float crest=0.;
 for(int i=0;i<4;i++){
  vec2 local=p-ripples[i];
  float d=length(local);
  if(d>2.8)continue;
  float tail=-dot(local,headings[i]);
  float across=abs(dot(local,vec2(-headings[i].y,headings[i].x)));
  float wake=abs(across-.34*tail-.12+.044*n);
  float wave=cos(d*19.+float(i)-phase*2.45);
  crest+=.7*smoothstep(.53,1.,wave)*(1.-smoothstep(.3,1.08,d));
  crest+=(1.-smoothstep(.018,.106,wake))*smoothstep(.01,.34,tail)*(1.-smoothstep(.39,2.45,tail))*(.86+.35*n);
 }
 vec4 proj=mirrorVP*vec4(w,1.);
 vec2 uv=proj.xy/proj.w*.5+.5;
 uv+=vec2(.0037*n,.017*n+.004*(swell-.5)+.003*crest);
 vec3 r=texture2D(mirror,uv).rgb;
 float l=dot(r,vec3(.25,.6,.15));
 float depth=.14+.28*noise(p*.19)+.69*shore.r+.074*swell+.061*n;
 vec3 resin=mix(deepWater,shallows,depth);
 resin*=mix(vec3(1.),vec3(.24,.43,.61),night);
 resin*=1.-.48*shadeAt(w,vec3(0.,1.,0.));
 float fres=pow(1.-abs(eye.y),2.);
 float sparkle=smoothstep(.39,.89,l);
 vec3 c=mix(resin,r,.09+.46*fres+.29*l);
 c+=vec3(.37,.226,.091)*(sparkle*(.51+.79*night)+shore.g*.93*streetLight)*(.96+n);
 c+=vec3(.28,.39,.36)*crest+.093*n;
 c+=vec3(.58,.58,.49)*smoothstep(.5,.705,n)*swell*(1.-night*.5);
 if(daylight.x>.001){
  // Reflection follows the horizontal half-angle of the actual light and
  // eye. Only ambient twilight remains when looking away from the sun.
  vec2 toward=normalize(sunDir.xz);
  vec2 sight=normalize(-eye.xz+vec2(.000001));
  float facing=smoothstep(.54,.97,dot(toward,sight))*skySun.w;
  float dx=sight.x*toward.y-sight.y*toward.x+.084*n;
  float broad=exp(-abs(dx)*6.2);
  float streak=exp(-abs(dx)*22.)*smoothstep(-.29,.43,n+.22*(swell-.5));
  vec3 reflection=mix(vec3(1.,.61,.51),vec3(1.,.39,.112),daylight.y);
  c=mix(c,vec3(.16,.13,.26)+reflection*(.168+.38*broad*facing),daylight.x*.58);
  c+=daylight.x*facing*(reflection*(.13+.27*broad+.79*streak)+vec3(1.,.8,.41)*streak*.51)*(.85+.46*n);
 }
 if((season==0.||season==2.)&&shore.r>.16){
  vec2 cell=p*4.8;
  float seed=hash(floor(cell));
  vec2 leaf=(fract(cell)-.5)*vec2(1.1,1.85);
  float drift=smoothstep(.915,.99,seed)*(1.-smoothstep(.14,.42,length(leaf)))*smoothstep(.16,.56,shore.r);
  c=mix(c,(season==0.?vec3(1.,.81,.83):vec3(1.,.59,.12))*(1.-night*.6),drift);
 }
 if(overlay>.5){
  c=(c-.37)*1.065+.37;
  c*=1.04-.32*dot(screenUV-.5,screenUV-.5);
  c+=(hash(screenUV*358.)-.5)*.016;
 }
 // A reserved alpha value identifies unobstructed water even with multisampling.
 gl_FragColor=vec4(c,overlay>.5?1.:244./255.);
 }`,{mirror:{value:mirror.texture},mirrorVP,bed:{value:null},ripples,headings,
 viewport:{value:v2(1,1)},sceneColor:{value:null},overlay:{value:0},phase:{value:0}})
// Reuse the frozen frame, its water mask and its reflection while the camera is at rest.
const surface=new T.Scene()
function waveFrame(){
 if(!surface.children.length)surface.add(new T.Mesh(water.geometry,waterMat))
 const u=waterMat.uniforms
 u.sceneColor.value=playing?moving.texture:still.texture;u.overlay.value=1
 renderer.getDrawingBufferSize(u.viewport.value)
 waterMat.depthWrite=waterMat.depthTest=renderer.autoClear=false
 try{renderer.render(surface,camera)}
 finally{
  waterMat.depthWrite=waterMat.depthTest=renderer.autoClear=true
  u.sceneColor.value=null;u.overlay.value=0
 }
}
const screen=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
const supportsDepth=!reduced
function target(samples){
 let t=new T.WebGLRenderTarget(2,2)
 if(supportsDepth)t.depthTexture=new T.DepthTexture(2,2)
 if(renderer.capabilities.isWebGL2)t.samples=samples
 return t
}
const still=target(reduced?0:Math.min(2,renderer.capabilities.maxSamples)),moving=target(0)
const post=glsl(`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,`
 varying vec2 v;
 uniform sampler2D tex,depthMap;
 uniform vec2 px;
 uniform float night,focus,quality,hasDepth;
 uniform vec3 wallTint;
 ${code}
 void main(){
 vec4 color=texture2D(tex,v);
 float d=texture2D(depthMap,v).x;
 float z=.6*450./(450.-d*(450.-.6));
 float diff=(z-focus)/focus;
 float radius=mix(0.,smoothstep(.16,.67,abs(diff))*3.6,hasDepth*quality);
 if(diff<0.)radius=smoothstep(.18,.48,-diff)*4.5*quality*hasDepth;
 vec3 glow=vec3(0.);
 if(quality>.5){
 vec4 sum=color;
 for(int i=0;i<16;i++){
 float a=float(i)*2.39996;
 vec2 o=vec2(cos(a),sin(a))*sqrt((float(i)+.5)/16.);
 if(radius>.34)sum+=texture2D(tex,v+o*px*radius);
 vec3 light=texture2D(tex,v+o*px*6.).rgb;
 glow+=light*smoothstep(.73,.99,dot(light,vec3(.4,.5,.1)));
 }
 if(radius>.34)color=sum/17.;
 glow*=mix(vec3(.012,.008,.004),vec3(.0045,.004,.004),snow);
 }
 float beam=pow(max(0.,cos(v.x*15.-.88)),8.);
 vec3 wall=vec3(.152,.128,.117)+vec3(.118,.079,.045)*beam+.028*noise(v*vec2(15.,2.));
 wall-=.021*exp(-140.*abs(fract(v.x*4.6+.28)-.5));
 wall*=wallTint;
 wall=mix(wall,wall*vec3(.42,.54,.81),night);
 wall=mix(wall,wall*vec3(.68,.99,1.43)+vec3(.025,.046,.078)*(1.-night*.6),snow);
 // An illuminated cyclorama behind the physical miniature, masked by the
 // actual city silhouette. The disc descends behind the buildings.
 if(daylight.x>.001){
  vec2 d=(v-skySun.xy)*vec2(skySun.z,1.);
  float radius=length(d);
  float h=smoothstep(.51,1.06,v.y);
  vec3 high=mix(vec3(.254,.322,.61),vec3(.255,.161,.39),daylight.y);
  vec3 low=mix(vec3(1.,.565,.36),vec3(1.,.314,.087),daylight.y);
  vec3 sky=mix(low,high,h);
  float cloud=.55*noise(v*vec2(5.,43.))+.29*noise(v*vec2(13.,96.))+.16*noise(v*vec2(36.,142.));
  float veil=smoothstep(.43,.79,cloud);
  sky+=veil*mix(vec3(.39,.152,.095),vec3(.36,.121,.033),daylight.y)*(.53+.47*h);
  sky+=skySun.w*vec3(1.,.49,.135)*exp(-radius*5.7)*(.49+.4*daylight.y);
  sky+=skySun.w*vec3(1.,.61,.167)*exp(-radius*23.)*(.52+.36*daylight.y);
  sky=mix(sky,vec3(1.12,1.05,.946)-.096*veil,skySun.w*(1.-smoothstep(.026,.028,radius)));
  sky=mix(sky,vec3(.135,.18,.39)+vec3(.43,.161,.135)*(1.-h),smoothstep(.73,.995,night));
  wall=mix(wall,sky,daylight.x*smoothstep(.32,.58,v.y));
 }
 vec3 c=wall*(1.-min(1.,color.a*255./244.))+color.rgb+glow;
 float axial=abs(v.x-skySun.x)*skySun.z;
 c+=daylight.x*skySun.w*vec3(1.,.431,.183)*.24*exp(-axial*5.-abs(v.y-skySun.y)*4.8);
 c=(c-.37)*1.065+.37;
 c*=1.04-.32*dot(v-.5,v-.5);
 c+=(hash(v*358.)-.5)*.016;
 gl_FragColor=vec4(c,1.);
 }`,{tex:{value:null},depthMap:{value:null},hasDepth:{value:supportsDepth?1:0},px:{value:v2(1,1)},quality:{value:1},focus:{value:100}})
screen.add(new T.Mesh(new T.PlaneGeometry(2,2),post))
function display(dist,fast){
 fast=fast||reduced
 projectSun()
 const buf=fast||playing?moving:still
 for(let {m,low} of levels)m.geometry=low
 mirrorCam.copy(camera);mirrorCam.position.y*=-1
 let dir=camera.getWorldDirection(V());dir.y*=-1
 mirrorCam.lookAt(mirrorCam.position.clone().add(dir))
 mirrorCam.updateMatrixWorld();mirrorVP.value.multiplyMatrices(mirrorCam.projectionMatrix,mirrorCam.matrixWorldInverse)
 floorMesh.visible=water.visible=false
 for(const m of closeDetails)m.visible=false
 castShadows()
 renderer.setRenderTarget(mirror);renderer.render(scene,mirrorCam)
 if(!fast)for(let {m,geo} of levels)m.geometry=geo
 for(const m of closeDetails)m.visible=dist<92&&!fast
 floorMesh.visible=water.visible=true
 renderer.setRenderTarget(buf);renderer.render(scene,camera)
 if(fast)drawActors(null)
 let u=post.uniforms;u.tex.value=buf.texture;u.depthMap.value=buf.depthTexture||buf.texture
 u.quality.value=fast?0:1;u.focus.value=dist;u.px.value.set(1/buf.width,1/buf.height)
 if(!fast){
  particleMat.uniforms.sceneDepth.value=buf.depthTexture
  weatherBase.setSize(buf.width,buf.height)
  renderer.setRenderTarget(weatherBase);renderer.render(screen,ortho)
  renderer.setRenderTarget(null);drawWeather()
 }else{
  renderer.setRenderTarget(null);renderer.render(screen,ortho)
  if(fireworks.active)fireworks.draw(buf)
 }
}
