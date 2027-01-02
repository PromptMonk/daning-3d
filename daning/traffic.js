// Simplified carriageway centrelines derived from © OpenStreetMap contributors
// (ODbL 1.0). X is south and Z west. Keep all distances in one local metric frame.
const unitsPerMetre=.115
const site=([south,west])=>[(south-185)*unitsPerMetre,(west-374)*unitsPerMetre]
const streetPlan=(()=>{
 const junctions=[[-127,-52],[260,-122],[704,500],[-44,750]].map((p,i)=>{
  const [x,z]=site(p)
  return {x,z,p,arms:[],offset:[26.7,9.9,19.2,5.4][i]}
 })
 const approaches=[],roads=[]
 const unit=([x,z],[u,v])=>{const d=Math.hypot(u-x,v-z);return [(u-x)/d,(v-z)/d]}
 const shift=([x,z],[u,v],d,r=0)=>[x+u*d-v*r,z+v*d+u*r]
 function parallel(points,r){
  return points.map((p,i)=>{
   const a=unit(points[Math.max(i-1,0)],points[i||1])
   const b=unit(points[Math.min(i,points.length-2)],points[Math.min(i+1,points.length-1)])
   const f=r/(1+a[0]*b[0]+a[1]*b[1])
   return [p[0]-f*(a[1]+b[1]),p[1]+f*(a[0]+b[0])]
  })
 }
 function measure(points){
  const distances=[0]
  for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[u,v]=points[i]
   distances.push(distances[i-1]+Math.hypot(u-x,v-z))
  }
  return distances
 }
 function bend(points,a,b,c){
  for(let i=1;i<=12;i++){
   const t=i/12,h=1-t
   points.push(a.map((v,j)=>h*h*v+2*h*t*b[j]+t*t*c[j]))
  }
 }
 // Short straight approaches make the lane markings and stop bars match the
 // simulation precisely. Smooth the bends in between with quadratic arcs.
 function road(name,k,lanes,head,middle,tail){
  const from=junctions[k],to=junctions[(k+1)%4]
  const A=site(from.p),B=site(to.p),src=[A,...middle.map(site),B]
  const start=unit(A,src[1]),end=unit(src.at(-2),B)
  const core=[A]
  for(let i=1;i<src.length-1;i++){
   const a=src[i-1],b=src[i],c=src[i+1]
   const d=Math.min(5,Math.hypot(a[0]-b[0],a[1]-b[1])*.42,Math.hypot(c[0]-b[0],c[1]-b[1])*.42)
   const p=shift(b,unit(b,a),d)
   core.push(p);bend(core,p,b,shift(b,unit(b,c),d))
  }
  core.push(B)
  const pts=[...head.map(site),shift(A,start,-8),...core,shift(B,end,8),...tail.map(site)]
  const first=head.length+1,last=first+core.length-1
  const half=(lanes*.99+.54)/2
  const road={name,k,pts,core,first,last,half,lanes}
  roads.push(road)
  function arm(j,d,sign){
   const dx=sign*d[0],dz=sign*d[1],across=3.98
   const a={x:j.x,z:j.z,dx,dz,half,across,stop:across+1.95,stage:j.arms.length,offset:j.offset}
   j.arms.push(a);approaches.push(a);return a
  }
  road.arms=[arm(from,start,1),arm(to,end,1),arm(to,end,-1),arm(from,start,-1)]
 }
 road('共和新路',0,6,[[-570,-15]],[[1,-54],[138,-92]],[[423,-201],[910,-480]])
 road('大宁路',1,4,[[94,-497]],[[423,110]],[[930,808]])
 road('万荣路',2,4,[[873,195]],[[624,649],[547,711],[460,755],[361,760]], [[-175,769],[-586,855]])
 road('广中西路',3,6,[[104,1125]], [[-91,547],[-121,380]], [[-146,-498]])
 // Interpolate both portals on the same centreline used by moving cars.
 const portals=[-17.2,28.2].map(x=>{
  const pts=roads[2].pts,i=pts.findIndex(p=>p[0]<=x)
  const [u,v]=pts[i-1],[a,b]=pts[i]
  return [x,v+(b-v)*(x-u)/(a-u)]
 })
 const green=6,amber=2,clearance=2,stage=green+amber+clearance,cycle=4*stage
 function remaining(arm,time){
  const elapsed=((time+arm.offset-arm.stage*stage+1e-8)%cycle+cycle)%cycle
  return green-elapsed
 }
 function light(arm,time){
  const left=remaining(arm,time)
  return left>0?2:left> -amber?1:0
 }
 // Shared cross-section for the miniature elevated road. Distances are
 // measured along the centreline so paint and vehicles agree through bends.
 const deck={y:3.88,width:5.16,lanes:[.72,1.82],period:13.8}
 return {junctions,approaches,roads,portals,remaining,light,cycle,shift,unit,measure,bend,parallel,deck}
})()

function randomStream(start){
 return ()=>((start=Math.imul(start,1664525)+1013904223>>>0)/4294967296)
}
function createTraffic(){
 // Independent seeds keep the original surface queue and driver behaviour
 // unchanged when the number of elevated cars changes.
 const ground=randomStream(914317),highway=randomStream(972414),drivers=randomStream(209605981)
 const {roads,remaining,cycle,shift,unit,measure,bend,parallel,deck}=streetPlan
 const wrap=(x,len)=>(x%len+len)%len
 function pathOfLane(pts,bars,level=0){
  const distances=measure(pts),length=distances.at(-1)
  const stops=bars.map(([idx,arm,back=0])=>({s:wrap(distances[idx]+back-arm.stop,length),arm}))
  function place(s,pose){
   let lo=0,hi=pts.length-1
   while(hi-lo>1){
    const mid=(hi+lo)>>1
    if(s<distances[mid])hi=mid
    else lo=mid
   }
   const [x,z]=pts[lo],[X,Z]=pts[hi],f=(s-distances[lo])/(distances[hi]-distances[lo])
   const u=x+(X-x)*f,v=z+(Z-z)*f
   const tunnel=u>streetPlan.portals[0][0]&&u<streetPlan.portals[1][0]&&v>40&&v<46
   pose(u,tunnel?-4:level,v,-Math.atan2(Z-z,X-x))
  }
  return {length,stops,place,elevated:level>0}
 }
 function ring(reverse){
  const legs=(reverse?[...roads].reverse():roads).map(({core,arms})=>{
   const p=parallel(reverse?[...core].reverse():core,reverse?.495:1.485)
   const start=unit(p[0],p[1]),end=unit(p.at(-2),p.at(-1))
   p[0]=shift(p[0],start,4)
   p[p.length-1]=shift(p.at(-1),end,-4)
   return {p,start,end,arm:arms[reverse?3:1]}
  })
  const pts=[],bars=[]
  for(const [i,{p,end,arm}] of legs.entries()){
   if(!i)pts.push(p[0])
   pts.push(...p.slice(1))
   bars.push([pts.length-1,arm,4])
   const next=legs[(i+1)%4],a=p.at(-1),c=next.p[0],d=next.start
   const t=((c[0]-a[0])*d[1]-(c[1]-a[1])*d[0])/(end[0]*d[1]-end[1]*d[0])
   bend(pts,a,shift(a,end,t),c)
  }
  return pathOfLane(pts,bars)
 }
 function through({pts,arms,first,last},reverse,offset=0){
  const p=parallel(reverse?[...pts].reverse():pts,offset||(reverse?1.485:.495))
  const bars=reverse?[[p.length-1-last,arms[2]],[p.length-1-first,arms[3]]]:[[first,arms[0]],[last,arms[1]]]
  return pathOfLane(p,offset?[]:bars,offset?deck.y:0)
 }
 const cars=[],lanes=[]
 function lane(path,count,baseSpeed,through=false){
  const line=[]
  lanes.push({path,line,baseSpeed})
  for(let i=0;i<count;i++){
   const bus=through&&i===3,taxi=!bus&&i%9===2
   const offset=path.elevated ? .23+.52*highway() : .12+.74*ground()
   const start=(i+offset)*path.length/count
   const car={path,start,half:(bus?1.08:.605)+.02,bus,taxi}
   cars.push(car);line.push(car)
  }
  // Sample each lane in turn, so increasing the elevated fleet cannot
  // change positions, cruising speeds or accelerations on surface roads.
  for(const [i,car] of line.entries()){
   car.leader=line[(i+1)%count]
   const pace=drivers(),pickup=drivers()
   const factor=car.bus ? .75+.08*pace : car.taxi ? 1.02+.09*pace : .84+.27*pace
   car.speed=baseSpeed*factor
   car.accel=car.bus ? 1.8+.35*pickup : car.taxi ? 2.7+.45*pickup : 2.15+.9*pickup
  }
 }
 lane(ring(false),17,3.65)
 lane(ring(true),17,3.85)
 for(const road of roads)for(const reverse of [false,true])
  lane(through(road,reverse),road.k===0||road.k===3?5:4,reverse?4.15:4.3,true)
 for(const reverse of [false,true]){
  lane(through(roads[0],reverse,deck.lanes[0]),7,7.1)
  lane(through(roads[0],reverse,deck.lanes[1]),8,5.95)
 }
 // Fixed simulation steps keep stop-line decisions independent of frame rate.
 // Each driver sees the same pre-step snapshot, including the last car in a lap.
 const hz=30,dt=1/hz,brake=3.5,gap=.62,margin=.36
 let tick=0
 function step(){
  const time=tick/hz
  for(const arm of streetPlan.approaches)arm.left=remaining(arm,time)
  for(const car of cars){
   const {path,leader,v,s,speed,accel,half}=car
   const room=wrap(leader.s-s,path.length)-half-leader.half-gap
   let limit=Math.max(0,room)
   // The faster elevated lanes leave more time between moving vehicles.
   const headway=path.elevated?2.05:.53
   let goal=Math.min(speed,Math.sqrt(leader.v**2+2*brake*limit),limit/headway)
   // Match a slower moving leader progressively as the gap closes.
   if(speed>leader.v){
    const matchTime=.53+.57*Math.min(1,leader.v/2)
    goal=Math.min(goal,leader.v+Math.max(0,limit-headway*leader.v)/matchTime)
   }
   // A stopped follower waits for a gap to open before starting.
   if(v<.01&&room<.18)goal=0
   for(const {s:bar,arm} of path.stops){
    const d=wrap(bar-s-half,path.length)
    if(d>8)continue
    // A front bumper past the line is committed. Otherwise, permit entry
    // only if it can cross before amber, even when starting from rest.
    const greenTime=Math.max(0,arm.left-dt)
    const ramp=Math.min(greenTime,(speed-v)/accel)
    const reach=v*ramp+.5*accel*ramp*ramp+speed*(greenTime-ramp)
    if(reach>d)continue
    limit=Math.min(limit,Math.max(0,d-margin))
    goal=Math.min(goal,Math.sqrt(2*brake*limit))
   }
   const next=Math.max(v-brake*dt,Math.min(goal,v+accel*dt))
   car.nextV=Math.min(next,limit/dt)
  }
  for(const car of cars){
   car.v=car.nextV
   car.s=(car.s+car.v*dt)%car.path.length
  }
  tick++
 }
 function reset(){
  for(const car of cars){car.s=car.start;car.v=car.speed}
  // Start with established queues rather than spawning cars on a red light.
  tick=-Math.round(cycle*2*hz)
  while(tick<0)step()
  // Freeways have no signals to prime. Start them with the original spacing.
  for(const car of cars)if(car.path.elevated){car.s=car.start;car.v=car.speed}
 }
 function advance(t){
  const target=Math.floor(t*hz+1e-7)
  if(target<tick)reset()
  while(tick<target)step()
  return tick/hz
 }
 reset()
 return {cars,lanes,advance,hz,gap,margin}
}
