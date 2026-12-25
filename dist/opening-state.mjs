export const OPENING_SEEN_KEY='yuko.opening.seen.v1';
export function createOpeningState(storage=null){
 let phase='idle',mode='watch',sound=false,seen=false;
 try{seen=storage?.getItem(OPENING_SEEN_KEY)==='yes';}catch{}
 const remember=()=>{seen=true;try{storage?.setItem(OPENING_SEEN_KEY,'yes');}catch{}};
 return{get phase(){return phase;},get seen(){return seen;},get mode(){return mode;},get sound(){return sound;},
  start(nextMode='watch',withSound=false){if(phase!=='idle')return false;mode=nextMode;sound=!!withSound;phase='loading';return true;},
  play(){if(phase!=='idle'&&phase!=='error')phase='playing';},pause(){if(phase==='playing')phase='paused';},
  ended(){if(phase==='idle'||phase==='error')return;phase='ended';remember();},
  error(){if(phase!=='idle')phase='error';},
  restart(){if(phase==='idle')return false;phase='loading';return true;},
  close(){if(phase==='idle')return null;const result={enter:mode==='enter',withSound:sound};if(phase!=='error')remember();phase='idle';return result;}
 };
}
