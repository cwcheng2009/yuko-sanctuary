import * as T from './three.js?v=wellbeing5';
import {GLTFLoader} from './GLTFLoader.js?v=wellbeing5';
import {clone as cloneSkeleton} from './SkeletonUtils.js?v=wellbeing5';
import {obstacles,floorAt} from './navigation.mjs?v=wellbeing5';
import {clearLineTo} from './interaction.mjs?v=wellbeing5';
import {safeDeerGround,planDeerPath,clearDeerLine} from './deer-path.mjs?v=wellbeing5';
import {loadWorld,deerScale,ageLabel} from './deer-life.mjs?v=wellbeing5';
const WALK_SPEED=.23/(.9*2/3)*1.35;
const damp=(a,b,k,dt)=>T.MathUtils.lerp(a,b,1-Math.exp(-k*dt));
const turn=(a,b,max)=>a+T.MathUtils.clamp(Math.atan2(Math.sin(b-a),Math.cos(b-a)),-max,max);
const DRINK={x:8.6,z:15.5};
export function createDeer(scene,options={}){
 let storage=options.storage;if(storage===undefined)try{storage=globalThis.localStorage;}catch{storage=null;}
 const memory=loadWorld(storage,options.now??Date.now()),life=memory.life,deer=[];
 let invited=null,event=null,food=null,lastFood=null,foodSpeed=0,asset=null,saveTime=0;
 const leaves=new T.Group();leaves.name='deer-play-leaves';leaves.userData.dynamic=true;scene.add(leaves);
 const leafMat=new T.MeshStandardMaterial({color:'#b67b3d',roughness:1,side:T.DoubleSide});
 for(let i=0;i<12;i++){const m=new T.Mesh(new T.CircleGeometry(.09,5),leafMat);m.position.set(6.7+Math.sin(i*2.4)*.8,.035,10.4+Math.cos(i*2.4)*.8);m.rotation.set(-Math.PI/2,i,.2);m.scale.set(.5,1,1);leaves.add(m);}
 const pool=new T.Group();pool.name='deer-drinking-basin';pool.userData.dynamic=true;pool.position.set(DRINK.x,0,DRINK.z);scene.add(pool);
 const stone=new T.MeshStandardMaterial({color:'#7a8580',roughness:.92});const rim=new T.Mesh(new T.TorusGeometry(.66,.12,8,24),stone);rim.rotation.x=Math.PI/2;rim.position.y=.18;pool.add(rim);
 const water=new T.Mesh(new T.CircleGeometry(.65,32),new T.MeshStandardMaterial({color:'#56968d',roughness:.2,metalness:.3}));water.rotation.x=-Math.PI/2;water.position.y=.18;pool.add(water);obstacles.push({x:DRINK.x,z:DRINK.z,w:1.3,d:1.3});
 function modelFor(d){if(!asset)return;const model=cloneSkeleton(asset.scene);model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});d.root.add(model);d.model=model;d.mixer=new T.AnimationMixer(model);d.actions=Object.fromEntries(asset.animations.map(clip=>{const a=d.mixer.clipAction(clip);a.setEffectiveWeight(clip.name==='Idle'?1:0);a.play();return[clip.name,a];}));d.actions.Walk_Mocap.time=(deer.indexOf(d)*.37)%1.8;d.mixer.update(0);}
 function spawn(record){
  const root=new T.Group();root.name='sika-deer-'+record.id;root.userData.dynamic=true;root.userData.deerId=record.id;root.scale.setScalar(deerScale(record));
  let point={x:record.x,z:record.z};const mother=deer.find(d=>d.life.id===record.mother);if(mother&&record.age<.05)point={x:mother.root.position.x+.9,z:mother.root.position.z+.7};
  for(let i=0;i<80;i++){const a=i*2.4,r=Math.floor(i/8)*.35,p=i?{x:point.x+Math.sin(a)*r,z:point.z+Math.cos(a)*r}:point;if(safeDeerGround(p.x,p.z)&&deer.every(d=>Math.hypot(p.x-d.root.position.x,p.z-d.root.position.z)>.65)){point=p;break;}}
  if(!safeDeerGround(point.x,point.z))point={x:6.5,z:12.5};root.position.set(point.x,0,point.z);record.x=point.x;record.z=point.z;scene.add(root);
  const collision={x:point.x,z:point.z,w:.56*deerScale(record),d:.56*deerScale(record),wildlife:true};obstacles.push(collision);
  const playLeaf=leaves.children[deer.length%leaves.children.length];playLeaf.position.set(point.x+.4,.035,point.z+.35);const d={playLeaf,root,life:record,route:{cx:record.homeX??point.x,cz:record.homeZ??point.z,scale:deerScale(record),age:ageLabel(record)},collision,state:'walk',stateTime:0,cooldown:0,meals:0,steps:0,moving:false,speed:0,animSpeed:0,walkWeight:0,path:[],repath:0,foodSettled:0,waypoint:null,goalCount:deer.length,avoid:0,avoidUntil:0,blocked:0};deer.push(d);modelFor(d);return d;
 }
 for(const record of life.world.deer)spawn(record);
 function nearest(target,range=12,available=false){if(!target||floorAt(target.x,target.z)!==0)return null;return deer.filter(d=>(!available||d.cooldown<=0)&&Math.hypot(d.root.position.x-target.x,d.root.position.z-target.z)<=range).sort((a,b)=>Math.hypot(a.root.position.x-target.x,a.root.position.z-target.z)-Math.hypot(b.root.position.x-target.x,b.root.position.z-target.z))[0]??null;}
 function cancel(){const had=!!food||!!invited;if(invited){invited.state='walk';invited.stateTime=0;invited.path=[];}invited=null;food=lastFood=null;if(had)event='cancelled';}
 function presentFood(target){if(!safeDeerGround(target.x,target.z,.08))return false;food={x:target.x,y:target.y??1.05,z:target.z};lastFood={...food};return true;}
 function moveFood(target){if(!food||!safeDeerGround(target.x,target.z,.08))return false;Object.assign(food,{x:target.x,z:target.z,y:target.y??1.05});return true;}
 function clearStep(d,x,z,player){if(!safeDeerGround(x,z))return false;if(player){const next=Math.hypot(x-player.x,z-player.z),current=Math.hypot(d.root.position.x-player.x,d.root.position.z-player.z);if(next<1.05&&next<=current+.00001)return false;}return !deer.some(other=>other!==d&&Math.hypot(x-other.root.position.x,z-other.root.position.z)<.46*(d.route.scale+other.route.scale));}
 function navigate(d,goal,stop,dt,player,pace=1){
  const p=d.root.position,dist=Math.hypot(goal.x-p.x,goal.z-p.z);if(dist<=stop+.04){d.speed=damp(d.speed,0,7,dt);return 0;}
  let target=goal;
  if(!clearDeerLine(p,goal,stop,player)){
   if(d.repath<=0||Math.hypot((d.pathGoal?.x??999)-goal.x,(d.pathGoal?.z??999)-goal.z)>.8){d.path=planDeerPath(p,goal,Math.max(stop+.10,.45),player);d.pathGoal={...goal};d.repath=1.8;}
   while(d.path.length&&Math.hypot(d.path[0].x-p.x,d.path[0].z-p.z)<.14)d.path.shift();target=d.path[0];
   if(!target){d.speed=damp(d.speed,0,8,dt);d.blocked+=dt;return 0;}
  }
  const heading=Math.atan2(target.x-p.x,target.z-p.z);const alignment=.18+.82*Math.max(0,Math.cos(heading-d.root.rotation.y));const desiredSpeed=Math.min(.46*pace*Math.sqrt(d.route.scale)*alignment,Math.sqrt(Math.max(0,dist-stop)*.8));d.speed=damp(d.speed,desiredSpeed,3.5,dt);
  let offset=d.avoidUntil>life.world.clock?d.avoid:0;
  if(!clearStep(d,p.x+Math.sin(heading+offset)*.42,p.z+Math.cos(heading+offset)*.42,player)){
   const preferred=(deer.indexOf(d)%2?1:-1);
   const candidate=[preferred*.8,-preferred*.8,preferred*1.35,-preferred*1.35].find(o=>clearStep(d,p.x+Math.sin(heading+o)*.42,p.z+Math.cos(heading+o)*.42,player));
   if(candidate!=null){offset=d.avoid=candidate;d.avoidUntil=life.world.clock+1.2;}
  }
  // Turn even while temporarily blocked; never alternate two avoidance sides per frame.
  d.root.rotation.y=turn(d.root.rotation.y,heading+offset,dt*1.7);
  const angle=d.root.rotation.y,step=Math.min(dist-stop,d.speed*dt),x=p.x+Math.sin(angle)*step,z=p.z+Math.cos(angle)*step;
  if(clearStep(d,x,z,player)){p.set(x,0,z);d.steps+=step;d.blocked=0;return step;}
  d.speed=damp(d.speed,0,10,dt);d.blocked+=dt;return 0;

 }
 function wanderGoal(d){if(d.life.returnHome){if(Math.hypot(d.root.position.x-d.route.cx,d.root.position.z-d.route.cz)>1&&safeDeerGround(d.route.cx,d.route.cz))return{x:d.route.cx,z:d.route.cz};d.life.returnHome=false;}const a=(d.goalCount++*2.39996+deer.indexOf(d)),r=1.2+(d.goalCount%4)*.5,home=d.life.age<2?life.byId(d.life.mother)??d.route:d.route;
  for(let j=0;j<12;j++){const p={x:(home.x??home.cx)+Math.cos(a+j)*r,z:(home.z??home.cz)+Math.sin(a+j)*r};if(safeDeerGround(p.x,p.z))return p;}return{x:d.root.position.x,z:d.root.position.z};}
 function socialTarget(d){const other=deer.find(o=>o.life.id===d.life.partner);if(!other)return null;const a=d.life.activity,p=other.root.position,dist=d.root.position.distanceTo(p);
  const close=(a==='chase'?1.8:.70*(d.route.scale+other.route.scale));if(['nuzzle','spar','chase'].includes(a)&&dist<close)life.touch(d.life.id);
  if(a==='retreat')return{target:{x:d.root.position.x+(d.root.position.x-p.x)*1.5,z:d.root.position.z+(d.root.position.z-p.z)*1.5},stop:.2,pace:.7};
  if(a==='reconcile'||a==='nuzzle'&&d.life.contactAt!=null||a==='spar'&&d.life.contactAt!=null){d.root.rotation.y=turn(d.root.rotation.y,Math.atan2(p.x-d.root.position.x,p.z-d.root.position.z),.018);return null;}
  if(a==='chase'&&d.life.contactAt!=null){const leader=d.life.id<other.life.id;if(leader){if(!d.waypoint||Math.hypot(d.waypoint.x-d.root.position.x,d.waypoint.z-d.root.position.z)<.5)d.waypoint=wanderGoal(d);return{target:d.waypoint,stop:.15,pace:1.2};}return{target:p,stop:1.1,pace:1.1};}
  return{target:p,stop:.64*(d.route.scale+other.route.scale),pace:.85};
 }
 function animate(d,traveled,dt,reduced,grazing){if(!d.mixer||!(dt>0))return;
  if(reduced){for(const [n,a]of Object.entries(d.actions))a.setEffectiveWeight(n==='Idle'?1:0);d.mixer.update(0);return;}
  // Distance-driven cadence, smoothed independently of the behavior selector.
  const velocity=traveled/dt;d.animSpeed=damp(d.animSpeed,velocity,8,dt);const walking=d.animSpeed>.025;const goal=walking?'Walk_Mocap':d.state==='eat'?'Eat':grazing?'Graze':'Idle';
  for(const [name,a]of Object.entries(d.actions))a.setEffectiveWeight(damp(a.getEffectiveWeight(),name===goal?1:0,5,dt));
  const walk=d.actions.Walk_Mocap;walk.timeScale=Math.max(.08,d.animSpeed/(WALK_SPEED*d.route.scale));d.mixer.update(dt);d.animation=goal;
  // Small whole-head gestures use the neck bone after the base pose, with no leg overrides.
  const neck=d.model?.getObjectByName('neck');if(neck&&d.life.contactAt!=null){const elapsed=life.world.clock-d.life.contactAt;if(d.life.activity==='spar')neck.rotateX(.12+Math.sin(elapsed*2)*.08);else if(d.life.activity==='nuzzle')neck.rotateY(Math.sin(elapsed*1.4)*.10);}
 }
 const api={deer,life,memory,modelLoaded:false,loadError:null,get invited(){return invited;},get food(){return food;},nearest,presentFood,moveFood,cancel,takeEvent(){const e=event;event=null;return e;},offer:presentFood,
  save(){return memory.save();},
  update(t,dt,reduced,player){dt=Math.max(0,Math.min(.1,dt));if(!(dt>0))return;
   if(!reduced)life.tick(dt,{excluded:new Set(invited?[invited.life.id]:[])});
   for(const r of life.world.deer)if(!deer.some(d=>d.life.id===r.id))spawn(r);
   foodSpeed=food&&lastFood?Math.hypot(food.x-lastFood.x,food.y-lastFood.y,food.z-lastFood.z)/dt:0;if(food)lastFood={...food};
   if(food&&invited&&invited.state==='approach'&&(invited.blocked>3||invited.stateTime>15)){const candidate=nearest(food,12,true);if(candidate&&candidate!==invited&&candidate.root.position.distanceTo(new T.Vector3(food.x,0,food.z))+.3<invited.root.position.distanceTo(new T.Vector3(food.x,0,food.z))){invited.state='walk';invited=candidate;invited.state='approach';invited.stateTime=0;invited.foodSettled=0;invited.path=[];invited.repath=0;}}
   if(food&&!invited){const d=nearest(food,12,true);if(d){invited=d;d.state='approach';d.stateTime=0;d.foodSettled=0;d.path=[];d.repath=0;event='following';}}
   for(const d of deer){d.stateTime+=dt;d.cooldown=Math.max(0,d.cooldown-dt);d.repath=Math.max(0,d.repath-dt);d.route.scale=deerScale(d.life);d.route.age=ageLabel(d.life);d.root.scale.setScalar(d.route.scale);let traveled=0,grazing=false;
    if(d===invited&&food){const dist=Math.hypot(food.x-d.root.position.x,food.z-d.root.position.z),stop=.78*d.route.scale;
     if(d.state==='eat'&&(dist>stop+.32||foodSpeed>.25)){d.state='approach';d.stateTime=0;d.foodSettled=0;event='following';}
     if(d.state==='approach'){
      if(dist<=stop+.13&&foodSpeed<.15&&Math.abs(food.y-1.08*d.route.scale)<.24&&clearLineTo(d.root.position,{position:food})){d.foodSettled+=dt;if(d.foodSettled>=.65){d.state='eat';d.stateTime=0;event='eating';}}
      else {d.foodSettled=0;if(!reduced&&dist>stop)traveled=navigate(d,food,stop,dt,player);}
     }else if(d.state==='eat'&&d.stateTime>=2.8){d.meals++;life.fed(d.life.id);d.cooldown=16;d.state='rest';d.stateTime=0;invited=null;food=lastFood=null;event='fed';}
     if(d===invited&&!traveled&&food)d.root.rotation.y=turn(d.root.rotation.y,Math.atan2(food.x-d.root.position.x,food.z-d.root.position.z),dt*1.6);
    }else if(!reduced){d.state=d.life.activity;
     const a=d.life.activity;if(a!==d.previousActivity){d.waypoint=null;d.path=[];d.repath=0;d.previousActivity=a;}let task=null;
     if(['chase','nuzzle','spar','retreat','reconcile'].includes(a))task=socialTarget(d);
     else if(a==='follow'){const mom=deer.find(o=>o.life.id===d.life.mother);if(mom)task={target:mom.root.position,stop:1.2,pace:.85};}
     else if(a==='drink'){const spot={x:DRINK.x,z:DRINK.z-1.2},dist=Math.hypot(spot.x-d.root.position.x,spot.z-d.root.position.z);if(dist>.2)task={target:spot,stop:.12,pace:.8};else{grazing=true;life.drank(d.life.id);d.root.rotation.y=turn(d.root.rotation.y,Math.atan2(DRINK.x-d.root.position.x,DRINK.z-d.root.position.z),dt);}}
     else if(a==='wander'||a==='play'){if(!d.waypoint||Math.hypot(d.waypoint.x-d.root.position.x,d.waypoint.z-d.root.position.z)<.55||d.blocked>2){d.waypoint=wanderGoal(d);if(a==='play'){const leaf=d.playLeaf.position,angle=d.goalCount*2.4;for(let n=0;n<8;n++){const candidate={x:leaf.x+Math.sin(angle+n)*.6,z:leaf.z+Math.cos(angle+n)*.6};if(safeDeerGround(candidate.x,candidate.z)){d.waypoint=candidate;break;}}}d.blocked=0;d.path=[];d.repath=0;}task={target:d.waypoint,stop:.12,pace:a==='play'?1.12:.82};}
     else if(a==='graze')grazing=true;
     if(food&&d!==invited&&Math.hypot(d.root.position.x-food.x,d.root.position.z-food.z)<1.8){if(!d.yieldGoal||d.yieldUntil<life.world.clock){const angle=Math.atan2(d.root.position.x-food.x,d.root.position.z-food.z);for(const offset of [0,.8,-.8,1.6,-1.6]){const p={x:d.root.position.x+Math.sin(angle+offset)*1.6,z:d.root.position.z+Math.cos(angle+offset)*1.6};if(safeDeerGround(p.x,p.z)){d.yieldGoal=p;d.yieldUntil=life.world.clock+5;break;}}}if(d.yieldGoal)task={target:d.yieldGoal,stop:.15,pace:.65};}
     if(task)traveled=navigate(d,task.target,task.stop,dt,player,task.pace);
     if(a==='play'&&traveled){const leaf=d.playLeaf;if(d.root.position.distanceTo(leaf.position)<.85){const x=leaf.position.x+Math.sin(d.root.rotation.y)*dt*.2,z=leaf.position.z+Math.cos(d.root.rotation.y)*dt*.2;if(safeDeerGround(x,z,.1)){leaf.position.x=x;leaf.position.z=z;leaf.rotation.z+=dt;}}}
    }
    d.moving=traveled>1e-6;d.collision.x=d.root.position.x;d.collision.z=d.root.position.z;d.collision.w=d.collision.d=.56*d.route.scale;d.life.x=d.root.position.x;d.life.z=d.root.position.z;animate(d,traveled,dt,reduced,grazing);
   }
   saveTime+=dt;if(saveTime>8){memory.save();saveTime=0;}
  }
 };
 api.ready=typeof document==='undefined'?Promise.resolve():new GLTFLoader().loadAsync('./assets/sika-rigged-mocap.glb?v=wellbeing5').then(gltf=>{asset=gltf;for(const d of deer)modelFor(d);api.modelLoaded=true;return gltf;}).catch(error=>{api.loadError='小鹿模型未能載入，請重新整理後再試。';console.error('Deer model load:',error);});
 return api;
}
