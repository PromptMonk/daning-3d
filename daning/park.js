const gold=0xffd487,ivory=0xffefd0,white=0xfff8e7,brown=0x5c4931,brass=0xac7a3d
const tex=document.createElement('canvas'),scale=20
tex.width=144*scale;tex.height=102*scale
const ctx=tex.getContext('2d',{willReadFrequently:true})
ctx.scale(scale,scale);ctx.translate(72,58)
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
function inStroke(p,w,x,z){ctx.lineWidth=w;return ctx.isPointInStroke(p,(x+72)*scale,(z+58)*scale)}
function inPath(p,x,z){return ctx.isPointInPath(p,(x+72)*scale,(z+58)*scale)}
rect(0,-7,144,102,'#b1a18a')
rect(-5,6,77,51,'#829047')
rect(-5,16,90,32,'#829047')
rect(-28,-18,27,19,'#768746')
for(let i=0;i<2500;i++){
 const x=rng()*80-44,z=rng()*47-16
 ellipse(x,z,rng()*2.7,rng()*1.5,choose(['#aabe531c','#39512513','#bdc85c1b']))
}
function street(x,z,len,angle,lanes=4){
 ctx.save();ctx.translate(x,z);ctx.rotate(angle)
 let w=lanes*.99+.54
 rect(0,0,len,w+1.3,'#c7bbaa')
 rect(0,0,len,w+.18,'#fcdda1');rect(0,0,len,w,'#46464a')
 for(let i=0;i<=lanes;i++){
  let y=i*.99-lanes*.495
  if(i===lanes/2){rect(0,y-.055,len,.04,'#ffdb6a');rect(0,y+.055,len,.04,'#ffdb6a')}
  else for(let t=-len/2;t<len/2;t+=1.45)rect(t,y,i===0||i===lanes?2:.79,.065,'#eee8dd')
 }
 for(let i=-.5*len+10;i<len*.5-2;i+=28){
  for(let j=-w/2+.33;j<w/2-.2;j+=.29)rect(i,j,1.12,.15,'#ddd8d0')
 }
 ctx.restore()
 const cs=Math.cos(angle),sn=Math.sin(angle)
 for(let lane=0;lane<lanes;lane++){
  let side=(lane+.5-lanes/2)*.99
  for(let pos=-len*.5+3;pos<len*.5-1;pos+=2.7+rng()*8.4){
   let X=x+cs*pos-sn*side,Z=z+sn*pos+cs*side,c=choose([ivory,0xe8ded4,0x8c918b,0xa94736,0x343440,0x363d4e])
   if(angle&&(Z< -34||Z>32))continue
   shade(X,Z,.84,.48);box(X,.165,Z,1.03,.25,.46,c,0,-angle)
   box(X,.335,Z,.62,.16,.42,0x3a4047,0,-angle);box(X,.423,Z,.44,.04,.4,c,0,-angle)
   for(let e of [-1,1])for(let a of [-1,1]){
    let dx=e*.515,dz=a*.15
    box(X+cs*dx-sn*dz,.2,Z+sn*dx+cs*dz,.025,.06,.105,side*e>0?white:0xff6733,1,-angle)
   }
  }
 }
}
street(0,-37.5,144,0,6);street(0,36,144,0,4)
ctx.save();ctx.beginPath();ctx.rect(-72,-37.5,144,73.5);ctx.clip()
street(-48,-7,102,PI/2,6);street(51,-7,102,PI/2)
ctx.restore()
for(let x of [-48,51]){
 for(let [z,d] of [[-37.5,6.48],[36,4.5]]){
  rect(x,z,x<0?7.83:5.85,d,'#46464a')
 }
}
const lampSites=[]
function lamp(x,z,h=.98){
 lampSites.push([x,z,h])
 draw(pole,x,h/2,z,.032,h,.032,0x4d3923)
 draw(pole,x,.13,z,.074,.26,.074,brass)
 draw(ball,x,h,z,.094,.12,.094,0xfff9df,1)
 glow(x,h,z,1.78,.96)
 ellipse(x,z,.37,.37,'#ffe3a04d')
}
for(let i=-68;i<70;i+=3.55){
 for(let z of [32.94,39.04,-33.55,-41.45])if(Math.abs(i+48)>3.5&&Math.abs(i-51)>2.6)lamp(i,z,1.52)
}
for(let i=-32;i<33;i+=3.8){lamp(-44,i,1.6);lamp(48,i,1.6)}
const lake=curve([[-35,4],[-32,-2],[-22,-4],[-18,-9],[-14,-13.2],[-6,-13.8],[3,-13],[11,-10],[15,-5],[24,-3],[28,1],[27,5],[16,8],[12,14],[3,19],[-8,21],[-18,18],[-25,16],[-33,12]],true)
const edge=pathOf(lake)
const walks=[]
function walk(list,width=1.3){
 let p=pathOf(curve(list))
 line(p,width+.29,'#5d672c');line(p,width+.13,'#fff1cf');line(p,width,'#c7ac89')
 walks.push([p,width])
}
walk([[-43,-26],[-37,-18],[-38,-7],[-33,-2]])
walk([[-42,8],[-38,19],[-30,21],[-22,20],[-17,23],[-6,27],[4,26],[19,16],[22,10],[37,7],[42,3]])
walk([[-19,31],[-17,23],[-17,19]])
walk([[4,26],[9,30],[12,32]])
walk([[35,-3],[33,2],[33,12],[26,19],[26,25],[35,32]])
walk([[15,32],[25,26],[42,23],[46,16]])
walk([[-35,31],[-38,17],[-41,6],[-39,-6]])
walk([[-29,-23],[-26,-13],[-15,-11],[-7,-16],[6,-16],[16,-13],[27,-8]])
ellipse(-31.7,7,6.6,10,'#f5dfb7',-.18)
ellipse(-32.4,7,5.53,8,'#f9eaca',-.22)
line(edge,2.65,'#dac298');line(edge,1.85,'#d9cfad');line(edge,.62,'#958463')
ctx.fillStyle='#126964';ctx.fill(edge)
const shape=new T.Shape(lake.getPoints(360).map(p=>v2(p.x,-p.z)))
const water=new T.Mesh(new T.ShapeGeometry(shape).rotateX(-PI/2).translate(0,.072,0),waterMat)
scene.add(water)
function island(x,z,w,d){
 draw(ball,x,.045,z,w,.59,d,0x677334)
 for(let i=0;i<30;i++){
 let a=rng()*TAU,r=.84*Math.sqrt(rng())
 tree(x+w*Math.cos(a)*r,z+d*Math.sin(a)*r,.4+rng()*.48,.4)
 }
}
function tree(x,z,s,y=0){
 if(y===0&&z>16&&z<24&&x> -34&&x< -21){
  for(let [cx,cz] of [[-30,19.5],[-25,20.8]]){
   if(Math.hypot(x-cx,z-cz)<2.3+s*.62)z=Math.max(23.9,z+2.1)
  }
 }
 const palette=[0x576924,0x849234,0x536823,0x394f21,0x465c26,0x606e1e,0x304c24,0x364821,0x92942d]
 const c=choose(palette)
 if(y===0){shade(x+.36*s,z-.23*s,1.64*s,1.06*s,.83)}
 draw(pole,x,.55*s+y,z,.081*s,1.12*s,.081*s,0x694a2f)
 draw(leaf,x,1.31*s+y,z,.69*s,.94*s,.68*s,c,3,rng()*6)
 for(let j=0;j<4;j++){
  let a=j*1.57+rng()*.75,r=(.42+rng()*.23)*s
  draw(leaf,x+Math.cos(a)*s*.43,(1+rng()*.58)*s+y,z+Math.sin(a)*s*.43,r,r*1.06,r,j===0?choose(palette):c,3,a)
 }
}
island(-16,4,3.23,2.1)
island(21,2.5,2.28,1.12)
const bank=lake.getSpacedPoints(340)
for(let i=0;i<340;i++){
 const p=bank[i],a=bank[(i+1)%340].clone().sub(p).normalize(),nx=a.z,nz=-a.x
 const nearBridge=Math.abs(p.z+8)<1.9
 if(i%5===0&&!nearBridge&&p.x>-31)lamp(p.x+nx*.43,p.z+nz*.43,.87)
 if(i%3===0&&(p.z>-.5||p.x<-18)&&p.x>-30){
 let x=p.x+nx*2.1,z=p.z+nz*2.1
 if(z>17&&x>-16&&x<13)continue
 tree(x,z,.52+rng()*.57)
 }
}
for(let i=0;i<1300;i++){
 let x=rng()*83-43,z=rng()*46-15
 if(inPath(edge,x,z)||inStroke(edge,5,x,z)||walks.some(([p,w])=>inStroke(p,w+1.5,x,z)))continue
 if((x<-29&&z>-5&&z<17)||(x>30&&z<4)||(x>-19&&x<13&&z>16)||(x>-12&&z<-10))continue
 if((z>17&&x<-22)||(z<0&&x<-32))tree(x,z,.61+rng()*1.18)
 else if(rng()<.82)tree(x,z,.48+rng()*.86)
}
for(let i=-70;i<72;i+=1.42){
 if(Math.abs(i+48)<3.8||Math.abs(i-51)<3){
  continue
 }
 tree(i,40.85,.56+rng()*.58)
 if(i< -16||i>11)tree(i,31.68,.51+rng()*.59)
 tree(i,-42.2,.55+rng()*.5)
}
for(let z=-33;z<32;z+=1.62){tree(-43,z,.85+rng()*.41);tree(46.6,z,.66+rng()*.75)}
// Ribbons of tulips on the open lawn.
for(let j=0;j<4;j++){
 let color=[0xd95832,0xffcb62,0xf3c4ac,0xbc424f][j]
 for(let i=0;i<215;i++){
  let x=-14.8+25*i/215,z=22.4+.63*j-.024*(x+6)*(x+6)
  if(inStroke(edge,3.4,x,z)||walks.some(([p,w])=>inStroke(p,w+1.48,x,z)))continue
  for(let k=0;k<3;k++)draw(shrub,x+rng()*.2,.21+rng()*.12,z+k*.147,.095,.163,.096,color,0,rng(),[0,0,0,-2])
 }
}
for(let i=0;i<25;i++){
 let x=-25+rng()*24,z=18+rng()*10
 if(!inPath(edge,x,z)&&!inStroke(edge,4,x,z)&&x<-17)tree(x,z,.52+rng()*.73)
}
for(let z=2;z<13;z+=1.83){
 let x=-35.8+Math.cos(z)*.58
 draw(pole,x,.42,z,.035,.85,.035,brown)
 draw(newCone(),x,.93,z,.64,.32,.64,choose([ivory,0xe8a75a]),0)
}
function newCone(){return newCone.geom??=new T.ConeGeometry(1,1,10)}
// Encoded once on demand. Red is snow coverage, green is lamp falloff,
// blue is contact shade. Coordinates match the diffuse ground map.
function winterMap(){
 const layer=document.createElement('canvas')
 layer.width=layer.height=1024
 const a=layer.getContext('2d')
 a.scale(1024/144,1024/102);a.translate(72,58)
 a.fillStyle='#ff0000';a.fillRect(-72,-58,144,102)
 a.lineCap='round';a.lineJoin='round'
 for(let [p,width] of [...walks,[edge,1.8]]){
  a.strokeStyle='#aa0000';a.lineWidth=width;a.stroke(p)
  a.strokeStyle='#600000';a.lineWidth=width*.69;a.stroke(p)
 }
 function cleared(x,z,angle,len,lanes){
  a.save();a.translate(x,z);a.rotate(angle)
  const w=lanes*.99
  a.fillStyle='#460000';a.fillRect(-len/2,-w/2-.22,len,w+.44)
  a.fillStyle='#240000';a.fillRect(-len/2,-w/2,len,w)
  a.fillStyle='#040000'
  for(let lane=0;lane<lanes;lane++)for(let k of [-1,1])
   a.fillRect(-len/2,(lane+.5-lanes/2)*.99+k*.19-.089,len,.178)
  a.restore()
 }
 cleared(-48,-.75,PI/2,73.5,6);cleared(51,-.75,PI/2,73.5,4)
 cleared(0,-37.5,0,144,6);cleared(0,36,0,144,4)
 a.globalCompositeOperation='lighter'
 function patch(x,z,r,c){
  const g=a.createRadialGradient(x,z,0,x,z,r)
  g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)')
  a.fillStyle=g;a.fillRect(x-r,z-r,r*2,r*2)
 }
 for(let [x,z,h] of lampSites)patch(x,z,h*1.54,'#00ff00')
 for(let [x,z,s] of [[-2,25.36,1.09],[-.63,25.39,.73]]){
  patch(x+.18,z-.05,s,'#0000ff')
 }
 for(let i=0;i<14;i++){
  const x=-.18+i*.33,z=25.22+Math.sin(i*.44)*.32+.085*i+.093*(i%2)
  a.fillStyle='#000086'
  a.beginPath();a.ellipse(x,z,.156,.086,.08+.24*Math.cos(i*.44),0,TAU);a.fill()
 }
 return new T.CanvasTexture(layer)
}
function board(){
 const map=new T.CanvasTexture(tex);map.anisotropy=4
 const mat=glsl(basicVert,`varying vec2 v;uniform sampler2D map,blanket;uniform float night;
 ${code}
 void main(){
 vec3 c=texture2D(map,v).rgb;
 c+=.034*(hash(floor(v*vec2(1680.,980.)))-.5);
 if(snow>.5){
  vec3 mask=texture2D(blanket,v).rgb;
  vec2 p=v*vec2(144.,102.);
  float rough=noise(p*1.6)*.64+.36*noise(p*7.);
  float shade=smoothstep(.18,.55,c.g);
  vec3 fresh=powder(.47+.22*rough+.12*noise(p*.43),rough);
  fresh*=(.6+.4*shade)*(1.-mask.b*.54);
  vec3 wet=vec3(.68,.78,.92)*c.g*mix(1.,.48,night);
  c=mix(wet,fresh,clamp(mask.r+.13*(rough-.5),0.,1.));
  c+=vec3(.32,.15,.019)*mask.g*(.74+night);
 }else c*=mix(vec3(1.,.97,.916),vec3(.27,.32,.42),night);
 gl_FragColor=vec4(c,1.);
 }`,{map:{value:map},blanket:{value:null}})
 let m=new T.Mesh(new T.PlaneGeometry(144,102).rotateX(-PI/2),mat);m.position.z=-7;scene.add(m)
 box(0,-2.55,-7,144,4.94,102,0x433835)
 box(0,-.13,-7,144.08,.23,102.08,0xbb9358,2)
 box(0,-.3,-7,144.1,.055,102.1,0xffde93,1)
 box(0,-4.95,-7,143.88,.15,101.9,0xffbe60,1)
 box(0,-5.3,-7,142,.57,100,0x2c2721)
 return m
}
