import {obstacles} from './navigation.mjs?v=wellbeing5';
// Only architectural walls and long rails block interaction; a small object's
// own collision footprint must not prevent operating it from close range.
export function clearLineTo(player,object){const dx=object.position.x-player.x,dz=object.position.z-player.z;for(const o of obstacles){if(!((o.w>2&&o.d<.35)||(o.d>2&&o.w<.35)))continue;let enter=0,exit=1;for(const [origin,delta,center,half]of [[player.x,dx,o.x,o.w/2+.03],[player.z,dz,o.z,o.d/2+.03]]){if(Math.abs(delta)<1e-8){if(Math.abs(origin-center)>half){enter=2;break}}else{let a=(center-half-origin)/delta,b=(center+half-origin)/delta;if(a>b)[a,b]=[b,a];enter=Math.max(enter,a);exit=Math.min(exit,b);}}if(enter<=exit&&exit>.03&&enter<.97)return false;}return true;}
