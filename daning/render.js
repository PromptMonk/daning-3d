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
const night={value:0},snow={value:0},v2=(x,y)=>new T.Vector2(x,y)
// One light-space depth pass per season. No shadow redraw on orbit or zoom.
const sunSize=reduced?1024:2048
const sunMap=new T.WebGLRenderTarget(sunSize,sunSize,{minFilter:T.NearestFilter,magFilter:T.NearestFilter})
const sunCam=new T.OrthographicCamera(-92,92,92,-92,4,284)
sunCam.position.set(-91,123,54);sunCam.lookAt(0,0,-7);sunCam.updateMatrixWorld()
const sunVP={value:new T.Matrix4().multiplyMatrices(sunCam.projectionMatrix,sunCam.matrixWorldInverse)}
const glsl=(vertexShader,fragmentShader,uniforms={},args={})=>new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:{night,snow,sunVP,shadeMap:{value:sunMap.texture},...uniforms},...args})
let season=-1
const depthPass=glsl(`
 uniform float snow;
 #ifdef USE_INSTANCING
 attribute vec4 props,paint;
 #endif
 void main(){
 vec4 p=vec4(position,1.);
 #ifdef USE_INSTANCING
 p=instanceMatrix*p;
 if(props.w<-.5&&props.w> -1.5&&snow<.5){gl_Position=vec4(2.,2.,2.,1.);return;}
 if(snow>.5&&paint.a==3.)p.y+=.09*max(0.,position.y);
 if(snow>.5&&props.w< -1.5)p.y=p.y*.59+.036;
 #endif
 gl_Position=projectionMatrix*modelViewMatrix*p;
 }`,`void main(){
 float z=gl_FragCoord.z*255.;
 gl_FragColor=vec4(floor(z)/255.,fract(z),0.,1.);
 }`,{},{side:T.DoubleSide})
function castShadows(){
 if(season===snow.value)return
 const hidden=scene.children.filter(m=>m.visible&&(m===roads||m.material?.transparent))
 for(const m of hidden)m.visible=false
 scene.overrideMaterial=depthPass
 renderer.setClearColor(0xffffff,1);renderer.setRenderTarget(sunMap);renderer.render(scene,sunCam)
 renderer.setClearColor(0,0);scene.overrideMaterial=null
 for(const m of hidden)m.visible=true
 season=snow.value
}
const code=`
uniform float snow;
uniform mat4 sunVP;
uniform sampler2D shadeMap;
float shadeAt(vec3 world,vec3 norm){
 if(night>.5||cameraPosition.y<0.)return 0.;
 vec3 p=(sunVP*vec4(world+norm*.103,1.)).xyz*.5+.5;
 float shadow=0.;
 for(int i=0;i<${reduced?4:9};i++){
  float a=float(i)*2.39996;
  vec2 uv=p.xy+vec2(cos(a),sin(a))*(.61*sqrt(float(i))/${sunSize}.);
  float blocker=dot(texture2D(shadeMap,uv).rg,vec2(1.,1./255.));
  shadow+=smoothstep(.00029,.00132,p.z-blocker);
 }
 return shadow/${reduced?'4.':'9.'};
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
 return mix(shade,bright,clamp(light,0.,1.))+.043*(grain-.5);
}
`
const instMat=glsl(`
uniform float snow;
attribute vec4 paint;
attribute vec4 props;
varying vec4 C, P;
varying vec3 N,W,Q;
void main(){
 vec4 world=instanceMatrix*vec4(position,1.);
 if(props.w<-.5 && props.w> -1.5 && snow<.5){gl_Position=vec4(2.,2.,2.,1.);return;}
 if(snow>.5){
  if(paint.a==3.)world.y+=.09*max(0.,position.y);
  if(props.w< -1.5)world.y=world.y*.59+.036;
 }
 W=world.xyz;Q=position;
 C=paint;P=props;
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
 float sun=max(0.,dot(n,normalize(vec3(-.64,.77,.32))));
 vec3 c=C.rgb*(vec3(.61,.59,.585)+vec3(.5,.47,.415)*sun+.08*n.y);
 c*=mix(vec3(1.),vec3(.32,.395,.56),night);
 float f=C.a;
 float reflectance=1.;
 if(f<.5){
   c*=.85+.15*smoothstep(0.,1.4,W.y);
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
   float lit=smoothstep(.52,.66,id*.6+.4*suite+.09*night);
   if(f<4.5){
    lit=mix(lit,smoothstep(.39,.7,suite),.58)*(.37+.63*row);
    glass+=vec3(.23,.213,.165)*pow(glare,10.)*skyline;
    glass*=.8+.2*smoothstep(.0,.27,edge.x);
   }
   if(f>4.5&&f<5.5){
     pane*=smoothstep(.1-aa.x,.1+aa.x,edge.x)*smoothstep(.28-aa.y,.28+aa.y,edge.y);
     glass*=.74;
     lit*=.9;
   }
   if(f>5.5){lit=.28+.68*suite;glass*=.54;}
   reflectance=1.-lit*pane*.88;
   vec3 lamp=mix(vec3(1.,.69,.33),vec3(1.,.972,.84),hash(index+17.2));
   float blind=step(.62,column)*smoothstep(.46+id*.36,.57+id*.36,t.y);
   lamp*=.76+.28*t.y+.17*night-.24*blind;
   lamp+=vec3(.18,.12,.065)*smoothstep(.72,.86,t.y)*(1.-blind);
   lamp*=.83+.17*smoothstep(.0,.16,edge.x);
   glass*=mix(vec3(1.),vec3(.23,.32,.52),night);
   vec3 interior=mix(glass,lamp,lit);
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
 gl_FragColor=vec4(c,1.);
}`)
const batches=new Map(),tmp=new T.Object3D(),levels=[]
const cube=new T.BoxGeometry(),pole=new T.CylinderGeometry(1,1,1,7),disc=new T.CylinderGeometry(1,1,1,56)
const ball=new T.SphereGeometry(1,12,8),leaf=new T.IcosahedronGeometry(1,1),shrub=new T.IcosahedronGeometry(1,0)
const canopy=leaf.attributes.position
for(let i=0;i<canopy.count;i++){
 let p=V().fromBufferAttribute(canopy,i)
 p.multiplyScalar(.98+.115*Math.cos(7*p.z+5*p.y+20*p.x))
 canopy.setXYZ(i,...p)
}
function draw(geo,x,y,z,w,h,d,col,finish=0,rot=0,props=[0,0,0,0]){
 let batch=batches.get(geo)
 if(!batch){batch={matrix:[],colors:[],props:[]};batches.set(geo,batch)}
 tmp.position.set(x,y,z);tmp.scale.set(w,h,d)
 if(typeof rot==='number')tmp.rotation.set(0,rot,0);else tmp.quaternion.copy(rot)
 tmp.updateMatrix()
 batch.matrix.push(...tmp.matrix.elements)
 batch.colors.push((col>>16)/255,((col>>8)&255)/255,(col&255)/255,finish)
 batch.props.push(...props)
}
function flush(){
 for(let [geo,b] of batches){
  geo.setAttribute('paint',new T.InstancedBufferAttribute(new Float32Array(b.colors),4))
  geo.setAttribute('props',new T.InstancedBufferAttribute(new Float32Array(b.props),4))
  let m=new T.InstancedMesh(geo,instMat,b.matrix.length/16)
  m.instanceMatrix.array.set(b.matrix);scene.add(m)
  if([leaf,pole,ball,shrub].includes(geo)){
   const low=geo===pole?new T.CylinderGeometry(1,1,1,4,1,true):geo===shrub?new T.OctahedronGeometry():new T.IcosahedronGeometry(1)
   for(let name of ['paint','props'])low.setAttribute(name,geo.attributes[name])
   levels.push({m,geo,low})
  }
 }
 batches.clear()
}
const box=(...a)=>draw(cube,...a),round=(x,y,z,r,h,c,f=0)=>draw(disc,x,y,z,r,h,r,c,f)
function rod(a,b,r,c,f=0){
 let d=b.clone().sub(a),m=a.clone().lerp(b,.5)
 draw(pole,...m,r,d.length(),r,c,f,new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()))
}
const halos=[]
function glow(x,y,z,size,intensity=1){halos.push(x,y,z,size,intensity)}
function lights(){
 let g=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1))
 let data=new T.InstancedInterleavedBuffer(new Float32Array(halos),5)
 g.setAttribute('light',new T.InterleavedBufferAttribute(data,4,0))
 g.setAttribute('gain',new T.InterleavedBufferAttribute(data,1,4));g.instanceCount=halos.length/5
 const m=new T.Mesh(g,glsl(`
 attribute vec4 light;attribute float gain;varying vec2 v;varying float l;
 void main(){v=position.xy*2.;l=gain;vec4 pos=viewMatrix*vec4(light.xyz,1.);
 pos.xy+=position.xy*light.w;pos.z+=.16;gl_Position=projectionMatrix*pos;}`,`
 varying vec2 v;varying float l;uniform float night;
 void main(){float d=length(v);float a=pow(max(1.-d,0.),3.5);
 gl_FragColor=vec4(vec3(1.,.51,.143)*a*l*(1.+.48*night)+vec3(1.,.91,.69)*smoothstep(.125,.01,d)*l,1.);
 }`,{},{transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 m.frustumCulled=false;scene.add(m)
}
const basicVert=`varying vec2 v;varying vec3 w;void main(){v=uv;w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`
const mirror=new T.WebGLRenderTarget(880,520),mirrorVP={value:new T.Matrix4()}
const ripples={value:[v2(-7.4,4.7),v2(-8.8,5.48),v2(9.2,7.3),v2(10.8,6.7)]}
const waterMat=glsl(basicVert,`
 uniform sampler2D mirror,bed;uniform mat4 mirrorVP;uniform float night;
 uniform vec2 ripples[4],viewport;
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
 vec2 shore=texture2D(bed,vec2((p.x+35.5)/64.,(21.5-p.y)/36.)).rg;
 vec3 eye=normalize(cameraPosition-w);
 vec2 axis=normalize(vec2(viewMatrix[0].z,viewMatrix[2].z)+vec2(.00001));
 vec2 wind=vec2(dot(p,vec2(axis.y,-axis.x)),dot(p,axis));
 float swell=noise(p*vec2(.48,1.13)+phase*vec2(.039,.095));
 wind+=phase*vec2(.062,-.073);
 float n=noise(wind*vec2(1.28,7.2)+swell*1.43)+.45*noise(wind*vec2(3.1,17.))-.725;
 float crest=0.;
 for(int i=0;i<4;i++){
  float d=distance(p,ripples[i]);
  float wave=cos(d*19.+float(i)-phase*2.45);
  crest+=smoothstep(.53,1.,wave)*(1.-smoothstep(.38,1.45,d));
 }
 vec4 proj=mirrorVP*vec4(w,1.);
 vec2 uv=proj.xy/proj.w*.5+.5;
 uv+=vec2(.0037*n,.017*n+.004*(swell-.5)+.003*crest);
 vec3 r=texture2D(mirror,uv).rgb;
 float l=dot(r,vec3(.25,.6,.15));
 float depth=.14+.28*noise(p*.19)+.69*shore.r+.074*swell+.061*n;
 vec3 resin=mix(vec3(.007,.216,.219),vec3(.073,.667,.575),depth);
 if(snow>.5)resin=mix(vec3(.04,.222,.282),vec3(.43,.701,.728),depth);
 resin*=mix(vec3(1.),vec3(.24,.43,.61),night);
 resin*=1.-.48*shadeAt(w,vec3(0.,1.,0.));
 float fres=pow(1.-abs(eye.y),2.);
 float sparkle=smoothstep(.39,.89,l);
 vec3 c=mix(resin,r,.09+.46*fres+.29*l);
 c+=vec3(.37,.226,.091)*(sparkle*(.51+.79*night)+shore.g*(.4+.53*night))*(.96+n);
 c+=vec3(.28,.39,.36)*crest+.093*n;
 c+=vec3(.58,.58,.49)*smoothstep(.5,.705,n)*swell*(1.-night*.5);
 if(overlay>.5){
  c=(c-.37)*1.065+.37;
  c*=1.04-.32*dot(screenUV-.5,screenUV-.5);
  c+=(hash(screenUV*358.)-.5)*.016;
 }
 // A reserved alpha value identifies unobstructed water even with multisampling.
 gl_FragColor=vec4(c,overlay>.5?1.:244./255.);
 }`,{mirror:{value:mirror.texture},mirrorVP,bed:{value:null},ripples,
 viewport:{value:v2(1,1)},sceneColor:{value:null},overlay:{value:0},phase:{value:0}})
// Reuse the frozen frame, its water mask and its reflection while the camera is at rest.
const surface=new T.Scene()
function waveFrame(){
 if(!surface.children.length)surface.add(new T.Mesh(water.geometry,waterMat))
 const u=waterMat.uniforms
 u.sceneColor.value=still.texture;u.overlay.value=1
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
 wall=mix(wall,wall*vec3(.42,.54,.81),night);
 wall=mix(wall,wall*vec3(.68,.99,1.43)+vec3(.025,.046,.078)*(1.-night*.6),snow);
 vec3 c=wall*(1.-min(1.,color.a*255./244.))+color.rgb+glow;
 c=(c-.37)*1.065+.37;
 c*=1.04-.32*dot(v-.5,v-.5);
 c+=(hash(v*358.)-.5)*.016;
 gl_FragColor=vec4(c,1.);
 }`,{tex:{value:null},depthMap:{value:null},hasDepth:{value:supportsDepth?1:0},px:{value:v2(1,1)},quality:{value:1},focus:{value:100}})
screen.add(new T.Mesh(new T.PlaneGeometry(2,2),post))
function display(dist,fast){
 fast=fast||reduced
 const buf=fast?moving:still
 for(let {m,low} of levels)m.geometry=low
 mirrorCam.copy(camera);mirrorCam.position.y*=-1
 let dir=camera.getWorldDirection(V());dir.y*=-1
 mirrorCam.lookAt(mirrorCam.position.clone().add(dir))
 mirrorCam.updateMatrixWorld();mirrorVP.value.multiplyMatrices(mirrorCam.projectionMatrix,mirrorCam.matrixWorldInverse)
 floorMesh.visible=water.visible=false
 castShadows()
 renderer.setRenderTarget(mirror);renderer.render(scene,mirrorCam)
 if(!fast)for(let {m,geo} of levels)m.geometry=geo
 floorMesh.visible=water.visible=true
 renderer.setRenderTarget(buf);renderer.render(scene,camera)
 let u=post.uniforms;u.tex.value=buf.texture;u.depthMap.value=buf.depthTexture||buf.texture
 u.quality.value=fast?0:1;u.focus.value=dist;u.px.value.set(1/buf.width,1/buf.height)
 renderer.setRenderTarget(null);renderer.render(screen,ortho)
}
