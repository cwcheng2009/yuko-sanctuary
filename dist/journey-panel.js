import {createJourney,TASKS,METRICS,comparison} from './journey.mjs?v=wellbeing5';
const $=s=>document.querySelector(s);
const text=(el,value)=>{if(el.textContent!==String(value))el.textContent=String(value);};
const minutes=seconds=>Math.floor(seconds/60)+' 分 '+Math.floor(seconds%60)+' 秒';
export function createJourneyPanel({closeOthers,context,toast}){
 let storage=null;try{storage=localStorage;}catch{}
 const journey=createJourney({storage}),panel=$('#journeyPanel'),content=$('#journeyContent');let rendered='',viewingHistory=null;const cards=new Map();
 function button(label,fn,cls=''){const b=document.createElement('button');b.type='button';b.textContent=label;b.className=cls;b.onclick=fn;return b;}
 function p(value,cls=''){const el=document.createElement('p');el.textContent=value;el.className=cls;return el;}
 function open(){closeOthers();panel.hidden=false;$('#journey').setAttribute('aria-expanded','true');update();$('#journeyClose').focus();}
 function close(){panel.hidden=true;$('#journey').setAttribute('aria-expanded','false');$('#scene').focus();}
 function survey(stage){
  content.append(p(stage==='before'?'先記下此刻的感受。沒有標準答案，也可以略過。':'回望這段探索，此刻感覺如何？分數升降都可以如實記錄。','journey-lead'));
  const form=document.createElement('form');form.id='journeySurvey';
  for(const m of METRICS){const label=document.createElement('label');label.className='feeling-row';const title=document.createElement('span');title.textContent=m.label;const input=document.createElement('input');input.type='range';input.min='0';input.max='10';input.step='1';input.value='5';input.name=m.id;input.setAttribute('aria-label',m.label);const output=document.createElement('output');output.textContent='5 / 10';input.oninput=()=>output.textContent=input.value+' / 10';const anchors=document.createElement('small');anchors.textContent='0 '+m.low+'　·　10 '+m.high;label.append(title,input,output,anchors);form.append(label);}
  const submit=document.createElement('button');submit.className='journey-primary';submit.type='submit';submit.textContent=stage==='before'?'記錄感受，開始探索':'記錄感受，查看總覽';form.append(submit);
  form.onsubmit=e=>{e.preventDefault();const values=Object.fromEntries(METRICS.map(m=>[m.id,Number(form.elements.namedItem(m.id).value)]));if(stage==='before')journey.begin(values);else journey.finish(values);rendered='';update();if(stage==='before')close();};
  content.append(form,button(stage==='before'?'略過自評，開始探索':'略過自評，查看探索紀錄',()=>{if(stage==='before')journey.begin();else journey.finish();rendered='';update();if(stage==='before')close();},'journey-quiet'));
  if(stage==='after')content.append(button('繼續探索',()=>{journey.resume();rendered='';update();},'journey-quiet'));
  content.append(p('0–10 分是你的個人感受，並非經驗證的醫療量表。','journey-note'));
 }
 function history(){const sessions=journey.history;if(!sessions.length)return;const box=document.createElement('details');box.className='journey-history';const summary=document.createElement('summary');summary.textContent='這個瀏覽器的旅程紀錄 · '+sessions.length+' 次';box.append(summary);
  const paired=sessions.slice(-5).filter(s=>s.before&&s.after);if(paired.length){const mean=paired.reduce((v,s)=>v+s.after.comfort-s.before.comfort,0)/paired.length;box.append(p('最近 '+paired.length+' 次舒適度自評平均變化：'+(mean>0?'+':'')+mean.toFixed(1)+' 分。這只是個人回報的摘要。','journey-note'));}
  [...sessions].reverse().slice(0,5).forEach(s=>{const sum=journey.summary(s),delta=comparison(s)[0].delta;const b=button(new Date(s.startedAt).toLocaleDateString('zh-TW')+' · '+sum.done+'/'+sum.total+' 站'+(delta==null?' · 未填前後自評':' · 舒適度 '+(delta>0?'+':'')+delta),()=>{viewingHistory=s.id;rendered='';open();},'journey-history-row');box.append(b);});content.append(box);
 }
 function report(session){
  const sum=journey.summary(session);content.append(p('這次旅程的總覽','journey-lead'));
  const stats=document.createElement('div');stats.className='journey-stats';stats.append(p(sum.done+' / '+sum.total+' 站完成'),p(minutes(sum.seconds)),p(sum.skipped+' 站略過'));
  content.append(stats);
  const changes=comparison(session),overall=changes[0],hero=document.createElement('div');hero.className='journey-outcome';hero.append(p('整體舒適度 · 玩家自評','journey-kicker'));
  const score=document.createElement('strong');score.textContent=overall.delta==null?'尚無前後自評':overall.before+' → '+overall.after+' / 10';hero.append(score,p(overall.delta==null?'仍可回顧你的探索，不會補上推測的感受分數。':'本次變化 '+(overall.delta>0?'+':'')+overall.delta+' 分。這是你回報的感受，不代表治療效果。'));content.append(hero);
  const grid=document.createElement('div');grid.className='feeling-results';changes.slice(1).forEach(m=>{const item=document.createElement('div');item.append(p(m.label));const v=document.createElement('strong');v.textContent=m.delta==null?'未填':m.before+' → '+m.after;item.append(v,p(m.delta==null?'沒有比較資料':(m.delta>0?'+':'')+m.delta+' 分'));grid.append(item);});content.append(grid);
  content.append(p('感受可以改變，也可以沒有改變。如果此刻不舒服，可以停止任務，選擇休息或離開。','journey-note'));
  const list=document.createElement('ul');list.className='journey-report-tasks';session.tasks.forEach(t=>{const li=document.createElement('li');li.textContent=(t.status==='done'?'已完成':t.status==='skipped'?'本次略過':'尚未完成')+' · '+TASKS.find(d=>d.id===t.id).title;list.append(li);});content.append(list);
  if(viewingHistory)content.append(button('回到目前旅程',()=>{viewingHistory=null;rendered='';update();}));else content.append(button('再走一段新的旅程',()=>{journey.start();rendered='';update();},'journey-primary'));
  history();
 }
 function exploring(){
  const sum=journey.summary();content.append(p('依自己的步調，走過六個片刻。順序可以改變，也可以略過。','journey-lead'));const meter=document.createElement('progress');meter.id='journeyProgress';meter.max=6;meter.value=sum.done;meter.setAttribute('aria-label','探索任務完成進度');content.append(meter,p('','journey-progress-label'));content.lastChild.id='journeyProgressLabel';
  const list=document.createElement('div');list.id='journeyTasks';
  TASKS.forEach(def=>{const card=document.createElement('article');card.className='journey-task';const top=document.createElement('div');top.className='journey-task-top';const title=document.createElement('h3');title.textContent=def.title;const status=document.createElement('span');status.className='task-state';top.append(title,status);const description=p(def.description);const route=p(def.route,'journey-route');const progress=p('','journey-task-progress');const skip=button('這次略過',()=>{journey.skip(def.id);update();},'journey-quiet');card.append(top,description,route,progress);
   if(def.id==='listen'){card.append(button('改用安靜觀察',()=>{journey.setVisual(!journey.current.visual);update();},'journey-small'));}
   if(def.id==='lake')card.append(button('查看登船路線',()=>{$('#boatGuide').click();close();},'journey-small'));
   if(def.id==='release'){
    const form=document.createElement('div');form.className='journey-offering';const label=document.createElement('label');label.textContent='想送給自己的一句話';const select=document.createElement('select');select.id='journeyPhrase';select.setAttribute('aria-label','送給自己的一句話');['讓自己慢一點','容許自己休息','把注意帶回此刻','不寫字，只停一下'].forEach(v=>{const o=document.createElement('option');o.value=v;o.textContent=v;select.append(o);});label.append(select);const area=document.createElement('textarea');area.id='journeyThought';area.maxLength=120;area.rows=2;area.placeholder='也可寫下一個片刻念頭（不會保存）';area.setAttribute('aria-label','寄放的念頭，不會保存');const offer=button('輕輕寄放',()=>{if(journey.release(context().inShrine)){area.value='';toast('已寄放這一刻。你寫的文字沒有被保存。');update();}},'journey-small');offer.id='journeyOffer';form.append(label,area,offer,p('請在神廟內殿完成；自由文字只在這個輸入框內，提交後即清空。','journey-note'));card.append(form);
   }
   card.append(skip);list.append(card);cards.set(def.id,{card,status,progress,skip});
  });content.append(list,button('結束這一段，記錄感受',()=>{journey.survey();rendered='';update();},'journey-primary'));history();
 }
 function render(){const stage=journey.current?.stage??'intro',key=stage+':'+viewingHistory;if(key===rendered)return;rendered=key;cards.clear();content.replaceChildren();
  if(viewingHistory){const s=journey.history.find(h=>h.id===viewingHistory);if(s){report(s);return;}viewingHistory=null;}
  if(stage==='intro'){content.append(p('把一趟散步，變成可回顧的舒心旅程。','journey-lead'),p('鳥居停留、留意感官、陪伴小鹿、敲響小物、與湖面相處、在神廟留一句話。'),p('總覽會顯示任務進度，以及你體驗前後自行回報的感受變化。'),button('開始舒心旅程',()=>{journey.start();rendered='';update();},'journey-primary'));history();}
  else if(stage==='before'||stage==='after')survey(stage);else if(stage==='complete')report(journey.current);else exploring();
 }
 function update(){render();const s=journey.current,sum=journey.summary();const active=s?.stage==='exploring';$('#journeyTrail').hidden=!active;$('#journeyHint').textContent=journey.next()?.title??'這一段已走完，可以記錄此刻感受。';text($('#journeyTrailCount'),sum.done+' / '+sum.total+' 站');text($('#journeyStorage'),journey.storageNote);
  if(!panel.hidden&&active&&!viewingHistory){text($('#journeyProgressLabel'),sum.done+' / '+sum.total+' 站完成 · '+sum.skipped+' 站略過 · 已探索 '+minutes(sum.seconds));$('#journeyProgress').value=sum.done;
   for(const def of TASKS){const t=s.tasks.find(t=>t.id===def.id),card=cards.get(def.id);if(!card)continue;card.card.dataset.state=t.status;text(card.status,t.status==='done'?'已完成':t.status==='skipped'?'已略過':'待探索');text(card.progress,t.status==='todo'&&def.target>1?'累積停留 '+Math.min(def.target,Math.floor(t.progress))+' / '+def.target+' 秒':'');card.skip.hidden=t.status==='done';text(card.skip,t.status==='skipped'?'重新安排':'這次略過');card.skip.onclick=()=>{t.status==='skipped'?journey.retry(def.id):journey.skip(def.id);update();};if(def.id==='listen'){const b=card.card.querySelector('.journey-small');text(b,s.visual?'改回聆聽聲音':'改用安靜觀察');text(card.card.querySelector('p'),s.visual?'在喜歡的位置停留觀察 15 秒，留意光影、形狀或一處細節。':def.description);}if(def.id==='release')$('#journeyOffer').disabled=!context().inShrine||t.status!=='todo';}
  }
 }
 $('#journey').onclick=()=>panel.hidden?open():close();$('#journeyClose').onclick=close;$('#journeyTrail').onclick=open;
 return{journey,update,open,close,get visible(){return !panel.hidden;},invite(){if(!journey.current){journey.start();rendered='';open();}else if(['before','after'].includes(journey.current.stage))open();}};
}
