function facade(x,y,z,w,h,d,kind=4,angle=0,cols=9,rows=12,c=ivory){
 box(x,y,z,w,h,d,c,kind,angle,[cols,rows,Math.round(cols*d/w),rng()*73])
}
// Local coordinates keep ledges, balconies and trim aligned with each facade.
function detailAt(x,z,a){
 const cs=Math.cos(a),sn=Math.sin(a)
 return (u,y,v,w,h,d,c,f=0)=>box(x+u*cs+v*sn,y,z-u*sn+v*cs,w,h,d,c,f,a)
}
function archWay(){
 // Cut through the wall for the three vaulted openings.
 let profile=new T.Shape()
 profile.moveTo(-17,0);profile.lineTo(-17,.64)
 for(let x of [-11,-2,7]){
  profile.lineTo(x-4.5,.64)
  profile.quadraticCurveTo(x,3.04,x+4.5,.64)
 }
 profile.lineTo(14,.64);profile.lineTo(14,0)
 for(let x of [7,-2,-11]){
  profile.lineTo(x+3.44,0);profile.lineTo(x+3.44,.16)
  profile.bezierCurveTo(x+3.44,1.86,x-3.44,1.86,x-3.44,.16)
  profile.lineTo(x-3.44,0)
 }
 profile.closePath()
 let arch=new T.ExtrudeGeometry(profile,{depth:1.38,bevelEnabled:false,curveSegments:22})
 draw(arch,0,0,-8.69,1,1,1,0xdecbab)
 for(let x of [-11,-2,7]){
  for(let s of [-1,1]){
   let prev
   for(let i=0;i<=20;i++){
    let u=i/10-1,y=.64+1.2*(1-u*u),p=V(x+4.5*u,y,-8+s*.64)
    if(i%2===0){
     box(p.x,y+.28,p.z,.113,.64,.115,white)
     box(p.x,y+.61,p.z,.146,.07,.14,ivory)
     if(i%10===0)lampAt(p.x,y+.67,p.z)
    }
    if(prev){
     rod(prev,p,.065,gold,1)
     rod(prev.clone().add(V(0,.47,0)),p.clone().add(V(0,.47,0)),.055,white)
     rod(prev.clone().add(V(0,.22,0)),p.clone().add(V(0,.22,0)),.034,ivory)
    }
    prev=p
   }
  }
  glow(x,.28,-7.4,4.2,.58)
 }
}
function lampAt(x,y,z){draw(ball,x,y,z,.09,.11,.09,white,1);glow(x,y,z,1.97,.86)}
archWay()
for(let [x,sign] of [[-17,-1],[14,1]]){
 for(let i=0;i<7;i++){
  let h=.64-i*.083
  box(x+sign*(i+.5)*.365,h/2,-8,.37,h,1.39,0xe1d1b9)
  for(let z of [-8.65,-7.35])box(x+sign*(i+.5)*.365,h,z,.37,.072,.07,gold,1)
 }
 lamp(x+sign*2.3,-7.12)
}
function circus(x,z){
 ellipse(x,z,10,9.7,'#b8aa97');shade(x,z,10,9)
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
 let m=glsl(`attribute vec3 color;varying vec3 C,W,N;void main(){C=color;W=position;N=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,`
 varying vec3 C,W,N;uniform float night;
 ${code}
 void main(){
 vec3 n=normalize(N);vec3 r=reflect(normalize(W-cameraPosition),n);
 float h=sin(10.*r.x+3.*r.z)*.5+.5;
 float l=pow(max(0.,dot(r,normalize(vec3(-.64,.76,.25)))),7.);
 vec3 c=C*(.43+.43*h+.14*max(0.,n.y))+.56*l*vec3(1.,1.,.8);
 c*=mix(vec3(1.),vec3(.76,.68,.64),night);
 c+=vec3(.48,.25,.083)*night*pow(1.-clamp((W.y-4.)/6.,0.,1.),2.);
 c+=pow(max(0.,dot(r,normalize(vec3(.71,.34,.47)))),30.)*vec3(.81,.65,.43);
 c+=vec3(.34,.22,.12)*pow(1.-clamp((W.y-4.)/3.,0.,1.),2.);
 if(snow>.5){
  float flake=noise(W.xz*2.4);
  float cap=smoothstep(8.77,9.58,W.y+.68*(flake-.5)+.57*sin(W.x*2.+W.z*.68));
  c=mix(c,powder(.63-.07*(W.x-6.),flake),cap);
 }
 gl_FragColor=vec4(c,1.);
 }`,{},{side:T.DoubleSide})
 scene.add(new T.Mesh(geo,m))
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
 entry.position.set(x,2.96,z+8.18);scene.add(entry)
 for(let dx of [-2.76,-1.8,1.8,2.76])draw(pole,x+dx,1.53,z+7.92,.086,2.2,.086,ivory)
}
circus(6,-23.6)
function tower(x,z,a){
 const w=7.9,d=6.7,base=5.4,h=24.1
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
 let x=32,z=-20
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
 for(let [X,Z,a] of [[22,-24,.31],[36,-28,-.39]]){
  facade(X,2.69,Z,9.54,5.38,8.49,6,a,16,5)
  tower(X,Z,a)
 }
}
mall()
function cityBlock(x,z,w,d,h,style,r=0){
 let c=choose([ivory,0xeddeca,0xe0c9aa,0xf8f2e4,0xe3d7c5])
 shade(x,z,w*1.25,d*1.3,.8)
 ctx.save();ctx.translate(x,z);ctx.rotate(-r)
 let footprint=new Path2D()
 footprint.rect(-w/2,-d/2,w,d)
 ctx.shadowBlur=23;ctx.shadowOffsetX=h*4;ctx.shadowOffsetY=-h*3;ctx.shadowColor='#36241792';ctx.fillStyle='#61594f';ctx.fill(footprint);ctx.restore()
 const add=detailAt(x,z,r),floors=Math.max(3,Math.round(h*(style===5?1.24:1.11)))
 const variant=Math.abs(Math.floor(x*8+z*13))%3
 facade(x,h*.5,z,w,h,d,style,r,Math.round(w*(style===5?1.72:2.34)),floors,c)
 add(0,h+.064,0,w+.18,.16,d+.18,ivory)
 add(0,h+.17,0,w-.21,.091,d-.21,0x797266)
 const top=h+.217
 const roofH=.38+variant*.27
 add(-w*.14,top+roofH/2,-d*.1,w*.44,roofH,d*.49,0xb7a893)
 add(-w*.14,top+roofH,-d*.1,w*.47,.108,d*.52,0xece2ce)
 for(let i=0;i<3;i++){
  add(w*.255,top+.115,(i-1)*.79,.86,.23,.67,0xd1c4b2)
  add(w*.255,top+.239,(i-1)*.79,.58,.04,.46,0x444f4d)
 }
 if(style===4){
  if(variant===2){
   add(0,top+.49,0,w*.91,.98,d*.89,0x405359)
   for(let j=0;j<=3;j++)add(0,top+.26+j*.232,0,w*.93,.077,d*.92,j===3?white:brass,j===3?1:2)
   add(0,top+1.1,0,w*.72,.22,d*.66,0xa39b8c)
  }
  for(let k=-2;k<=2;k++)add(w*k*.244,h*.5,0,.114,h,d+.25,k===0&&variant===1?gold:ivory,k===0&&variant===1?1:0)
  for(let j=3;j<floors;j+=4)add(0,h*j/floors,0,w+.17,.13,d+.17,0xcbb693)
 }else if(style===5){
  for(let side of [-1,1]){
   let u=side*w*.316
   add(u,h*.5,d*.5+.03,w*.246,h,.078,0x524637)
   for(let j=1;j<floors;j++){
    const level=h*j/floors
    add(u,level,d*.5+.197,w*.272,.084,.47,ivory)
    add(u,level+.185,d*.5+.401,w*.257,.272,.05,0x607272)
    add(u,level+.334,d*.5+.401,w*.265,.049,.071,0xe7c99a)
    add(u,level+.326,d*.5+.081,w*.186,.43,.038,(j+variant)%4===0?gold:0x45545a,(j+variant)%4===0?1:0)
   }
   add(side*w*.47,h*.5,0,.224,h,d+.12,c)
  }
 }else{
  for(let j=1;j<floors;j++)add(0,h*j/floors,0,w+.094,.084,d+.098,0xb59a75,2)
  for(let k=-2;k<=2;k++)add(w*k*.241,h*.5,d*.5+.038,.137,h,.17,ivory)
  add(0,top,0,w+.15,.128,d+.17,0xcaa46f,2)
  add(0,top+.095,d*.5,.74*w,.17,.14,0x557135)
 }
 add(0,h-.148,0,w+.11,.105,d+.11,gold,1)
 add(0,1.06,d*.5+.31,w*.68,.132,.8,0x745335,2)
 add(0,1.01,d*.5+.724,w*.69,.061,.07,0xffcd7d,1)
 for(let k of [-1,1])add(k*w*.287,.49,d*.5+.57,.077,.98,.079,ivory)
 if(style===6||h>11)glow(x,1,z+d/2,2.86,.67)
}
// The background blocks are intentionally compressed in depth.
for(let i=-67;i<70;i+=6.85){
 for(let j of [-54,-46]){
  let h=(j===-54?8:3)+rng()*(j===-54?10:7)
  if(i>-9&&i<12)h*=.56
  cityBlock(i,j,3.5+rng()*2,3.91,h,choose([4,5]),.09)
 }
}
for(let i=-39;i<-11;i+=6.4){
 cityBlock(i,-29,5.03,5.45,6.4+rng()*12,4,.13)
 cityBlock(i,-21,5.71,4.8,2.57+rng()*4,6,.08)
 for(let j=0;j<5;j++)tree(i+rng()*5,-17+rng(),.91+rng()*.56)
}
for(let x of [-67,-57,57,66]){
 for(let z=-30;z<=30;z+=7.81){
  let h=z>2?2.65+rng()*5:5+rng()*10
  cityBlock(x,z,5+rng(),4.4,h,5)
  for(let dx of [-1,0,1])tree(x+dx*2.8,z+3,.7+rng()*.51)
 }
}
for(let i=0;i<6;i++)cityBlock(40+i%2*4,5+Math.floor(i/2)*6,3.34,4.4,2.78+rng()*2.46,6)
for(let i=-39;i<43;i+=1.56){
 if(i>14&&i<28)continue
 const s=.61+rng()*.58
 if(Math.abs(i-6)>3.25)tree(i,-15.23+Math.cos(i)*.48,s)
 else tree(i-3.2,-31.84,.76*s)
}
for(let i=-6;i<16;i+=2.4)lamp(i,-14.47)
for(let i=0;i<6;i++)tree(-8.56+i*.84,-18.65,.78+rng()*.68)
// Pavilion next to the beach
for(let [x,z] of [[-30,19.5],[-25,20.8]]){
 round(x,.19,z,2,.36,ivory)
 for(let i=0;i<8;i++){
  let a=i*PI/4
  draw(pole,x+Math.cos(a)*1.56,1.46,z+Math.sin(a)*1.56,.09,2.26,.09,ivory)
 }
 round(x,2.63,z,2.05,.21,ivory)
 round(x,2.49,z,1.91,.09,gold,1)
 draw(newCone(),x,3.32,z,2.19,1.24,2.19,0xb78a58,2)
 glow(x,1.68,z,3.1,.84)
}
// Entrance gardens, promenade furniture and miniature figures.
for(let [x,z] of [[-6,-21],[-7,-27],[15,-20],[17,-29],[11,-31],[22,-5],[30,-4],[40,-6],[38,-2],[-10,-25],[-34,-16]]){
 ellipse(x,z,2.3,1.64,'#e8d9be');ellipse(x,z,2.15,1.54,'#657936')
 for(let i=0;i<8;i++)tree(x+rng()*2.6-1.3,z+rng()*1.56-.78,.42+rng()*.86)
}
const shoreVisitors=[]
for(let i=0;i<340;i++){
 let p=bank[i],a=bank[(i+1)%340].clone().sub(p).normalize()
 const x=p.x+a.z*.82,z=p.z-a.x*.82
 if(Math.abs(z+8)<1.54||x< -31)continue
 if(i%18===3){
  let ang=Math.atan2(-a.z,a.x)
  box(x,.16,z,.93,.08,.23,0x94693d,0,ang)
  box(x+.104*a.z,.27,z-.104*a.x,.93,.18,.04,0xb67d43,0,ang)
  for(let side of [-.36,.36])box(x+side*a.x,.078,z+side*a.z,.078,.15,.22,0x514639,0,ang)
 }
 if(i%19===0||i%23===7){
  shoreVisitors.push({x:p.x+a.z*.62,z:p.z-a.x*.62,yaw:Math.atan2(a.x,-a.z),
   coat:choose([ivory,0xbf582b,0xfae0be,0x567178,0x7a4031])})
 }
}
for(let i=0;i<180;i++){
 let x=rng()*29-17,z=28+.031*x*x+rng()*1.3
 if(z>31||walks.some(([p,w])=>inStroke(p,w+.88,x,z)))continue
 let s=.15+rng()*.34
 shade(x,z,s*1.5);draw(leaf,x,.26,z,s,s*.93,s,choose([0x70822e,0x696022,0x416024]),3)
}
const roads=new T.Group()
for(let [x,z,w,d] of [[0,-37.5,144,6.42],[-48,-.7,6.43,73.4]]){
 const a=new T.Mesh(new T.PlaneGeometry(w,d).rotateX(-PI/2),
   new T.MeshBasicMaterial({color:0xc9903b,transparent:true,opacity:.33,depthWrite:false}))
 a.position.set(x,.03,z);roads.add(a)
 for(let k of [-1,1]){
  let stripe=new T.Mesh(new T.PlaneGeometry(w>d?w:.115,w>d?.115:d).rotateX(-PI/2),new T.MeshBasicMaterial({color:0xffcd7a}))
  stripe.position.set(w>d?x:x+k*w/2,.04,w>d?z+k*d/2:z);roads.add(stripe)
 }
}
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
snowman(-2,25.36,1.09)
snowman(-.63,25.39,.73)
// Two groves frame the central flower meadow.
for(const [x,z,s] of [[-14,28.35,1.34],[-12.35,29.42,1.13],[-10.39,29.38,1.49],[-8.57,30.27,1.02],[3,29.24,1.16],[4.53,30.16,1.4],[6,31,1.03],[11,26.26,1.61],[12.64,27.24,1.25],[14.42,26.63,1.18]])tree(x,z,s)
const floorMesh=board()
flush();lights()
