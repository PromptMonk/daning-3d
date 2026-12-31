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
const glsl=(vertexShader,fragmentShader,uniforms={},args={})=>new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:{night,snow,...uniforms},...args})
const code=`
uniform float snow;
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
   c*=.41+.33*max(0.,n.y)+.71*grain+.12*Q.y;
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
   float glare=.5+.5*sin(11.*v.x+W.x*.38+W.z*.33+P.w);
   vec3 glass=mix(vec3(.18,.214,.255),vec3(.56,.64,.69),column*.39+.5*glare);
   glass*=.78+id*.36;
   float lit=smoothstep(.49,.67,id+.12*column+.06*night);
   if(f<4.5){
    float row=hash(vec2(index.y,P.w));
    lit*=.44+.56*row;
    glass=mix(glass,vec3(.39,.375,.36),.29);
   }
   if(f>4.5&&f<5.5){
     pane*=smoothstep(.1-aa.x,.1+aa.x,edge.x)*smoothstep(.28-aa.y,.28+aa.y,edge.y);
     glass*=.74;
     lit*=.9;
   }
   if(f>5.5){lit=.38+.62*id;glass*=.5;}
   vec3 lamp=mix(vec3(1.,.69,.33),vec3(1.,.972,.84),hash(index+17.2));
   lamp*=.78+.24*t.y+.19*night;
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
const waterMat=glsl(basicVert,`
 uniform sampler2D mirror;uniform mat4 mirrorVP;uniform float night;
 varying vec3 w;
 ${code}
 void main(){
 vec2 p=w.xz;
 float n=noise(p*vec2(1.6,9.7))+.49*noise(p*vec2(4.1,22.))-.735;
 float h=noise(p*vec2(.44,1.25));
 vec4 proj=mirrorVP*vec4(w,1.);
 vec2 uv=proj.xy/proj.w*.5+.5;
 uv+=vec2(n*.005,n*.021+.007*(h-.5));
 vec3 r=texture2D(mirror,uv).rgb;
 float l=dot(r,vec3(.25,.6,.15));
 vec3 resin=mix(vec3(.008,.245,.208),vec3(.015,.615,.566),.29+.54*noise(p*.24)+.1*h+.14*n);
 if(snow>.5)resin=mix(vec3(.049,.238,.302),vec3(.24,.54,.608),.22+.52*noise(p*.19)+.13*n);
 resin*=mix(vec3(1.),vec3(.29,.49,.68),night);
 float fres=pow(1.-abs(normalize(cameraPosition-w).y),2.);
 vec3 c=mix(resin,r,.08+.33*fres+.22*l);
 c+=vec3(.26,.187,.10)*smoothstep(.55,.95,l)+.079*n;
 c+=vec3(.49,.53,.48)*smoothstep(.5,.72,n)*h;
 gl_FragColor=vec4(c,1.);
 }`,{mirror:{value:mirror.texture},mirrorVP})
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
 vec3 c=wall*(1.-color.a)+color.rgb+glow;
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
 renderer.setRenderTarget(mirror);renderer.render(scene,mirrorCam)
 if(!fast)for(let {m,geo} of levels)m.geometry=geo
 floorMesh.visible=water.visible=true
 renderer.setRenderTarget(buf);renderer.render(scene,camera)
 let u=post.uniforms;u.tex.value=buf.texture;u.depthMap.value=buf.depthTexture||buf.texture
 u.quality.value=fast?0:1;u.focus.value=dist;u.px.value.set(1/buf.width,1/buf.height)
 renderer.setRenderTarget(null);renderer.render(screen,ortho)
}
