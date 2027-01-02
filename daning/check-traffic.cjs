// Deterministic, headless signal and vehicle checks. Run with node daning/check-traffic.cjs.
const fs=require('node:fs')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const source=fs.readFileSync(__dirname+'/traffic.js','utf8')
const {plan,sim}=vm.runInNewContext(source+`
 const sim=createTraffic()
 ;({plan:streetPlan,sim})
`,{Math})
const {cars,lanes,advance,hz,gap}=sim
const {junctions,approaches,light,cycle}=plan
const wrap=(d,length)=>(d%length+length)%length
assert.equal(cars.filter(c=>!c.path.elevated).length,70)
assert.equal(cars.filter(c=>c.path.elevated).length,30)
assert.equal(approaches.length,16)
for(const arm of approaches){
 for(let i=0;i<cycle*hz;i++){
  assert.equal(light(arm,i/hz-2*cycle),light(arm,i/hz),'Warm-up signals must match the visible cycle')
 }
}
// The bridge cars must remain between their painted boundaries in both
// directions, including the bends. Sample against the original centreline.
const deckLanes=lanes.filter(l=>l.path.elevated)
assert.equal(deckLanes.length,4)
assert.deepEqual(Array.from(deckLanes,l=>l.line.length),[7,8,7,8])
assert.ok(deckLanes.every(l=>!l.path.stops.length))
const axis=plan.roads[0].pts
for(const [i,{path}] of deckLanes.entries()){
 const sign=i<2?1:-1
 for(let s=0;s<path.length;s+=.25)path.place(s,(x,y,z,yaw)=>{
  if(Math.abs(x)>71||z< -86)return
  assert.equal(y,plan.deck.y)
  let gap=Infinity,lateral=0
  for(let j=1;j<axis.length;j++){
   const [u,v]=axis[j-1],[dx,dz]=plan.unit(axis[j-1],axis[j])
   const len=Math.hypot(axis[j][0]-u,axis[j][1]-v)
   const d=Math.max(0,Math.min(len,(x-u)*dx+(z-v)*dz))
   const distance=Math.hypot(x-u-d*dx,z-v-d*dz)
   if(distance<gap){gap=distance;lateral=(z-v)*dx-(x-u)*dz}
  }
  assert.ok(Math.abs(lateral-sign*plan.deck.lanes[i%2])<.04,'Car off deck lane')
  assert.ok(Math.cos(yaw)*sign>.72,'Against the direction arrows')
 })
}
const crossed=new Map(approaches.map(arm=>[arm,0]))
const waits=new Map(approaches.map(arm=>[arm,0]))
const initial=cars.map(c=>c.s)
const initialSpeeds=cars.map(c=>c.v)
const varied=new Set(),following=new Set()
for(const {line} of lanes){
 assert.equal(new Set(line.map(c=>c.speed)).size,line.length,'Each driver needs its own cruising speed')
 assert.equal(new Set(line.map(c=>c.accel)).size,line.length,'Acceleration should vary within each lane')
 const bus=line.find(c=>c.bus),taxi=line.find(c=>c.taxi)
 if(bus)assert.ok(bus.speed<taxi.speed&&bus.accel<taxi.accel)
}
let minGap=Infinity,maxWait=0,total=0
for(const car of cars){
 car.record=(x,y,z,yaw)=>{
  car.y=y;car.x=x;car.z=z
  car.ux=Math.cos(yaw);car.uz=-Math.sin(yaw)
 }
 car.width=car.bus?.323:.288
 car.wait=0
 for(const {s,arm} of car.path.stops){
  car.path.place(s,car.record)
  assert.ok(Math.abs((arm.x-car.x)*arm.dx+(arm.z-car.z)*arm.dz-arm.stop)<1e-6)
  assert.ok(car.ux*arm.dx+car.uz*arm.dz>.999)
  const side=(car.z-arm.z)*arm.dx-(car.x-arm.x)*arm.dz
  assert.ok(side>=car.width&&side+car.width<arm.half)
 }
}
function separated(a,b,x,z){
 const along=Math.abs((b.x-a.x)*x+(b.z-a.z)*z)
 const radius=c=>c.half*Math.abs(c.ux*x+c.uz*z)+c.width*Math.abs(c.uz*x-c.ux*z)
 return along>radius(a)+radius(b)
}
const duration=cycle*20
for(let step=1;step<=duration*hz;step++){
 const t=step/hz
 for(const j of junctions){
  assert.ok(j.arms.filter(a=>light(a,t)!==0).length<=1,'Conflicting signals')
 }
 for(const c of cars){c.prev=c.s;c.prevV=c.v}
 advance(t)
 for(const {line} of lanes){
  if(varied.has(line))continue
  const cruising=line.filter(c=>Math.abs(c.v-c.speed)<1e-5).map(c=>c.v)
  if(Math.max(...cruising)-Math.min(...cruising)>.35)varied.add(line)
 }
 for(const car of cars){
  const {s,leader,path,half,v,prev}=car
  const moved=wrap(s-prev,path.length)
  assert.ok(v>=0&&v<=car.speed+1e-8&&Math.abs(moved-v/hz)<1e-7)
  assert.ok(v-car.prevV<=car.accel/hz+1e-8,'Abrupt acceleration at '+t)
  const room=wrap(leader.s-s,path.length)-half-leader.half
  if(room<3.5&&leader.v>2&&car.speed>leader.speed+.25&&Math.abs(v-leader.v)<.08)following.add(car)
  minGap=Math.min(minGap,room)
  assert.ok(room>=gap-1e-6,'Rear-end gap at '+t)
  car.wait=v<.01?car.wait+1/hz:0
  maxWait=Math.max(maxWait,car.wait)
  for(const {s:bar,arm} of path.stops){
   const d=wrap(bar-prev-half,path.length)
   if(d<=moved&&moved>0){
    assert.equal(light(arm,t),2,'Crossed a stop bar outside green at '+t)
    crossed.set(arm,crossed.get(arm)+1);total++
   }
   if(d<sim.margin+.05&&v<.01&&light(arm,t)===0)waits.set(arm,waits.get(arm)+1)
  }
  car.path.place(s,car.record)
 }
 // Project the actual oriented vehicle boxes onto both vehicles' axes.
 for(let a=0;a<cars.length;a++)for(let b=a+1;b<cars.length;b++){
  const c=cars[a],d=cars[b]
  if(Math.abs(c.y-d.y)>2||Math.abs(c.x-d.x)>2.4||Math.abs(c.z-d.z)>2.4)continue
  assert.ok(separated(c,d,c.ux,c.uz)||separated(c,d,-c.uz,c.ux)||
   separated(c,d,d.ux,d.uz)||separated(c,d,-d.uz,d.ux),'Overlap at '+t+' between '+a+' and '+b)
 }
}
assert.ok([...crossed.values()].every(n=>n>0))
assert.ok([...waits.values()].every(n=>n>0))
assert.ok(maxWait<cycle*2,'Traffic stalled')
assert.equal(varied.size,lanes.length,'Expected visibly different free-flow speeds on each lane')
assert.ok(following.size>0,'Faster drivers should match the pace of slower traffic')
advance(0)
assert.ok(cars.every((c,i)=>c.s===initial[i]&&c.v===initialSpeeds[i]),'Rewind must restore the same queues and speeds')
console.log({vehicles:cars.length,variedLanes:varied.size,following:following.size,approaches:approaches.length,duration,total,minGap,maxWait})
