// Three incoming arms at each T. The physical stop bars, signal heads and the
// traffic model all use these same positions and direction vectors.
const streetPlan=(()=>{
 const junctions=[],approaches=[]
 for(const [x,z,offset] of [[-48,-37.5,26.7],[51,-37.5,9.9],[51,36,19.2],[-48,36,5.4]]){
  const rx=x<0?3.24:2.25,rz=z<0?3.24:2.25
  const junction={x,z,rx,rz,offset,arms:[]}
  junctions.push(junction)
  for(const [dx,dz] of [[0,Math.sign(z)], [Math.sign(x),0],[-Math.sign(x),0]]){
   const across=dx?rx:rz,half=dx?rz:rx
   const arm={x,z,dx,dz,half,across,stop:across+1.95,stage:junction.arms.length,offset}
   approaches.push(arm)
   junction.arms.push(arm)
  }
 }
 // One protected approach at a time. Amber and all-red let the last vehicle
 // finish its turn before another direction is released.
 const green=6,amber=2,clearance=1.6,stage=green+amber+clearance,cycle=3*stage
 function remaining(arm,time){
  // Include the two simulated cycles before t=0 when preparing traffic.
  const elapsed=((time+arm.offset-arm.stage*stage+1e-8)%cycle+cycle)%cycle
  return green-elapsed
 }
 function light(arm,time){
  const left=remaining(arm,time)
  return left>0?2:left> -amber?1:0
 }
 return {junctions,approaches,remaining,light,cycle}
})()

function createTraffic(random){
 const {junctions,remaining,cycle}=streetPlan
 const wrap=(x,len)=>(x%len+len)%len
 function approach(j,dx,dz){return j.arms.find(a=>a.dx===dx&&a.dz===dz)}
 // Inner lane turns right, outer lane turns left. Distances follow the actual
 // tangent points so a stop applies on the straight, before the curved segment.
 function ring(offset){
  const sign=offset<0?1:-1,inset=2.65,r=inset+offset,turn=Math.PI*r/2
  const stops=[],legs=[]
  let length=0
  for(const [i,j] of junctions.entries()){
   const end=junctions[(i+1)%4],dx=Math.sign(end.x-j.x),dz=Math.sign(end.z-j.z)
   const x=j.x-Math.sign(j.x)*inset,z=j.z-Math.sign(j.z)*inset
   const line=Math.hypot(end.x-j.x,end.z-j.z)-2*inset
   const arm=approach(sign>0?end:j,dx*sign,dz*sign)
   const s=sign>0?length+line-(arm.stop-inset):-length-(arm.stop-inset)
   stops.push({arm,s})
   legs.push({x,z,dx,dz,angle:i*Math.PI/2,line,begin:length})
   length+=line+turn
  }
  for(const stop of stops)stop.s=wrap(stop.s,length)
  function place(s,pose){
   const d=wrap(s*sign,length),reverse=sign<0?Math.PI:0
   for(const {x,z,dx,dz,angle,line,begin} of legs){
    const p=d-begin
    if(p<line)return pose(x+dx*p+dz*r,0,z+dz*p-dx*r,reverse-angle)
    if(p<line+turn){
     const a=angle+(p-line)/r
     return pose(x+dx*line+r*Math.sin(a),0,z+dz*line-r*Math.cos(a),reverse-a)
    }
   }
  }
  return {length,stops,place}
 }
 // A short hidden stretch beyond the two edges closes each through lane.
 function straight(z,dx){
  const side=dx*Math.sign(z)<0?.495:1.485
  const stops=junctions.filter(j=>j.z===z).map(j=>{
   const arm=approach(j,dx,0)
   return {arm,s:84+j.x*dx-arm.stop}
  })
  return {length:168,stops,place(s,pose){pose((s-84)*dx,0,z+dx*side,dx<0?Math.PI:0)}}
 }
 const cars=[],lanes=[]
 function lane(path,count,baseSpeed,through=false){
  const line=[]
  lanes.push({path,line,baseSpeed})
  for(let i=0;i<count;i++){
   const bus=through&&i===3,taxi=!bus&&i%9===2
   const start=(i+.12+.74*random())*path.length/count
   const car={path,start,half:(bus?1.08:.605)+.02,bus,taxi}
   cars.push(car);line.push(car)
  }
  for(let i=0;i<count;i++)line[i].leader=line[(i+1)%count]
 }
 lane(ring(-1.485),20,3.65)
 lane(ring(.495),22,3.85)
 for(const z of [-37.5,36]){
  lane(straight(z,1),8,4.3,true)
  lane(straight(z,-1),8,4.15,true)
 }
 // Sample once, after laying out the fleet. Each driver keeps the same pace
 // across laps, pauses and rewinds. Buses start gently and cruise more slowly.
 for(const {line,baseSpeed} of lanes){
  for(const car of line){
   const pace=random(),pickup=random()
   const factor=car.bus ? .75+.08*pace : car.taxi ? 1.02+.09*pace : .84+.27*pace
   car.speed=baseSpeed*factor
   car.accel=car.bus ? 1.8+.35*pickup : car.taxi ? 2.7+.45*pickup : 2.15+.9*pickup
  }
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
   let goal=Math.min(speed,Math.sqrt(leader.v**2+2*brake*limit),limit/.53)
   // Match a slower moving leader progressively as the gap closes.
   if(speed>leader.v){
    const matchTime=.53+.57*Math.min(1,leader.v/2)
    goal=Math.min(goal,leader.v+Math.max(0,limit-.53*leader.v)/matchTime)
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
