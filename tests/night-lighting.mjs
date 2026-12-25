import assert from 'node:assert/strict';
import * as T from '../dist/three.js?v=wellbeing5';
import {buildWorld} from '../dist/world.js?v=lighting7';
import {batchStatic} from '../dist/optimize.js?v=wellbeing5';
import {updateNightLights} from '../dist/night-lighting.mjs?v=lighting7';
const scene=new T.Scene();buildWorld(scene);batchStatic(scene);
const lamps=scene.userData.nightLights.sort((a,b)=>b.z-a.z||a.x-b.x);
assert.equal(lamps.length,15);
for(const phase of [.0,.17,.29,.43]){updateNightLights(lamps,phase);assert(lamps.every(l=>l.level===0&&(!l.light||l.light.intensity===0)&&(!l.material||l.material.emissiveIntensity===0)));}
updateNightLights(lamps,.505);const lit=lamps.filter(l=>l.level>0);assert(lit.length>0&&lit.length<lamps.length);assert(lamps[0].level===1&&lamps.at(-1).level===0);
updateNightLights(lamps,.63);assert(lamps.every(l=>l.level===1));
updateNightLights(lamps,.93);assert(lamps[0].level===0&&lamps.at(-1).level===1);
updateNightLights(lamps,.99);assert(lamps.every(l=>l.level===0));
let panes=0;scene.traverse(o=>{if(['path-lantern','shrine-lantern'].includes(o.name))panes++;});assert.equal(panes,12);
console.log('PASS: all 15 light circuits off by day, staggered at dusk/dawn, fully on at night; 12 visible lamp panes survive batching.');
