// Children share the pedestrian clock, depth buffer and instanced actor pass.
// Meadow coordinates are right (-Z), up, and towards the camera (+X).
function createMeadow({batch,put,pose,contact}){
 const {sin,cos,hypot,sqrt,atan2}=Math
 const mix=(a,b,u)=>a+(b-a)*u
 const pulse=(t,a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t))
 const positions=[]
 let cx,cz,seasonIndex
 function at(u,v,yaw=0,h=0,roll=0,tilt=0){
  pose(cx+v,h,cz-u,PI/2+yaw,1,roll,tilt)
 }
 function world(u,v,yaw,[x,y,z]){
  return [u+x*cos(yaw)+z*sin(yaw),y,v-x*sin(yaw)+z*cos(yaw)]
 }
 // These small batches change costume colours and prop counts independently
 // of the much larger, mostly constant traffic and pedestrian batches.
 const pool=(geometry,count)=>batch(geometry,count,undefined,true)
 const spheres=pool(new T.SphereGeometry(1,10,7),224)
 const bars=pool(new T.CylinderGeometry(1,1,1,7),208)
 const cubes=pool(new T.BoxGeometry(),72)
 function shape(points,count){
  const profile=new T.Shape(points.map(([x,y])=>v2(x,y)))
  return pool(new T.ShapeGeometry(profile),count)
 }
 const panel=shape([[0,0],[1,0],[0,1]],24)
 const maple=shape([[0,-.59],[-.08,-.32],[-.47,-.2],[-.35,-.1],[-.57,.1],[-.34,.08],
  [-.34,.32],[-.14,.15],[0,.58],[.14,.15],[.34,.32],[.34,.08],[.57,.1],[.35,-.1],[.47,-.2],[.08,-.32]],96)
 const sphere=(c,x,y,z,a,b=a,d=a,tilt=0)=>put(spheres,c,x,y,z,a,b,d,0,tilt)
 const box=(c,x,y,z,a,b,d,tilt=0)=>put(cubes,c,x,y,z,a,b,d,0,tilt)
 function rod(c,[x,y,z],[u,v,w],r){
  const a=u-x,b=v-y,d=w-z
  put(bars,c,(x+u)/2,(y+v)/2,(z+w)/2,r,Math.max(.001,hypot(a,b,d)),r,atan2(d,b),atan2(-a,hypot(b,d)))
 }
 const cream=0xfff6d7,navy=0x22334d,skin=0xf5b184,shoe=0xfff9ef
 const hair=[0x33221b,0x4c3123,0x241f22,0x37231b]
 const shirts=[
  [0xf44328,0x187ed3,0xffb50f,0x12977d],
  [0xf84a25,0x1378ce,0xf84a25,0x1378ce],
  [0xd94824,0x088888,0xf6ac11,0x426fbe],
  [0xdf302a,0xf9ad11,0x1769b3,0x048272]
 ]
 const accents=[0xffde57,0xfff9e2,0xe33730,0xffbb39]
 // Local +X is forward. Hands, kicks and held objects use these same joints.
 function child(i,u,v,yaw,action){
  positions.push([cx+v,cz-u])
  at(u,v,yaw)
  const {stride=0,lean=0,crouch=0,look=0,reach,other,kick=0}=action
  const winter=seasonIndex===3,summer=seasonIndex===1
  const shirt=shirts[seasonIndex][i],trim=accents[i],dark=hair[i]
  const hip=.209+.008*(i%3)-.098*crouch+.015*stride*stride
  const angle=.07+lean+.79*crouch
  const forward=sin(angle),up=cos(angle)
  const sx=forward*.146,sy=hip+up*.146
  contact(0,.006,.51,.37)
  // Bend the legs at the knees, with a short backswing and a lifted toe.
  for(const s of [-1,1]){
   const z=s*.049,step=stride*s,hit=s===1?kick:0
   const fx=.082*step+.176*hit-.028*crouch
   const fy=.037+.033*Math.max(0,-step)+.063*Math.abs(hit)
   const dy=fy-hip
   const bend=sqrt(Math.max(0,.114**2/(fx*fx+dy*dy)-.25))
   const knee=[fx*.5-dy*bend,hip+dy*.5+fx*bend,z]
   rod(summer?skin:navy,knee,[fx,fy,z],.027)
   rod(navy,[0,hip,z],knee,.035)
   if(summer)rod(shoe,[fx,fy,z],[mix(fx,knee[0],.57),mix(fy,knee[1],.57),z],.03)
   const shoeColor=winter?0x5e3d2a:summer?navy:shirt
   sphere(shoeColor,fx+.019,fy,z,.065,.031,.036,.16*step)
   box(shoe,fx+.021,fy-.023,z,.101,.017,.069,.16*step)
  }
  sphere(navy,0,hip,0,.079,.05,.085)
  sphere(shirt,.08*forward,hip+.08*up,0,winter?.102:.083,.122,winter?.11:.09,-angle)
  if(winter){
   sphere(trim,sx,sy+.025,0,.098,.037,.114,-angle)
   box(trim,sx-.031,sy-.014,.096,.05,.124,.024,-angle-.25)
  }else if(seasonIndex===2){
   sphere(0x9b5f35,.06*forward-.077*up,hip+.06*up+.077*forward,0,.054,.094,.085,-angle)
   for(const s of [-1,1])rod(0x663b28,[sx,sy,s*.071],[.082*up+.02*forward,hip+.02*up-.082*forward,s*.064],.009)
  }else{
   box(cream,.078*forward+.075*up,hip+.078*up-.075*forward,0,.02,.032,.098,-angle)
   if(summer)box(cream,.078*forward-.075*up,hip+.078*up+.075*forward,0,.016,.061,.019,-angle)
  }
  for(const s of [-1,1]){
   const hand=(s===1?reach:other)||[sx+.025-.084*s*stride,sy-.142+.042*Math.abs(stride),s*.121]
   const dx=hand[0]-sx,dy=hand[1]-sy
   const elbow=[sx+dx*.49-.036,sy+dy*.5-.032,s*.131]
   rod(shirt,[sx,sy,s*.07],elbow,winter?.041:.033)
   rod(summer?skin:shirt,elbow,hand,winter?.034:.025)
   sphere(winter?navy:skin,...hand,winter?.038:.031)
  }
  const hx=.265*forward,hy=hip+.265*up,head=look-.52*angle
  sphere(skin,hx,hy,0,.091,.1,.094)
  const face=(x,y,z)=>[hx+x*cos(head)-y*sin(head),hy+y*cos(head)+x*sin(head),z]
  sphere(dark,...face(-.037,.02,0),.078,.1,.1,head)
  sphere(dark,...face(0,.065,0),.097,.062,.106,head)
  for(const s of [-1,1]){
   sphere(skin,...face(-.009,-.014,s*.091),.021,.026,.018)
   sphere(0x30262a,...face(.081,.002,s*.044),.009,.014,.009)
   sphere(0xf08d69,...face(.067,-.027,s*.056),.012,.009,.013)
  }
  if(winter){
   sphere(shirt,hx-.004,hy+.086,0,.106,.078,.108)
   sphere(cream,hx,hy+.059,0,.113,.033,.115)
   sphere(trim,hx-.016,hy+.163,0,.04)
  }else if(!summer&&i%2===0){
   sphere(trim,...face(0,.09,0),.103,.058,.108,head)
   box(trim,...face(.093,.066,0),.121,.017,.16,head)
  }else if(i%2===1){
   for(const s of [-1,1])sphere(dark,...face(-.056,.076,.082*s),.043,.048,.043)
  }
  return reach&&world(u,v,yaw,reach)
 }

 const kites=[[0xe63627,0xffbc1b,0x158aaf,0xffebad],[0x1368bf,0x00b58a,0xffaa17,0xff4c30]]
 function kite(i,hand,t){
  const side=i?1:-1,palette=kites[i],wave=t*.83+i*2.7
  const u=side*2.45+.71*sin(wave)+.26*sin(wave*2.31)
  const h=2.97+.46*i+.384*sin(wave*.78+.4)
  const v=-1.05+.49*cos(wave*.61)
  const tilt=.26*sin(wave*1.63)+side*.18,bank=-.64+.13*cos(wave)
  at(0,0)
  // A lightly bowed thread, anchored at the reel in the child's palm.
  let prev=hand
  for(let k=1;k<=9;k++){
   const f=k/9,slack=f*(1-f)
   const next=[mix(hand[0],u,f)+.14*sin(wave)*slack,mix(hand[1],h,f)-.56*slack,mix(hand[2],v,f)+.18*slack]
   rod(0xfff7cb,prev,next,.008);prev=next
  }
  sphere(0x764726,...hand,.044)
  at(u,v,0,h,bank,tilt)
  const w=i ? .486 : .541,top=w*.89,bottom=w*1.42
  // Four silk panels, a light bamboo frame and a ribbon tail with bows.
  for(const s of [-1,1]){
   put(panel,palette[s<0?0:1],0,0,0,s*w,top,1)
   put(panel,palette[s<0?2:3],0,0,0,s*w,-bottom,1)
   for(const y of [top,-bottom])rod(cream,[s*w,0,0],[0,y,0],.012)
  }
  rod(cream,[0,top,.008],[0,-bottom,.008],.012)
  rod(cream,[-w,0,.008],[w,0,.008],.011)
  sphere(0xffcc51,0,0,.026,.066,.066,.039)
  prev=[0,-bottom,0]
  for(let j=1;j<=14;j++){
   const f=j/14,a=t*3.16-f*8+i
   const next=[f*(.42*sin(a)-.38),-bottom-f*(1.26+.08*cos(a)),.19*f*cos(a)]
   rod(palette[1],prev,next,.017)
   if(j%4===2){
    for(const s of [-1,1])put(panel,palette[(j>>2)%4],...next,s*.135,.109,1,0,s*-.41)
   }
   prev=next
  }
 }
 function spring(t){
  for(let i=0;i<2;i++){
   const a=t*.98+i*1.39,side=i?1:-1
   const u=side*(1.97+.44*sin(a)),v=.21+.32*cos(a)
   const hand=child(i,u,v,i ? .25 : PI-.44,{
    stride:.8*sin(8*a)*cos(a),lean:-.19+.08*sin(3*a),look:.77,
    reach:[.127+.064*sin(a*2),.47+.041*cos(2*a),.093],
    other:[.131,.326,-.065]
   })
   kite(i,hand,t)
  }
  for(let i=2;i<4;i++){
   const a=t*1.29+PI*(i-2)
   const yaw=atan2(-.56*cos(a),-.94*sin(a))
   child(i,.94*cos(a),-.24+.56*sin(a),yaw,{
    stride:sin(9*a+.77*i),look:.67,lean:.086,
    reach:[.118,.5+.048*sin(t*4+i),.116]
   })
  }
 }

 // Regular black pentagons on a white ball turn about the rolling axis.
 const patches=pool(new T.CylinderGeometry(1,1,1,5),12)
 const normals=[]
 const phi=(1+sqrt(5))/2
 for(const s of [-1,1])for(const d of [-1,1]){
  for(const p of [[0,s,d*phi],[s,d*phi,0],[d*phi,0,s]])normals.push(V(...p).normalize())
 }
 function football(u,y,v,angle,spin){
  at(u,v)
  contact(0,.007,.39+y*.24,.33+y*.22)
  at(u,v,angle,y,0,spin)
  const r=.112
  sphere(0xfffcf5,0,0,0,r)
  for(const n of normals){
   put(patches,0x162236,n.x*r*.959,n.y*r*.959,n.z*r*.959,r*.385,.013,r*.385,
    atan2(n.z,n.y),atan2(-n.x,hypot(n.y,n.z)))
  }
 }
 const passes=[0,1,2,3,0,2,1,3,2,0,3,1]
 const field=[[-3.1,-.15],[-.53,-1.09],[3.15,.16],[.55,1.12]]
 function summer(t){
  const clock=t/1.83+.29,k=Math.floor(clock)%passes.length,f=clock%1
  const source=passes[k],receiver=passes[(k+1)%passes.length]
  const [x,z]=field[source],[X,Z]=field[receiver]
  const dist=hypot(X-x,Z-z),travel=.42+.056*dist
  const p=Math.min(1,f/travel)
  const along=p*(1.38-.38*p)
  const u=mix(x,X,along),v=mix(z,Z,along)
  const bounce=dist>5?1.12*Math.max(0,p*(.76-p))+.35*Math.max(0,(p-.76)*(1-p)):.045*sin(PI*p)
  football(u,.114+bounce,v,atan2(z-Z,X-x),-dist*along/.112)
  for(const [i,[px,pz]] of field.entries()){
   const facing=atan2(pz,-px),swing=sin(t*2.35+i)
   const hit=i===source?1-smooth(.008,.162,f):i===receiver?smooth(.885,.998,f)-.64*pulse(f,.72,.82,.864,.96):0
   const mobility=i===source?smooth(.12,.49,f):i===receiver?1-smooth(.06,travel-.04,f):1
   const move=.53*mobility,anticipate=atan2(pz-v,u-px)
   const yaw=facing+mobility*atan2(sin(anticipate-facing),cos(anticipate-facing))*.58
   // At contact the inside of the kicking shoe meets the back of the ball.
   const a=px-.29*cos(facing)-.049*sin(facing)+move*swing
   const b=pz+.29*sin(facing)-.049*cos(facing)+move*(i%2 ? .27 : .86)*cos(1.97*t+i)
   child(i,a,b,yaw,{kick:hit,stride:.84*mobility*sin(8*t+i),lean:.14-.26*hit,
    reach:[.02-.108*hit,.242+.098*Math.abs(hit),.213],other:[.09,.28,-.205]})
  }
 }

 const leaves=[0xe35018,0xffb212,0xd12a12,0xffda30,0xf4791b]
 function leaf(c,x,y,z,size,bank,turn){
  put(maple,c,x,y,z,size,size,1,bank,turn)
 }
 function basket(u,v,yaw){
  at(u,v,yaw)
  put(bars,0xbc7536,0,.081,0,.138,.15,.138)
  for(let j=0;j<3;j++)put(bars,0xedb860,0,.027+.06*j,0,.144,.02,.144)
  put(bars,0x6f421f,0,.158,0,.119,.009,.119)
  let last=[-.136,.132,0]
  for(let n=1;n<=8;n++){
   const b=PI*n/8,next=[-.136*cos(b),.132+.17*sin(b),0]
   rod(0x945524,last,next,.012);last=next
  }
  for(let j=0;j<4;j++)leaf(leaves[j],.065*cos(3*j),.178+j*.008,.071*sin(4*j),.132,-.68-j*.22,j*2.4)
 }
 const scatter=[]
 const random=randomStream(7808)
 for(let i=0;i<54;i++)scatter.push([random()*7.9-3.95,random()*2.55-1.275,.077+.115*random(),random()*TAU])
 function autumn(t){
  at(0,0)
  for(const [i,[u,v,r,a]] of scatter.entries()){
   const breeze=.076*sin(2.54*t+u+a)
   leaf(leaves[i%5],u+breeze,.016+.004*(i%3),v,r,-1.51+.11*breeze,a+breeze)
  }
  for(let i=0;i<4;i++){
   const f=(t/(6.31+i*.33)+[.245,.58,.075,.782][i])%1
   const yaw=i%2?-2.78:-.34
   const u=[-3.43,-.58,.39,3.59][i],v=[-.76,.31,-.59,.35][i]
   const reach=pulse(f,.13,.247,.321,.445)
   const show=pulse(f,.358,.478,.545,.68)
   const drop=pulse(f,.686,.78,.85,.945)
   const step=.69*pulse(f,0,.195,.503,.713)
   const [x,,z]=world(u,v,yaw,[step,0,0])
   const [bx,,bz]=world(u,v,yaw,[.17,0,.283])
   basket(bx,bz,yaw)
   const hand=child(i,x,z,yaw,{
    stride:sin(step*10)*sin(PI*step/.69),crouch:reach+.47*drop,look:-reach*.43-.18*drop,
    reach:[.144+.101*reach+.026*drop,.31-.26*reach+.135*show-.102*drop,.102+.164*drop],
    other:[.067-.126*reach,.227-.039*reach,-.125]
   })
   // The same leaf moves from the ground to the hand, then into the basket.
   const wind=1-smooth(0,.186,f)
   const target=world(u,v,yaw,[.935+.33*wind,.024+.052*sin(PI*wind),.102+.09*wind])
   const take=smooth(.238,.294,f),release=smooth(.792,.84,f)
   const [a,b,c]=target.map((p,k)=>mix(mix(p,hand[k],take),[bx,.205,bz][k],release))
   at(0,0)
   const size=.192*pulse(f,0,.053,.88,.99)
   leaf(leaves[(i+1)%5],a,b,c,Math.max(.001,size),-1.51+1.17*(take-release),i+.25*sin(t)+wind)
  }
 }

 const teams=[[-2.93,-.76],[2.98,.78],[-2.49,.87],[2.55,-.58]]
 const ice=0xf3fbff
 function winter(t){
  // Each child packs snow, winds up and throws once per turn. Others
  // sidestep the landing spot while the snowball is already in the air.
  const turn=t/2.09+.57,k=Math.floor(turn)%4,f=turn%1
  const target=(k+1)%4
  const [tx,tz]=teams[target],side=Math.sign(tx)
  const end=[tx-.43*side,.024,tz],release=.365,impact=.826
  let start
  for(const [i,[u,v]] of teams.entries()){
   const aim=(i+1)%4,[a,b]=teams[aim]
   const yaw=atan2(v-b,a-u)
   const dodge=i===target?pulse(f,.53,.778,.869,1):0
   const throwing=i===k
   const gather=throwing?pulse(f,0,.099,.158,.25):0
   const windup=throwing?pulse(f,.161,.274,.292,.364):0
   const fling=throwing?pulse(f,.286,release,.431,.627):0
   const q=world(u,v,yaw,[.229,.112,.111])
   if(throwing)start=world(u,v,yaw,[.238,.457,.111])
   const ready=[.099-.207*windup+.139*fling+.13*gather,.269+.262*windup+.188*fling-.188*gather,.111]
   const wait=.5+.5*sin(3.2*t+i*1.73),bounce=.045*sin(6.4*t+i)
   const hand=child(i,u+.37*Math.sign(u)*dodge,v-.42*Math.sign(v)*dodge,yaw,{
    crouch:gather+.57*dodge+.14*wait*(1-gather),lean:-.36*windup+.205*fling,
    look:.32*windup-.16*dodge+.29*pulse(f,.38,.54,.65,.81),
    stride:.75*sin(PI*dodge)+bounce,reach:ready,
    other:[.104+.084*windup,.259+.093*windup-.115*gather+bounce,-.135]})
   at(0,0)
   sphere(0xe6f2fa,q[0],.031,q[2],.248,.087,.175)
   if(throwing&&f<release)sphere(ice,...hand,.076*smooth(.087,.164,f)+.001)
   for(const s of [-1,1]){
    sphere(0xc4d6de,u-.061,.009,v+s*.08,.121,.009,.047)
    sphere(ice,q[0]+s*.105,.103,q[2]-.041,.067)
   }
  }
  if(f>=release&&f<impact){
   const p=(f-release)/(impact-release)
   const x=mix(start[0],end[0],p),z=mix(start[2],end[2],p)
   const h=mix(start[1],end[1],p)+4.47*p*(1-p)
   sphere(0xc8e2fb,x,h,z,.091)
   sphere(ice,x,h+.018,z,.083)
   contact(x,.011,.241,.21)
  }
  if(f>=impact){
   const p=(f-impact)/(1-impact)
   for(let j=0;j<13;j++){
    const angle=j*2.4,r=p*(.183+.108*(j%4))
    const h=.021+p*(1-p)*(.51+.29*(j%5))
    sphere(ice,end[0]+side*.22*p+r*cos(angle),h,end[2]+r*sin(angle),.047*(1-p)+.002)
   }
  }
 }

 const scenes=[spring,summer,autumn,winter]
 function update(index,t,count){
  positions.length=0
  if(!count)return
  seasonIndex=index
  cx=index===3?-22.25:-15.55
  cz=index===3?-11.55:-12.65
  scenes[index](t)
 }
 return {update,positions,get activity(){return positions.length?seasonIndex:-1}}
}
