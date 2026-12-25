import {activityLabel,ageLabel,DAY} from './deer-life.mjs?v=wellbeing5';
const $=s=>document.querySelector(s);
export function createLifePanel(wildlife,{focus,closeOthers}){
 let tracked=null,lastVersion='',lastHistory=-1;const cards=new Map();const panel=$('#herdPanel'),list=$('#deerRoster'),history=$('#deerHistory'),tag=$('#deerTag');
 const names=()=>new Map(wildlife.deer.map(d=>[d.life.id,d.life.name]));
 function card(d){const r=d.life,button=document.createElement('button');button.className='deer-card';button.type='button';button.dataset.id=r.id;button.setAttribute('aria-pressed',String(tracked===r.id));const title=document.createElement('strong');title.textContent=r.name;const detail=document.createElement('span');const map=names();detail.textContent=ageLabel(r)+' · '+r.trait+(r.mother?' · 媽媽：'+(map.get(r.mother)??'鹿群'):'');const action=document.createElement('small');action.textContent=(d===wildlife.invited?d.state==='eat'?'正在吃仙貝':'跟隨你的仙貝':activityLabel[r.activity]??'散步')+(r.pregnancy?' · 等待新生':'');button.append(title,detail,action);button.onclick=()=>{tracked=r.id;focus(d);lastVersion='';update();};return button;}
 function update(){
  $('#herdCount').textContent=wildlife.deer.length+' 隻鹿 · 山中第 '+(Math.floor(wildlife.life.world.clock/DAY)+1)+' 日';$('#herdMemory').textContent=wildlife.memory.status+' 清除網站資料會重新開始。';
  if(panel.hidden)return;
  const version=wildlife.deer.map(d=>d.life.id+':'+d.life.activity+':'+ageLabel(d.life)+':'+!!d.life.pregnancy).join('|')+tracked+wildlife.life.world.sequence+wildlife.invited?.life.id+wildlife.invited?.state;
  if(version!==lastVersion){lastVersion=version;const map=names();for(const d of wildlife.deer){const r=d.life;let button=cards.get(r.id);if(!button){button=card(d);cards.set(r.id,button);list.append(button);}button.setAttribute('aria-pressed',String(tracked===r.id));button.children[1].textContent=ageLabel(r)+' · '+r.trait+(r.mother?' · 媽媽：'+(map.get(r.mother)??'鹿群'):'');button.children[2].textContent=(d===wildlife.invited?d.state==='eat'?'正在吃仙貝':'跟隨你的仙貝':activityLabel[r.activity]??'散步')+(r.pregnancy?' · 等待新生':'');}if(lastHistory!==wildlife.life.world.sequence){lastHistory=wildlife.life.world.sequence;history.replaceChildren(...[...wildlife.life.world.log].reverse().slice(0,10).map(e=>{const li=document.createElement('li');const time=document.createElement('small');time.textContent='山中第 '+(Math.floor(e.at/DAY)+1)+' 日';const p=document.createElement('p');p.textContent=e.text;li.append(time,p);return li;}));}}
 }
 $('#herd').onclick=()=>{const open=panel.hidden;closeOthers();panel.hidden=!open;$('#herd').setAttribute('aria-expanded',String(open));if(open){update();$('#herdclose').focus();}};
 $('#herdclose').onclick=()=>{panel.hidden=true;$('#herd').setAttribute('aria-expanded','false');$('#scene').focus();};
 $('#deerUntrack').onclick=()=>{tracked=null;tag.hidden=true;};
 const returning=wildlife.life.returning;
 if(returning){$('#reunion').hidden=false;$('#reunionTitle').textContent='你回來了';$('#reunionText').textContent=wildlife.life.reunion.length?wildlife.life.reunion.map(e=>e.text).slice(-2).join(' '):'熟悉的鹿群仍在這裡，牠們會接續自己的生活。';}
 function project(camera,width,height,active){const d=wildlife.deer.find(o=>o.life.id===tracked);tag.hidden=!active||!d;if(!active||!d)return;const point=d.root.position.clone();point.y+=1.5*d.route.scale;point.project(camera);const visible=point.z<1&&Math.abs(point.x)<.92&&Math.abs(point.y)<.85;tag.classList.toggle('offscreen',!visible);if(visible){tag.style.left=(point.x*.5+.5)*width+'px';tag.style.top=(-point.y*.5+.5)*height+'px';}else{tag.style.left='50%';tag.style.top='110px';}$('#deerTagText').textContent=d.life.name+' · '+(d===wildlife.invited?d.state==='eat'?'吃仙貝':'跟隨仙貝':activityLabel[d.life.activity]??'散步')+(visible?'':' · 在附近尋找牠');}
 return {update,project,get open(){return !panel.hidden;},hide(){panel.hidden=true;$('#herd').setAttribute('aria-expanded','false');}};
}
