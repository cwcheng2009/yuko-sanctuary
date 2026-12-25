import {obstacles,floorAt} from './navigation.mjs?v=wellbeing5';
export function safeDeerGround(x,z,margin=.34){return floorAt(x,z)===0&&!obstacles.some(o=>!o.wildlife&&Math.abs(x-o.x)<o.w/2+margin&&Math.abs(z-o.z)<o.d/2+margin);}
export function clearDeerLine(start,goal,stop=0,player=null){const dx=goal.x-start.x,dz=goal.z-start.z,length=Math.hypot(dx,dz),travel=Math.max(0,length-stop),n=Math.max(1,Math.ceil(travel/.08));const initial=player?Math.hypot(start.x-player.x,start.z-player.z):Infinity;for(let i=1;i<=n;i++){const x=start.x+dx/Math.max(length,.001)*travel*i/n,z=start.z+dz/Math.max(length,.001)*travel*i/n;if(!safeDeerGround(x,z))return false;if(player){const dist=Math.hypot(x-player.x,z-player.z);if(dist<1.15&&dist<=initial)return false;}}return true;}
export function planDeerPath(start,goal,stop=.82,player=null){
 if(!safeDeerGround(goal.x,goal.z,.08))return [];
 const safe=(x,z)=>safeDeerGround(x,z)&&(!player||Math.hypot(x-player.x,z-player.z)>=1.15);
 const cell=.6,key=(x,z)=>x+','+z,at=(x,z)=>({x:x*cell,z:z*cell});
 const sx=Math.round(start.x/cell),sz=Math.round(start.z/cell),target={x:goal.x,z:goal.z},open=[{x:sx,z:sz,g:0,f:0}],best=new Map([[key(sx,sz),0]]),parent=new Map();let finish=null;
 for(let count=0;open.length&&count<4500;count++){
  let k=0;for(let i=1;i<open.length;i++)if(open[i].f<open[k].f)k=i;const p=open.splice(k,1)[0],point=at(p.x,p.z),pk=key(p.x,p.z);if(p.g>best.get(pk))continue;
  if(Math.hypot(point.x-target.x,point.z-target.z)<=stop){finish=p;break;}
  for(const [dx,dz]of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
   const nx=p.x+dx,nz=p.z+dz,n=at(nx,nz);if(!safe(n.x,n.z))continue;
   if(dx&&dz&&(!safe(point.x+dx*cell,point.z)||!safe(point.x,point.z+dz*cell)))continue;
   const nk=key(nx,nz),g=p.g+Math.hypot(dx,dz);if(g>=(best.get(nk)??Infinity))continue;best.set(nk,g);parent.set(nk,pk);open.push({x:nx,z:nz,g,f:g+Math.hypot(n.x-target.x,n.z-target.z)/cell});
  }
 }
 if(!finish)return [];
 const path=[];let k=key(finish.x,finish.z);while(parent.has(k)){const [x,z]=k.split(',').map(Number);path.push(at(x,z));k=parent.get(k);}return path.reverse();
}
