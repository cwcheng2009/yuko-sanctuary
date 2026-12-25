import assert from 'node:assert/strict';
import {createLife,loadWorld,WORLD_KEY,MAX_AWAY,MAX_DEER,deerScale} from '../dist/deer-life.mjs?v=wellbeing5';
import {createTrip,boatPoint} from '../dist/boat.mjs?v=wellbeing5';
import * as T from '../dist/three.js?v=wellbeing5';
import {buildWorld} from '../dist/world.js?v=wellbeing5';
import {createObjects} from '../dist/objects.js?v=wellbeing5';
import {createDeer} from '../dist/wildlife.js?v=wellbeing5';
import {safeDeerGround} from '../dist/deer-path.mjs?v=wellbeing5';
const now=1_800_000_000_000;
const life=createLife({now});for(let i=0;i<241;i++)life.tick(1);assert.equal(life.world.deer.length,9);const baby=life.byId('fawn-1');assert.equal(baby.mother,'mio');assert.equal(baby.activity,'follow');assert(deerScale(baby)<.5);
const snap=life.snapshot(now),restored=createLife({snapshot:snap,now:now+100000});assert.equal(restored.world.deer.length,9);assert(restored.world.clock>life.world.clock);const saved=restored.snapshot(now+100000);const again=createLife({snapshot:saved,now:now+100000});assert.equal(again.world.clock,restored.world.clock);assert.equal(again.world.log.filter(e=>e.type==='birth').length,1);
assert.equal(createLife({snapshot:snap,now:now+99e9}).away,MAX_AWAY);assert.equal(createLife({snapshot:snap,now:now-100000}).away,0);
for(const d of life.world.deer){d.pregnancy={due:life.world.clock,father:'saku'};}life.tick(1);assert.equal(life.world.deer.length,MAX_DEER);for(let i=0;i<1000;i++)life.tick(1);assert(life.world.deer.length<=MAX_DEER);assert.equal(new Set(life.world.deer.map(d=>d.id)).size,life.world.deer.length);
const map=new Map();const storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};const mem=loadWorld(storage,now);assert(mem.save(now));const mem2=loadWorld(storage,now+2000);assert(mem2.life.returning);assert.equal(mem2.life.world.deer.length,8);map.set(WORLD_KEY,'another-tab');assert.equal(mem.save(now+4000),false);map.set(WORLD_KEY,'{bad');assert.equal(loadWorld(storage,now).life.world.deer.length,8);assert.equal(loadWorld({getItem(){throw Error('denied')}},now).save(),false);
const trip=createTrip();assert(trip.board());assert(trip.docked);trip.toggle();for(let i=0;i<900;i++)trip.update(.1);assert(!trip.docked);assert.equal(trip.leave(),false);trip.toggle();const stopped=trip.distance;trip.update(.1);assert.equal(trip.distance,stopped);trip.home();for(let i=0;i<3000;i++)trip.update(.1);assert(trip.docked);assert(trip.leave());assert(!trip.aboard);
for(let i=0;i<=1000;i++){const p=boatPoint(i/1000*trip.length);assert(p.x< -18&&p.x> -65&&Math.abs(p.z)<30);assert(!(p.x>-27&&p.x<-10&&p.z>5.2&&p.z<10.5),'route avoids pier including hull clearance');}
const scene=new T.Scene();buildWorld(scene);createObjects(scene);const herd=createDeer(scene,{storage:null,now});const switches=new Map(),lastAnimation=new Map();
for(const d of herd.deer){d.mixer={update(){}};d.actions=Object.fromEntries(['Idle','Walk_Mocap','Graze','Eat'].map(n=>[n,{weight:n==='Idle'?1:0,getEffectiveWeight(){return this.weight;},setEffectiveWeight(v){this.weight=v;}}]));}
for(let i=0;i<15000;i++){
 herd.update(i/60,1/60,false,{x:2,z:34});
 for(const d of herd.deer){assert(safeDeerGround(d.root.position.x,d.root.position.z),'deer remains on safe land');assert(Number.isFinite(d.root.rotation.y));if(d.mixer){const prior=lastAnimation.get(d.life.id);if(prior&&prior!==d.animation)switches.set(d.life.id,(switches.get(d.life.id)??0)+1);lastAnimation.set(d.life.id,d.animation);const sum=Object.values(d.actions).reduce((s,a)=>s+a.weight,0);assert(Math.abs(sum-1)<1e-10);}}
}
assert.equal(herd.deer.length,9,'newborn added to live 3D population');assert(herd.life.world.log.some(e=>['chase','nuzzle'].includes(e.type)));assert(herd.life.world.log.some(e=>e.type==='spar'),'adult contest actually occurs');assert(herd.life.world.log.some(e=>e.type==='peace'),'contest resolves');assert(herd.deer.slice(0,8).every(d=>d.steps>5),'no original deer stays stuck');assert(Math.max(...switches.values())<120,'no per-frame start/stop flicker');
const before=herd.deer.map(d=>d.steps);herd.update(251,1/60,true,null);assert.deepEqual(herd.deer.map(d=>d.steps),before);
console.log('PASS: birth, growth, persistence, offline bounds, population cap, boat route/return, live social encounters and stable movement.',{switches:Object.fromEntries(switches),steps:herd.deer.map(d=>[d.life.name,Math.round(d.steps)]),events:herd.life.world.log.map(e=>e.type)});

// A small fawn must be able to route around the lantern and player to low food.
const feeding=createDeer(scene,{storage:null,now});assert(feeding.presentFood({x:4.9,z:9.98,y:.6}));for(let i=0;i<2400&&feeding.food;i++)feeding.update(i/30,1/30,false,{x:4.9,z:10.8});assert.equal(feeding.food,null);assert.equal(feeding.deer.reduce((n,d)=>n+d.meals,0),1);console.log('PASS: low food reached without re-path churn or player collision.');

const offlineBaby=createLife({snapshot:createLife({now}).snapshot(now),now:now+600000});assert(offlineBaby.byId('fawn-1').age>=1.19);assert(offlineBaby.reunion.some(e=>e.type==='birth'));assert.equal(createLife({snapshot:{version:1,clock:0,savedAt:now,sequence:0,seed:1,nextBirth:1,nextSocial:2,deer:'abcdefgh',log:[]},now}).world.deer.length,8);console.log('PASS: offline newborn age and corrupt storage fallback.');
// A mature herd must make room instead of trapping the invited deer behind its companions.
const crowdedLife=createLife({now}),crowdedSnapshot=crowdedLife.snapshot(now);
for(const [i,d] of crowdedSnapshot.deer.entries()){d.age=25;d.growthStage=2;d.pregnancy=null;d.activity='wander';d.x=5+(i%3)*.9;d.z=12+Math.floor(i/3)*.9;d.until=100;}
let crowdedRaw=JSON.stringify(crowdedSnapshot);const crowdedStorage={getItem:()=>crowdedRaw,setItem:(_,v)=>{crowdedRaw=v;}};
const crowded=createDeer(scene,{storage:crowdedStorage,now});assert(crowded.presentFood({x:6.1,z:9.08,y:1.1}));for(let i=0;i<3600&&crowded.food;i++)crowded.update(i/60,1/60,false,{x:6.1,z:9.9});assert.equal(crowded.food,null);console.log('PASS: mature companions yield and crowded feeding completes.');
