import {updateNightLights} from './night-lighting.mjs?v=lighting7';
import * as T from './three.js?v=wellbeing5';
const frames=[
 [0,'#526987','#dea383','#d8b5a0','#dcaa95',.45],
 [.12,'#376987','#b8cfc4','#eee9d7','#b8c8c6',1],
 [.29,'#4e7895','#c4d1bb','#ece4d1','#b8c8c6',1],
 [.43,'#654f78','#ef9863','#dca3a0','#b99786',.38],
 [.53,'#192641','#715b78','#6b6681','#454a62',.07],
 [.63,'#060d22','#17283f','#28364d','#15273a',0],
 [.84,'#080f26','#1b2a43','#2d3a52','#18283b',0],
 [1,'#526987','#dea383','#d8b5a0','#dcaa95',.45]
].map(([p,top,horizon,cloud,fog,day])=>({p,top:new T.Color(top),horizon:new T.Color(horizon),cloud:new T.Color(cloud),fog:new T.Color(fog),day}));
export function sampleDay(phase){const p=((phase%1)+1)%1;let i=frames.findIndex((f,j)=>j<frames.length-1&&p>=f.p&&p<frames[j+1].p);i=Math.max(0,i);const a=frames[i],b=frames[i+1],u=(p-a.p)/(b.p-a.p),s=u*u*(3-2*u);return{top:a.top.clone().lerp(b.top,s),horizon:a.horizon.clone().lerp(b.horizon,s),cloud:a.cloud.clone().lerp(b.cloud,s),fog:a.fog.clone().lerp(b.fog,s),day:T.MathUtils.lerp(a.day,b.day,s),label:p<.07?'晨曦':p<.34?'白天':p<.50?'夕陽':p<.58?'暮色':p<.90?'夜晚':'黎明'};}
export function createDayCycle(scene,world,sun,hemi,renderer){
 let saved={};try{saved=JSON.parse(localStorage.getItem('yuko-daycycle')||'{}')}catch{}
 let minutes=Number(saved.minutes);if(!Number.isFinite(minutes)||minutes<.5||minutes>1440)minutes=10;
 let phase=Number(saved.phase);if(!Number.isFinite(phase)||phase<0||phase>=1)phase=.17;
 let running=saved.running!==false;const uniforms=world.atmosphere.sky.material.uniforms,uniform=(name,value)=>uniforms[name]={value};
 uniform('uSkyTop',new T.Color());uniform('uSkyHorizon',new T.Color());uniform('uCloudTint',new T.Color());uniform('uNight',0);uniform('uSunDirection',new T.Vector3());uniform('uMoonDirection',new T.Vector3());uniform('uSunTint',new T.Color());uniform('uDaylight',1);
 for(const mesh of [world.atmosphere.clouds,...world.atmosphere.layers]){mesh.material.uniforms.uCloudTint=uniforms.uCloudTint;mesh.material.uniforms.uDaylight=uniforms.uDaylight;}
 const lamps=(scene.userData.nightLights??[]).sort((a,b)=>b.z-a.z||a.x-b.x);const pathLamps=lamps.filter(l=>l.name==='path-lantern');
 const warmLights=[];for(const x of [-1.4,5.4]){const l=new T.PointLight('#ffcf88',0,5.2,2);l.position.set(x,1.3,27);scene.add(l);warmLights.push(l);}
 const pools=[];const gm=new T.CircleGeometry(1.0,24);gm.rotateX(-Math.PI/2);for(let z=-5;z<34;z+=8)for(const x of [-1.4,5.4]){const m=new T.MeshBasicMaterial({color:'#d99a44',transparent:true,opacity:0,depthWrite:false});const o=new T.Mesh(gm,m);o.position.set(x,.035,z);o.userData.dynamic=true;scene.add(o);o.userData.lamp=pathLamps.find(l=>l.x===x&&l.z===z);pools.push(o);}
 const save=()=>{try{localStorage.setItem('yuko-daycycle',JSON.stringify({minutes,phase,running}))}catch{}};
 function apply(player){const v=sampleDay(phase),a=(phase-.20)*Math.PI*2,elev=Math.cos(a),dir=new T.Vector3(-Math.sin(a),elev,.32*Math.cos(a)).normalize(),moon=dir.clone().negate();uniforms.uSkyTop.value.copy(v.top);uniforms.uSkyHorizon.value.copy(v.horizon);uniforms.uCloudTint.value.copy(v.cloud);uniforms.uDaylight.value=v.day;uniforms.uNight.value=1-T.MathUtils.smoothstep(v.day,.04,.40);uniforms.uSunDirection.value.copy(dir);uniforms.uMoonDirection.value.copy(moon);const sunColor=new T.Color('#f4ddad').lerp(new T.Color('#f18c50'),1-v.day);uniforms.uSunTint.value.copy(sunColor);sun.color.copy(elev>0?sunColor:new T.Color('#9ab8e5'));sun.intensity=elev>0?(.25+v.day*2.15):.48;sun.position.copy(elev>0?dir:moon).multiplyScalar(70);sun.position.y=Math.max(8,sun.position.y);hemi.color.copy(new T.Color('#a8c8e9').lerp(new T.Color('#dbe5ce'),v.day));hemi.groundColor.set('#23332e');hemi.intensity=.50+v.day*1.2;scene.fog.color.copy(v.fog);scene.background.copy(v.horizon);scene.environmentIntensity=.08+v.day*.52;renderer.toneMappingExposure=.95+v.day*.1;world.water.material.color.set('#1d354d').lerp(new T.Color('#30685f'),v.day);
 updateNightLights(lamps,phase);for(const l of warmLights){const z=player?Math.max(-5,Math.min(27,Math.round((player.z+5)/8)*8-5)):27;l.position.z=z;const lamp=pathLamps.find(p=>p.x===l.position.x&&p.z===z);l.intensity=(lamp?.level??0)*6;}for(const o of pools)o.material.opacity=(o.userData.lamp?.level??0)*.10;return v;}
 const api={get minutes(){return minutes},get phase(){return phase},get running(){return running},setMinutes(v){const n=Number(v);if(!Number.isFinite(n)||n<.5||n>1440)return false;minutes=n;save();return true},setPhase(v){phase=((v%1)+1)%1;save();return apply()},toggle(){running=!running;save();return running},update(dt,player,freeze=false){if(running&&!freeze)phase=(phase+dt/(minutes*60))%1;return apply(player)}};api.update(0);return api;
}
