export function ambientProfile(phase,day,wind=.7,indoor=false){
 const dawn=phase<.14||phase>.92?1.18:1;
 return{water:.85+wind*.15,wind:.45+wind*.8,forest:.22+(1-day)*.88,birds:(.08+day*.92)*dawn,outside:indoor?.60:1,cutoff:indoor?3400:18000};
}
export function groundSurface(x,z){if(x< -11.5||x>=-3.6&&x<=7.6&&z<=-12&&z>=-21.6)return 'wood';if(x>=-.6&&x<=4.9&&z>=-12&&z<=39||x>=-10.8&&x<=1&&[8,-7].some(p=>Math.abs(z-p)<1.05))return 'stone';return 'grass';}
export function chargeStrength(milliseconds,distance=0){return Math.min(1,Math.max(.18,milliseconds/1700,Math.abs(distance)/170));}
export const seats=[{id:'lake',label:'湖畔廊道',x:-23.6,z:8,eye:1.35,yaw:Math.PI/2,pitch:-.02,range:2.3},{id:'garden',label:'杉林長椅',x:15,z:4,eye:1.30,yaw:Math.PI/2,pitch:-.04,range:2.6},{id:'garden-north',label:'庭園長椅',x:15,z:-13,eye:1.30,yaw:Math.PI/2,pitch:-.04,range:2.6},{id:'shrine',label:'神殿靜坐',x:2,z:-15.4,eye:.90,yaw:0,pitch:.04,range:1.8}];
export function nearestSeat(player){return seats.filter(s=>Math.hypot(s.x-player.x,s.z-player.z)<s.range).sort((a,b)=>Math.hypot(a.x-player.x,a.z-player.z)-Math.hypot(b.x-player.x,b.z-player.z))[0]??null;}
