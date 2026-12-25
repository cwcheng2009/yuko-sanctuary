import assert from 'node:assert/strict';
import * as T from '../dist/three.js?v=wellbeing5';
import {furnishShrine} from '../dist/shrine.js?v=wellbeing5';
const scene=new T.Scene();furnishShrine(scene);scene.updateMatrixWorld(true);
const bounds=n=>new T.Box3().setFromObject(scene.getObjectByName(n));
const front=bounds('sacred-mirror'),support=bounds('sacred-mirror-support'),back=bounds('sacred-mirror-backing');
assert(support.max.z<front.min.z-.08);assert(back.max.z<front.min.z-.01);assert(support.max.z<back.min.z+.001);
console.log('PASS: mirror face, backing and support do not share a depth plane.');
