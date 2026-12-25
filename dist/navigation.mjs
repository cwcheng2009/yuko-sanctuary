export const obstacles=[];
export function addObstacle(x,z,w,d){obstacles.push({x,z,w,d})}
export function floorAt(x,z){
 const onLand=x>=-11.5&&x<=25&&z>=-34&&z<=40;
 const onPier=x>=-25&&x<=-10.8&&z>=6.4&&z<=9.6;
 if(!onLand&&!onPier)return null;
 if(onPier&&x< -11.5)return .12;
 if(x>=-3.6&&x<=7.6&&z>=-21.6&&z<=-12)return 1;
 if(x>=-.9&&x<=4.9&&z>=-12&&z<=-8)return(-8-z)/4;
 return 0;
}
export function canStand(x,z,oldHeight=0){let h=floorAt(x,z);if(h===null||Math.abs(h-oldHeight)>.28)return false;const r=.27;return !obstacles.some(o=>Math.abs(x-o.x)<o.w/2+r&&Math.abs(z-o.z)<o.d/2+r)}
export function movePlayer(p,dx,dz){const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.1));for(let i=0;i<n;i++){let h=floorAt(p.x,p.z)??0;if(canStand(p.x+dx/n,p.z,h))p.x+=dx/n;h=floorAt(p.x,p.z)??0;if(canStand(p.x,p.z+dz/n,h))p.z+=dz/n;}return p}
export function zoneAt(x,z){if(x< -13)return '湖畔棧道';if(x< -5&&z< -2&&z> -12)return '祈願鐘亭';if(x> -3.6&&x<7.6&&z< -13&&z> -21.6)return '神廟內殿';if(z< -5)return '神廟前庭';if(z<25)return '鳥居參道';return '杉林入口'}
