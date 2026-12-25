import {OPENING} from './opening-config.mjs?v=intro6';
import {createOpeningState} from './opening-state.mjs?v=intro6';
const $=s=>document.querySelector(s);
export function createOpening({onOpen,onClose,onEnter,config=OPENING}){
 let storage=null;try{storage=sessionStorage;}catch{}
 const state=createOpeningState(storage),dialog=$('#openingFilm'),video=$('#openingVideo');let slowTimer=null;
 const enabled=!!config.enabled&&!!config.src;
 const defaultEnter=$('#enter').textContent;
 function labels(){
  $('#introWatch').hidden=!enabled;$('#introReplay').hidden=!enabled;
  $('#introWatch').textContent=state.seen?'重看開場短片':'先看開場短片';
  $('#enter').textContent=enabled&&!state.seen?'觀看開場，開始旅程':defaultEnter;
 }
 function update(){
  const ended=state.phase==='ended',error=state.phase==='error',playing=state.phase==='playing';
  $('#introPause').hidden=ended||error;$('#introPause').textContent=playing?'暫停影片':'繼續播放';
  $('#introContinue').hidden=!ended&&!error;$('#introAgain').hidden=!ended;
  $('#introContinue').textContent=state.mode==='enter'?'開始舒心旅程':'返回畫面';
  $('#introSkip').textContent=state.mode==='enter'?'略過，直接開始':'返回畫面';
  $('#introTitle').classList.toggle('visible',ended||video.currentTime>=7);
  if(error)$('#introStatus').textContent='影片暫時無法載入，你仍可直接進入旅程。';
  else if(ended)$('#introStatus').textContent='準備好走進山裡了嗎？';
  else if(state.phase==='paused')$('#introStatus').textContent='影片已暫停。依自己的步調繼續。';
  else if(playing)$('#introStatus').textContent='無聲開場 · 進入後可自行開啟音景';
  labels();
 }
 function finish(){
  const result=state.close();if(!result)return;
  clearTimeout(slowTimer);video.pause();video.removeAttribute('src');video.load();
  if(dialog.open)dialog.close();document.body.classList.remove('showing-film');labels();onClose?.();
  if(result.enter)onEnter?.(result.withSound);
 }
 function play(){
  video.muted=true;video.defaultMuted=true;video.playsInline=true;
  const request=video.play();request?.catch(()=>{if(state.phase==='idle')return;state.pause();$('#introStatus').textContent='按「繼續播放」觀看短片，或直接略過。';update();});
 }
 function open(mode='watch',withSound=false){
  if(!enabled)return false;if(!state.start(mode,withSound))return true;
  onOpen?.();document.body.classList.add('showing-film');dialog.showModal();
  $('#introStatus').textContent='開場影片載入中，你可以隨時略過。';
  video.poster=config.poster||'';video.src=config.src;video.load();update();play();$('#introSkip').focus();
  slowTimer=setTimeout(()=>{if(state.phase==='loading')$('#introStatus').textContent='影片載入較慢。你可以直接進入，之後再重播。';},12000);
  return true;
 }
 video.addEventListener('playing',()=>{if(state.phase==='idle')return;clearTimeout(slowTimer);state.play();update();});
 video.addEventListener('pause',()=>{state.pause();if(state.phase!=='idle')update();});
 video.addEventListener('ended',()=>{state.ended();update();});
 video.addEventListener('error',()=>{if(state.phase==='idle')return;clearTimeout(slowTimer);state.error();update();});
 video.addEventListener('timeupdate',()=>{if(state.phase!=='idle')$('#introTitle').classList.toggle('visible',video.currentTime>=7);});
 $('#introSkip').onclick=finish;$('#introContinue').onclick=finish;
 $('#introPause').onclick=()=>{video.paused?play():video.pause();};
 $('#introAgain').onclick=()=>{state.restart();video.currentTime=0;$('#introStatus').textContent='開場影片載入中。';update();play();};
 $('#introWatch').onclick=()=>open('watch');$('#introReplay').onclick=()=>open('watch');
 dialog.addEventListener('cancel',e=>{e.preventDefault();finish();});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&dialog.open&&!video.paused)video.pause();});
 labels();
 return{state,enabled,open,requestStart(withSound){if(!enabled||state.seen)return false;return open('enter',withSound);}};
}
