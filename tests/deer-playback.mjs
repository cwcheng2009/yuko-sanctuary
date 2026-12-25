import assert from 'node:assert/strict';
import * as T from '../dist/three.js?v=wellbeing5';
import {buildWorld} from '../dist/world.js?v=wellbeing5';
import {createObjects} from '../dist/objects.js?v=wellbeing5';
import {createDeer} from '../dist/wildlife.js?v=wellbeing5';
const scene=new T.Scene();buildWorld(scene);createObjects(scene);const herd=createDeer(scene,{storage:null,now:1800000000000});
for(const d of herd.deer){d.mixer={update(){}};d.actions=Object.fromEntries(['Idle','Walk_Mocap','Graze','Eat'].map(n=>[n,{weight:n==='Idle'?1:0,getEffectiveWeight(){return this.weight},setEffectiveWeight(v){this.weight=v}}]));}
const walked=new Set();let previous=herd.deer.map(()=>0);
for(let i=0;i<7200;i++){herd.update(i/60,1/60,false,null);for(const [j,d] of herd.deer.entries()){assert(Math.abs(d.animSpeed-previous[j])<.07,'cadence changes smoothly');assert(Number.isFinite(d.actions.Walk_Mocap.timeScale));assert(d.actions.Walk_Mocap.timeScale>=.08);if(d.moving)walked.add(j);previous[j]=d.animSpeed;}}
assert.equal(walked.size,8);
const before=herd.deer.map(d=>d.steps);herd.update(121,1/60,true,null);assert.deepEqual(herd.deer.map(d=>d.steps),before);
console.log('PASS: all eight deer move with smooth cadence; reduced-motion preserves positions.');
