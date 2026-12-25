// A quiet, local, persistent world. One mountain day is five active minutes.
export const WORLD_KEY='yuko.deer-world.v1';
export const DAY=300,MAX_DEER=12,MAX_AWAY=1800;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const HOME=[
 {id:'mio',name:'澪',sex:'female',adult:1.04,age:24,x:7.7,z:1,trait:'溫柔',mother:null,buddy:'saku'},
 {id:'saku',name:'朔',sex:'male',adult:.92,age:25,x:7.7,z:7.5,trait:'好奇',mother:null,buddy:'mio'},
 {id:'arashi',name:'嵐',sex:'male',adult:.98,age:26,x:-3.4,z:.5,trait:'獨立',mother:null,buddy:'kiri'},
 {id:'kiri',name:'霧',sex:'female',adult:.94,age:7,x:11.5,z:2.8,trait:'安靜',mother:'mio',buddy:'arashi'},
 {id:'komugi',name:'小麥',sex:'female',adult:.88,age:4,x:10.5,z:10.8,trait:'活潑',mother:'mio',buddy:'wakaba'},
 {id:'wakaba',name:'若葉',sex:'male',adult:.9,age:2.8,x:6.3,z:11,trait:'頑皮',mother:'mio',buddy:'komugi'},
 {id:'suzu',name:'鈴',sex:'female',adult:.96,age:7,x:-4.8,z:5.2,trait:'親人',mother:null,buddy:'kohaku'},
 {id:'kohaku',name:'琥珀',sex:'male',adult:.9,age:2,x:-2.8,z:9,trait:'害羞',mother:'suzu',buddy:'suzu'}
];
export function deerScale(d){return d.adult*(.4+.6*clamp(d.age/12,0,1));}
export function ageLabel(d){return d.age<5?'鹿仔':d.age<12?'幼鹿':'成鹿';}
export const activityLabel={wander:'散步',graze:'低頭覓食',rest:'安靜休息',drink:'走向飲水處',play:'玩落葉',chase:'與同伴追逐',nuzzle:'陪伴同伴',spar:'輕輕頂撞',retreat:'退讓',reconcile:'恢復平靜',follow:'跟著媽媽',approach:'跟隨仙貝',eat:'吃仙貝'};
export function createLife({snapshot=null,now=Date.now(),seed=92317}={}){
 const fresh=()=>({version:1,clock:0,savedAt:now,seed,sequence:0,nextSocial:8,socialRounds:0,nextBirth:1,log:[],deer:HOME.map((d,i)=>({...d,homeX:d.x,homeZ:d.z,energy:.65+i*.025,hunger:.2,thirst:.15,activity:i===2?'rest':i===4?'play':'wander',until:12+i*4,bonds:{[d.buddy]:.65},pregnancy:d.id==='mio'?{due:240,father:'saku'}:null,birthCooldown:0,growthStage:d.age<5?0:d.age<12?1:2}))});
 function valid(s){return s?.version===1&&Number.isFinite(s.clock)&&s.clock>=0&&s.clock<1e9&&Number.isFinite(s.savedAt)&&Number.isInteger(s.sequence)&&s.sequence>=0&&Number.isInteger(s.seed)&&Number.isInteger(s.nextBirth)&&s.nextBirth>0&&Number.isFinite(s.nextSocial)&&Array.isArray(s.deer)&&s.deer.length>=8&&s.deer.length<=MAX_DEER&&new Set(s.deer.map(d=>d.id)).size===s.deer.length&&s.deer.every(d=>d&&typeof d.id==='string'&&typeof d.name==='string'&&d.name.length<30&&Number.isFinite(d.age)&&d.age>=0&&Number.isFinite(d.adult)&&d.adult>=.6&&d.adult<=1.2&&Number.isFinite(d.x)&&Number.isFinite(d.z)&&d.x>-11.5&&d.x<25&&d.z>-34&&d.z<40&&d.bonds&&typeof d.bonds==='object'&&['male','female'].includes(d.sex)&&['energy','hunger','thirst','until','birthCooldown','growthStage'].every(k=>Number.isFinite(d[k]))&&(!d.pregnancy||Number.isFinite(d.pregnancy.due)))&&Array.isArray(s.log);}
 let world=valid(snapshot)?structuredClone(snapshot):fresh();
 world.log=world.log.filter(e=>typeof e.text==='string'&&Number.isFinite(e.id)).slice(-24);
 for(const [i,d] of world.deer.entries()){const original=HOME.find(o=>o.id===d.id),mom=world.deer.find(o=>o.id===d.mother);if(!Number.isFinite(d.homeX))d.homeX=original?.x??clamp((mom?.homeX??d.x)+Math.sin(i*2.4)*3.3,-8,18);if(!Number.isFinite(d.homeZ))d.homeZ=original?.z??clamp((mom?.homeZ??d.z)+Math.cos(i*2.4)*3.3,-3,20);}
 const returning=valid(snapshot),before=world.sequence;
 const away=returning?clamp((now-world.savedAt)/1000,0,MAX_AWAY):0;
 function rand(){world.seed=(Math.imul(world.seed||seed,1664525)+1013904223)>>>0;return world.seed/4294967296;}
 function note(type,text,ids=[]){const event={id:++world.sequence,at:world.clock,type,text,ids};world.log.push(event);world.log=world.log.slice(-24);return event;}
 const byId=id=>world.deer.find(d=>d.id===id);
 function set(d,activity,duration,partner=null){d.activity=activity;d.until=world.clock+duration;d.partner=partner;d.contactAt=null;}
 function birth(mother){const bornAt=mother.pregnancy.due;if(world.deer.length>=MAX_DEER){mother.pregnancy=null;return;}const father=byId(mother.pregnancy.father);const count=world.nextBirth++,name=['芽衣','露','木葉','晴'][count-1]??'新葉'+count;const baby={id:'fawn-'+count,name,sex:rand()<.5?'female':'male',adult:clamp((mother.adult+(father?.adult??.92))/2,.85,1.02),age:Math.max(0,(world.clock-bornAt)/DAY),homeX:clamp((mother.homeX??mother.x)+Math.sin(count*2.4)*3.3,-8,18),homeZ:clamp((mother.homeZ??mother.z)+Math.cos(count*2.4)*3.3,-3,20),x:mother.x+.8,z:mother.z+.6,trait:['好奇','害羞','活潑'][Math.floor(rand()*3)],mother:mother.id,buddy:mother.id,energy:.85,hunger:.2,thirst:.1,activity:'follow',until:world.clock+60,bonds:{[mother.id]:1},pregnancy:null,birthCooldown:world.clock+DAY*8,growthStage:0};world.deer.push(baby);mother.pregnancy=null;mother.birthCooldown=world.clock+DAY*6;mother.bonds[baby.id]=1;const birthEvent=note('birth',mother.name+'身邊多了一隻新生小鹿「'+baby.name+'」。',[mother.id,baby.id]);birthEvent.at=bornAt;}
 function advanceLife(dt){world.clock+=dt;for(const d of [...world.deer]){
  d.age+=dt/DAY;const stage=d.age<5?0:d.age<12?1:2;if(stage>d.growthStage){d.growthStage=stage;note('growth',d.name+(stage===1?'長成了幼鹿，開始更遠地探索。':'已長成成鹿，仍會記得熟悉的同伴。'),[d.id]);}
  const resting=d.activity==='rest';d.energy=clamp(d.energy+dt*(resting?.012:-.0012),0,1);d.hunger=clamp(d.hunger+dt*(d.activity==='graze'?-.016:.0016),0,1);d.thirst=clamp(d.thirst+dt*.0012,0,1);
  if(d.pregnancy&&world.clock>=d.pregnancy.due)birth(d);
 }
 }
 // Offline life advances once, within a finite bound; no hunger/death penalty.
 if(away){advanceLife(away);for(const d of world.deer){d.energy=Math.max(.65,d.energy);d.hunger=Math.min(.4,d.hunger);d.thirst=Math.min(.35,d.thirst);set(d,d.age<2?'follow':'wander',8+rand()*14);}}
 if(!world.log.length)note('arrival','鹿群有自己的步調。先認識澪、若葉與牠們的同伴。');
 const reunion=returning?world.log.filter(e=>e.id>before):[];
 function choose(d){
  if(d.age<2&&byId(d.mother)&&rand()<.7)return set(d,'follow',18+rand()*15,d.mother);
  if(d.energy<.32)return set(d,'rest',22+rand()*20);
  if(d.thirst>.62)return set(d,'drink',55);
  if(d.hunger>.6)return set(d,'graze',18+rand()*14);
  const choices=d.trait==='活潑'||d.trait==='頑皮'?['wander','play','play','graze','rest']:['wander','wander','graze','rest','play'];set(d,choices[Math.floor(rand()*choices.length)],18+rand()*22);
 }
 function pair(excluded){
  const available=world.deer.filter(d=>!excluded.has(d.id)&&['wander','graze','play','rest','follow'].includes(d.activity)&&d.energy>.35);
  if(available.length<2)return;
  world.socialRounds=(world.socialRounds??0)+1;const males=available.filter(d=>d.sex==='male'&&d.age>=12);const contest=world.socialRounds%3===0&&males.length>=2;const a=contest?males[0]:available[Math.floor(rand()*available.length)];const options=available.filter(d=>d!==a&&(!contest||males.includes(d))&&Math.hypot(a.x-d.x,a.z-d.z)<14).sort((p,q)=>(p.id===a.buddy?-1:0)-(q.id===a.buddy?-1:0)||Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(a.x-q.x,a.z-q.z));
  const b=options[0];if(!b)return;const adultMales=a.sex==='male'&&b.sex==='male'&&a.age>=12&&b.age>=12;const action=adultMales&&(contest||rand()<.55)?'spar':a.age<12&&b.age<12?'chase':'nuzzle';set(a,action,52,b.id);set(b,action,52,a.id);
 }
 function touch(id){const d=byId(id),p=byId(d?.partner);if(!d||!p||d.contactAt!=null||p.partner!==d.id)return;
  d.contactAt=p.contactAt=world.clock;d.until=p.until=world.clock+(d.activity==='spar'?4:d.activity==='chase'?12:8);d.bonds[p.id]=clamp((d.bonds[p.id]??.2)+.12,0,1);p.bonds[d.id]=clamp((p.bonds[d.id]??.2)+.12,0,1);
  note(d.activity,d.activity==='spar'?d.name+'與'+p.name+'短暫頂撞，稍後會各自退讓。':d.activity==='chase'?d.name+'和'+p.name+'追著落葉玩。':d.name+'靠近'+p.name+'，安靜地互相陪伴。',[d.id,p.id]);
  if(d.activity!=='spar'&&d.sex!==p.sex&&d.age>=12&&p.age>=12){const female=d.sex==='female'?d:p,male=d.sex==='male'?d:p;const related=male.mother===female.id||female.mother===male.id||female.mother&&female.mother===male.mother;if(!related&&!female.pregnancy&&female.birthCooldown<=world.clock&&world.deer.length<MAX_DEER&&(female.bonds[male.id]??0)>.5){female.pregnancy={due:world.clock+DAY*2,father:male.id};note('expecting',female.name+'與'+male.name+'愈來愈親近，鹿群正等待新的生命。',[female.id,male.id]);}}
 }
 const api={world,returning,away,reunion,byId,touch,choose,
  tick(dt,{excluded=new Set()}={}){if(!(dt>0))return;advanceLife(Math.min(dt,1));for(const d of world.deer){if(excluded.has(d.id))continue;if(world.clock>=d.until){if(d.activity==='spar'&&d.contactAt!=null)set(d,'retreat',4,d.partner);else if(d.activity==='retreat'){note('peace',d.name+'退開幾步，鹿群又恢復平靜。',[d.id]);set(d,'reconcile',8,d.partner);}else if(['nuzzle','chase','reconcile'].includes(d.activity)){d.returnHome=true;set(d,'wander',25);}else choose(d);}}if(world.clock>=world.nextSocial){pair(excluded);world.nextSocial=world.clock+25+rand()*20;}},
  drank(id){const d=byId(id);if(d)d.thirst=Math.max(0,d.thirst-.035);},
  fed(id){const d=byId(id);if(d){d.hunger=Math.max(0,d.hunger-.35);d.bonds.visitor=clamp((d.bonds.visitor??0)+.08,0,1);}},
  snapshot(at=Date.now()){return structuredClone({...world,savedAt:at});}
 };
 return api;
}
export function loadWorld(storage,now=Date.now()){
 let raw=null,snapshot=null,error=!storage;try{raw=storage?.getItem(WORLD_KEY)??null;snapshot=raw?JSON.parse(raw):null;}catch{error=true;}
 const life=createLife({snapshot,now});let last=raw;
 return {life,get status(){return error?'記憶暫時無法保存；仍可繼續散步。':'鹿群記憶保存在這個瀏覽器。'},save(at=Date.now()) {if(!storage){error=true;return false;}try{const current=storage.getItem(WORLD_KEY);if(current!==last){error=true;return false;}const next=JSON.stringify(life.snapshot(at));storage.setItem(WORLD_KEY,next);last=next;return true;}catch{error=true;return false;}}};
}
