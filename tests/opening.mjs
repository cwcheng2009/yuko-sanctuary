import assert from 'node:assert/strict';
import {createOpeningState,OPENING_SEEN_KEY} from '../dist/opening-state.mjs?v=intro6';
const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
const s=createOpeningState(storage);assert(!s.seen);assert(s.start('enter',true));assert(!s.start());s.play();assert.equal(s.phase,'playing');s.pause();assert.equal(s.phase,'paused');s.play();s.ended();assert(s.seen);assert.equal(map.get(OPENING_SEEN_KEY),'yes');assert.deepEqual(s.close(),{enter:true,withSound:true});assert.equal(s.close(),null,'continuation cannot fire twice');
const revisit=createOpeningState(storage);assert(revisit.seen);revisit.start('watch');revisit.play();assert.deepEqual(revisit.close(),{enter:false,withSound:false},'replay does not restart the journey');
const failed=createOpeningState();failed.start('enter',false);failed.error();assert.equal(failed.phase,'error');assert.deepEqual(failed.close(),{enter:true,withSound:false});assert(!failed.seen,'load error can be retried later');
const blocked=createOpeningState({getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}});assert(blocked.start());blocked.ended();assert(blocked.seen);blocked.close();assert.equal(blocked.phase,'idle');
console.log('PASS: film playback/pause/end, exactly-once entry, replay, load-failure fallback and storage denial.');
