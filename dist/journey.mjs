export const JOURNEY_KEY='yuko.comfort-journeys.v1';
export const METRICS=[{id:'comfort',label:'整體舒適度',low:'很不舒適',high:'很舒適'},{id:'calm',label:'平靜感',low:'很難安定',high:'很平靜'},{id:'tension',label:'緊繃感',low:'不緊繃',high:'很緊繃'},{id:'focus',label:'專注感',low:'很分散',high:'很專注'}];
export const TASKS=[
 {id:'arrival',title:'鳥居前，慢下來',description:'走到入口鳥居附近，停留片刻，看看眼前的山與光。累積安靜停留 8 秒。',target:8,route:'沿中央石徑前行，到第一座紅色鳥居前。',point:{x:2,z:25}},
 {id:'listen',title:'留意一種聲音',description:'挑一個喜歡的位置，開啟音景，停留聆聽 15 秒。也可改成安靜觀察。',target:15,route:'找一處你喜歡的風景，停下腳步。',point:null},
 {id:'deer',title:'陪伴一個小生命',description:'靠近小鹿，安靜觀察 15 秒；或親手餵完一片仙貝。牠可以依自己的步調回應。',target:15,route:'到參道旁的草地，或從「鹿群」尋找熟悉的小鹿。',point:{x:6.5,z:10}},
 {id:'resonance',title:'讓餘音慢慢散開',description:'親手操作一次鐘、風鈴或其他小物，再停留 8 秒，留意動作與餘音。',target:8,route:'沿參道到左側鐘亭，或靠近你喜歡的小物。',point:{x:-8,z:-7}},
 {id:'lake',title:'和湖面相處',description:'在湖畔坐下，或搭小舟離岸後停船，累積停留 20 秒。可以只看著水面。',target:20,route:'沿湖畔支路走向棧道，可坐下聆聽，也能從開口登船。',point:{x:-20.5,z:8.9}},
 {id:'release',title:'給自己留一句話',description:'走進神廟內殿，選一句想送給自己的話；也可以寫下片刻念頭，再輕輕寄放。',target:1,route:'穿過第二座鳥居，走上斜坡，進入神廟內殿。',point:{x:2,z:-15.4}}
];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function validMetrics(m){return m&&METRICS.every(k=>Number.isFinite(m[k.id])&&m[k.id]>=0&&m[k.id]<=10);}
export function comparison(session){return METRICS.map(m=>({...m,before:session?.before?.[m.id]??null,after:session?.after?.[m.id]??null,delta:validMetrics(session?.before)&&validMetrics(session?.after)?session.after[m.id]-session.before[m.id]:null}));}
export function createJourney({storage=null,now=Date.now()}={}){
 let data={version:1,current:null,history:[]},last=null,saveError=!storage,elapsedSinceSave=0;
 function validSession(s){return s&&typeof s.id==='string'&&['before','exploring','after','complete'].includes(s.stage)&&Number.isFinite(s.elapsed)&&s.elapsed>=0&&s.elapsed<86400&&Array.isArray(s.tasks)&&s.tasks.length===TASKS.length&&TASKS.every(t=>s.tasks.some(v=>v.id===t.id&&['todo','done','skipped'].includes(v.status)&&Number.isFinite(v.progress)&&v.progress>=0))&&(!s.before||validMetrics(s.before))&&(!s.after||validMetrics(s.after));}
 try{last=storage?.getItem(JOURNEY_KEY)??null;const old=last?JSON.parse(last):null;if(old?.version===1&&Array.isArray(old.history)&&(!old.current||validSession(old.current))){data={version:1,current:old.current,history:old.history.filter(validSession).slice(-20)};}}catch{saveError=true;}
 function save(){try{if(!storage){saveError=true;return false;}if(storage.getItem(JOURNEY_KEY)!==last){saveError=true;return false;}const raw=JSON.stringify(data);storage.setItem(JOURNEY_KEY,raw);last=raw;return true;}catch{saveError=true;return false;}}
 const changes=[];
 function task(id){return data.current?.tasks.find(t=>t.id===id);}
 function complete(id){const t=task(id);if(!t||t.status!=='todo')return false;t.status='done';t.progress=TASKS.find(x=>x.id===id).target;t.at=data.current.elapsed;changes.push(id);save();return true;}
 const api={data,save,get current(){return data.current;},get history(){return data.history;},get storageNote(){return saveError?'目前無法保存感受紀錄，仍可完成這次探索。':'任務與自評只保存在這個瀏覽器；寄放的自由文字不會保存。';},
 start(at=Date.now()){if(data.current&&data.current.stage!=='complete')return false;data.current={id:String(at)+'-'+data.history.length,startedAt:at,endedAt:null,stage:'before',elapsed:0,before:null,after:null,visual:false,focusDeerId:null,resonance:false,tasks:TASKS.map(t=>({id:t.id,status:'todo',progress:0,at:null}))};save();return true;},
 begin(metrics=null){if(data.current?.stage!=='before')return false;data.current.before=validMetrics(metrics)?{...metrics}:null;data.current.stage='exploring';save();return true;},
 survey(){if(data.current?.stage!=='exploring')return false;data.current.stage='after';save();return true;},
 resume(){if(data.current?.stage==='after'){data.current.stage='exploring';save();}},
 finish(metrics=null,at=Date.now()){const s=data.current;if(s?.stage!=='after')return false;s.after=validMetrics(metrics)?{...metrics}:null;s.stage='complete';s.endedAt=at;if(!data.history.some(h=>h.id===s.id))data.history.push(structuredClone(s));data.history=data.history.slice(-20);save();return true;},
 setVisual(value){if(data.current){data.current.visual=!!value;save();}},
 skip(id){const t=task(id);if(t&&t.status==='todo'){t.status='skipped';save();return true;}return false;},
 retry(id){const t=task(id);if(t&&t.status==='skipped'){t.status='todo';t.progress=0;save();}},
 signal(type){if(data.current?.stage!=='exploring')return;if(type==='fed')complete('deer');if(type==='resonance')data.current.resonance=true;},
 release(inShrine){if(data.current?.stage!=='exploring'||!inShrine)return false;return complete('release');},
 takeCompletions(){return changes.splice(0);},
 next(){return TASKS.find(t=>task(t.id)?.status==='todo')??null;},
 summary(s=data.current){return{done:s?.tasks.filter(t=>t.status==='done').length??0,skipped:s?.tasks.filter(t=>t.status==='skipped').length??0,total:TASKS.length,seconds:s?.elapsed??0};},
 tick(dt,c={}){const s=data.current;if(s?.stage!=='exploring'||!(dt>0))return;dt=clamp(dt,0,.1);s.elapsed+=dt;
  const progress=(id,condition)=>{const t=task(id),definition=TASKS.find(d=>d.id===id);if(t?.status!=='todo'||!condition)return;t.progress=Math.min(definition.target,t.progress+dt);if(t.progress>=definition.target-1e-6)complete(id);};
  progress('arrival',c.still&&c.player&&Math.hypot(c.player.x-2,c.player.z-25)<4.5&&!c.aboard);
  progress('listen',c.still&&(s.visual||c.soundOn));
  progress('deer',c.still&&c.nearDeer&&!c.aboard);
  progress('resonance',s.resonance&&c.still);
  progress('lake',c.lakeSeated||c.aboard&&c.boatStopped&&c.boatDistance>6);
  elapsedSinceSave+=dt;if(elapsedSinceSave>8){save();elapsedSinceSave=0;}
 }
 };
 return api;
}
