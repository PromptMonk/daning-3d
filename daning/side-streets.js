// Side streets use the same local metre grid as traffic.js. The inclined
// carriageways are continuous at a T. Only the branch ends at their edges.
// Simplified from © OpenStreetMap contributors, ODbL 1.0.
function makeSideStreets(streets){
 const {unit,shift,parallel}=streetPlan
 const joins=[],paths=[]
 function attach(point,road){
  let nearest
  for(const {points,half,k} of streets){
   if(k!==road)continue
   for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],d=unit(a,b)
    const t=clamp((point[0]-a[0])*d[0]+(point[1]-a[1])*d[1],0,Math.hypot(b[0]-a[0],b[1]-a[1]))
    const p=shift(a,d,t),gap=Math.hypot(p[0]-point[0],p[1]-point[1])
    if(!nearest||gap<nearest.gap)nearest={p,gap,d,half}
   }
  }
  return nearest
 }
 function branch(name,coords,start,end){
  const pts=coords.map(site)
  for(const [k,i,j] of [[start,0,1],[end,pts.length-1,pts.length-2]]){
   if(k===null)continue
   const {p,d,half}=attach(pts[i],k)
   pts[i]=p
   const dir=unit(p,pts[j]),sine=Math.abs(d[0]*dir[1]-d[1]*dir[0])
   // Keep the whole crossing beyond the main curb, even at an oblique entry.
   const setback=(half+Math.abs(dir[0]*d[0]+dir[1]*d[1])*1.06)/sine
   joins.push({name,road:k,p,dir,setback})
  }
  paths.push(route(pts))
 }
 // Join the surface section of Wanrong Road clear of the tunnel portal.
 branch('宜川路',[[484,748],[494,790],[499,830],[513,884],[593,978],[652,1040]],2,null)
 branch('商场西路 / 商场南路',[[427,112],[490,66],[553,19],[602,-7],[610,-18],[608,-25],[555,-147],[506,-246]],1,0)
 branch('宁胜路',[[-170,990],[-86,951],[1,897]],null,3)
 branch('广延路',[[-130,-357],[4,-379],[133,-401]],3,null)
 const near=(x,z,pad=0)=>paths.some(p=>inStroke(p,2.12+2*pad,x,z))
 // Intersect the canvas with the outside of each arterial separately.
 // A single even-odd path would open up holes where arterials overlap.
 function outside(pad,draw){
  ctx.save()
  for(const {points,half} of streets){
   const r=half+pad
   const clip=route([...parallel(points,r),...parallel(points,-r).reverse()])
   clip.closePath();clip.rect(-72,-87,144,160)
   ctx.clip(clip,'evenodd')
  }
  draw()
  ctx.restore()
 }
 function paintRoads(){
  outside(.015,()=>{for(const p of paths)line(p,2.79,'#e1ceae')})
  // Open just the shoulder stripe. Keep lane dividers and centre paint intact.
  outside(-.31,()=>{for(const p of paths)line(p,2.12,'#474849')})
  outside(.97,()=>{for(const p of paths)line(p,.059,'#f1d390',[.76,.64])})
  for(const {p,dir,setback} of joins){
   const [x,z]=shift(p,dir,setback)
   ctx.save();ctx.translate(x,z);ctx.rotate(Math.atan2(dir[1],dir[0]))
   for(let i=-3;i<=3;i++)rect(.44,i*.277,.574,.145,'#eee7d7')
   rect(.912,-.499,.115,.919,'#fffbed')
   ctx.restore()
  }
 }
 return {paths,joins,near,paintRoads}
}
