import {registerNightLight} from './night-lighting.mjs?v=lighting7';
import * as T from './three.js?v=wellbeing5';
import {addObstacle} from './navigation.mjs?v=wellbeing5';
import {decorate} from './surfaces.js?v=wellbeing5';
import {furnishShrine} from './shrine.js?v=lighting7';
import {createNature,windPlants,lakeMaterial,fluidClouds} from './nature.js?v=wellbeing5';
export function buildWorld(scene){
const nature=createNature();
let seed=125;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};const mat=c=>{let m=new T.MeshStandardMaterial({color:c,roughness:.88});return ['#654830','#493e2d'].includes(c)?decorate(m,'wood'):c==='#526047'?decorate(m,'moss'):['#8a8d73','#64745b'].includes(c)?decorate(m,'stone'):m;};
const wood=mat('#654830'),red=mat('#9d4931'),roof=mat('#34493d'),stone=mat('#8a8d73'),ground=mat('#526047'),moss=mat('#465c3b'),bark=mat('#493e2d'),cream=mat('#cec2a0'),dark=mat('#2c3125');
function box(w,h,d,m,x,y,z,solid=false){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.receiveShadow=true;if(solid){o.castShadow=true;addObstacle(x,z,w,d)}scene.add(o);return o}
function cylinder(rt,rb,h,m,x,y,z,n=10){const o=new T.Mesh(new T.CylinderGeometry(rt,rb,h,n),m);o.position.set(x,y,z);scene.add(o);return o}
function rock(x,z,s=1){let o=new T.Mesh(new T.DodecahedronGeometry(s,0),stone);o.position.set(x,.25,z);o.scale.set(1.3,.7,.9);o.rotation.set(rand(),rand()*6,rand());scene.add(o);addObstacle(x,z,s*1.7,s*1.4)}
// A continuous walkable landscape, with a pier extending onto the lake.
box(38,1,75,ground,6.75,-.52,3);box(600,.2,600,mat('#314d43'),0,-2,0);
const waterGeometry=new T.PlaneGeometry(340,360,180,180);waterGeometry.rotateX(-Math.PI/2);const water=new T.Mesh(waterGeometry,lakeMaterial(nature));water.userData.dynamic=true;water.position.set(-181,-.45,0);scene.add(water);
const rimMat=mat('#64745b');for(let z=-40;z<45;z+=2){const o=new T.Mesh(new T.IcosahedronGeometry(1.4,0),rimMat);o.position.set(-12.4+rand()*.8,-.5,z);o.scale.set(1,.7,1);scene.add(o)}
// Distant ridgelines encircle the valley.
for(let layer=0;layer<3;layer++){for(let i=0;i<32;i++){let a=i/32*Math.PI*2;let h=24+rand()*37;let radius=110+layer*38;let o=new T.Mesh(new T.ConeGeometry(25+rand()*12,h,7),mat(new T.Color().setHSL(.4,.12,.25+layer*.08)));o.position.set(Math.cos(a)*radius,h/2-4,Math.sin(a)*radius);o.rotation.y=rand()*6;scene.add(o)}}
// Stone approach: individually varied slabs; side paths lead to the shore and bell.
for(let z=-8;z<39;z+=1.5){for(let x=0;x<4;x+=1.35){box(1.26,.10,1.38,rand()>.4?stone:rimMat,x+.6,.025,z)}}for(const z of [8,-7])for(let x=-10;x<.1;x+=1.3)box(1.2,.1,2,stone,x,.025,z);
// Lake pier with rails. The open land end stays accessible.
box(14,.3,3.6,wood,-18,.0,8);for(let x=-24.8;x< -11;x+=.45)box(.04,.04,3.6,mat('#a08a60'),x,.17,8);for(const z of [6.15,9.85]){for(let x=-24.5;x< -12;x+=2.8)box(.14,1.2,.14,wood,x,.65,z,true);if(z>9){box(3.1,.1,.1,wood,-23.25,1.1,z);box(7.2,.1,.1,wood,-15.6,1.1,z);addObstacle(-23.25,z,3.1,.15);addObstacle(-15.6,z,7.2,.15);}else{box(13,.1,.1,wood,-18.3,1.1,z);addObstacle(-18.3,z,13,.15)}}for(const z of [6.15,8,9.85])box(.14,1.2,.14,wood,-25.2,.65,z);box(.14,.10,3.7,wood,-25.2,1.1,8);addObstacle(-25.2,8,.15,3.7);
// A real timber bench supports the low listening viewpoint; the end rail stays open.
box(.65,.12,1.6,wood,-23.6,.55,8);for(const x of [-23.82,-23.38])for(const z of [7.4,8.6])box(.09,.34,.09,wood,x,.32,z);box(.10,.65,1.6,wood,-23.29,.88,8);addObstacle(-23.6,8,.75,1.7);
// Timber foundations continue through the waterline into the lake bed.
const pierPiles=[];
for(const x of [-24,-21,-18,-15,-12])for(const z of [6.65,9.35]){const pile=cylinder(.14,.18,2.6,wood,x,-1.13,z,12);pile.name='pier-pile';pierPiles.push(pile);cylinder(.149,.153,.2,dark,x,-.48,z,12);}
for(const x of [-24,-21,-18,-15,-12])box(.24,.22,3.55,wood,x,-.20,8);
for(const z of [6.65,9.35])box(13,.22,.2,wood,-18,-.32,z);
function torii(x,z,scale=1){for(const side of [-1,1]){cylinder(.23*scale,.32*scale,5.8*scale,red,x+side*2.6*scale,2.9*scale,z);addObstacle(x+side*2.6*scale,z,.65*scale,.65*scale);box(.8*scale,.45,.8*scale,dark,x+side*2.6*scale,.2,z)}box(7*scale,.3*scale,.45*scale,red,x,4.6*scale,z);box(7.8*scale,.4*scale,.7*scale,red,x,5.9*scale,z);box(8.6*scale,.18*scale,.8*scale,roof,x,6.17*scale,z);box(.24*scale,1.2*scale,.24*scale,red,x,5.15*scale,z);for(const side of [-1,1]){const tip=box(1.2*scale,.18*scale,.8*scale,roof,x+side*4.2*scale,6.27*scale,z);tip.rotation.z=side*.16}const plaque=box(.7*scale,1*scale,.12,wood,x,5.2*scale,z+.3);}
torii(2,25);torii(2,4,.85);
function gable(x,y,z,w,d,h,skin=roof,frame=wood){const g=new T.BufferGeometry();const v=[],idx=[];const steps=12;for(let i=0;i<=steps;i++){let a=(i/steps-.5)*2,xx=a*w/2,yy=y+h*(1-Math.abs(a))+(w>4?.35:.035)*Math.pow(Math.abs(a),8);v.push(x+xx,yy,z-d/2,x+xx,yy,z+d/2);if(i<steps){let k=i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2)}}g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();const m=skin;m.side=T.DoubleSide;const mesh=new T.Mesh(g,m);mesh.castShadow=true;scene.add(mesh);for(let j=0;j<(w>4?16:0);j++){let zz=z-d/2+j*d/15;for(const s of [-1,1]){let o=box(w*.52,.07,.09,frame,x+s*w*.25,y+h*.5,zz);o.rotation.z=-s*Math.atan(h/(w/2))}}box(w+(w>4?.3:.02),w>4?.18:.07,w>4?.28:.1,skin,x,y+(w>4?.28:.025),z-d/2);box(w+(w>4?.3:.02),w>4?.18:.07,w>4?.28:.1,skin,x,y+(w>4?.28:.025),z+d/2);box(w>4?.3:.09,w>4?.25:.08,d+(w>4?.5:.08),frame,x,y+h,z)}
// Shrine with a real open entrance, veranda, walkable ramp and interior.
box(11.5,1,10,stone,2,.48,-17);box(11.4,.1,9.6,wood,2,1.02,-17);for(let z=-21.6;z< -12;z+=.4)box(11.2,.035,.025,dark,2,1.09,z);
// Ramp follows floorAt's rise to the veranda.
const ramp=new T.BufferGeometry();ramp.setAttribute('position',new T.Float32BufferAttribute([-1,0,-8,5,0,-8,-1,1,-12,5,0,-8,5,1,-12,-1,1,-12],3));ramp.computeVertexNormals();const rm=stone.clone();rm.side=T.DoubleSide;scene.add(new T.Mesh(ramp,rm));for(let z=-8.2;z> -12;z-=.4)box(5.8,.02,.045,wood,2,(-8-z)/4+.015,z);
box(.2,4,9.4,wood,-3.7,3,-17,true);box(.2,4,9.4,wood,7.7,3,-17,true);box(11.4,4,.2,wood,2,3,-21.8,true);for(const x of [-3.4,-.9,4.9,7.4])box(.25,4.3,.25,red,x,3.1,-12.1,true);box(11.4,.35,.4,wood,2,5.1,-12);for(const side of [-1,1]){let x=2+side*4.1;box(3,3.1,.14,cream,x,3,-13.2,true);for(let xx=x-1.4;xx<x+1.5;xx+=.28)box(.035,3.1,.06,wood,xx,3,-13.08);for(let yy=1.5;yy<4.6;yy+=.55)box(3,.035,.06,wood,x,yy,-13.08)}
gable(2,5.1,-17,14,13,2.5);
// Close the rear gable so the altar is backed by timber rather than open sky.
{const outline=new T.Shape();outline.moveTo(-3.7,5);outline.lineTo(7.7,5);for(let i=0;i<=24;i++){const x=7.7-i/24*11.4,a=(x-2)/7;outline.lineTo(x,5.1+2.5*(1-Math.abs(a))+.35*Math.pow(Math.abs(a),8));}outline.closePath();const panel=new T.Mesh(new T.ShapeGeometry(outline),wood);panel.position.z=-21.79;panel.material.side=T.DoubleSide;scene.add(panel);box(11.4,.14,.18,wood,2,5.12,-21.7);}

furnishShrine(scene);
// Bell pavilion: thick timber posts and stone footings; the hanging assembly lives in objects.js.
box(5.4,.12,5.4,stone,-8,.02,-7);for(let x of [-10,-6])for(let z of [-9,-5])box(.3,3.8,.3,wood,x,1.9,z,true);gable(-8,3.9,-7,6.6,6.6,1.3);
// Lanterns, offerings and garden seating.
// Cool granite and charcoal fittings contrast with the olive grass and warm light.
const lanternStone=decorate(new T.MeshStandardMaterial({color:'#cbd2df',roughness:.86}),'stone');
const lanternBasalt=decorate(new T.MeshStandardMaterial({color:'#303e50',roughness:.9}),'stone');
const lanternFrame=new T.MeshStandardMaterial({color:'#253244',roughness:.78});
const luminous=new T.MeshStandardMaterial({color:'#e8c48c',emissive:'#ffbb52',emissiveIntensity:1});
for(let z=-5;z<34;z+=8)for(const x of [-1.4,5.4]){box(.5,.15,.5,lanternBasalt,x,.05,z,true);box(.22,.8,.22,lanternStone,x,.5,z);box(.65,.18,.65,lanternStone,x,.95,z);const pane=luminous.clone();const chamber=box(.42,.5,.42,pane,x,1.27,z);chamber.name='path-lantern';chamber.userData.dynamic=true;registerNightLight(scene,{material:pane,emissive:1,x,z,name:'path-lantern'});box(.56,.09,.56,lanternFrame,x,1.535,z);for(const dx of [-.235,.235])for(const dz of [-.235,.235])box(.045,.54,.045,lanternFrame,x+dx,1.28,z+dz);gable(x,1.56,z,.85,.78,.23,lanternBasalt,lanternFrame)}for(const [x,z]of [[-8,-7],[2,-18]]){let light=new T.PointLight('#ffd296',8,12,2);light.position.set(x,3,z);scene.add(light);registerNightLight(scene,{light,intensity:8,x,z,name:'hall-light'});}
for(const [x,z]of [[15,4],[15,-13]]){box(3,.2,1,wood,x,.65,z,true);box(.2,.6,.7,wood,x-1,.3,z);box(.2,.6,.7,wood,x+1,.3,z)}
function cedarGeometry(){const g=new T.CylinderGeometry(.015,1,1,12,8,true),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),a=Math.atan2(p.getZ(i),p.getX(i));let fringe=1.+Math.sin(a*7.+y*31.)*.13+Math.sin(y*37.)*.07;p.setX(i,p.getX(i)*fringe);p.setZ(i,p.getZ(i)*fringe);}g.computeVertexNormals();return g;}
// Instanced cedar forest keeps walking responsive on mobile.
const trees=[];for(let i=0;i<210;i++){let x=-10+rand()*47,z=-45+rand()*95;if(Math.hypot(x+3.8,z-19)<9.5)continue;if((x> -3&&x<9)||(z> -11&&z<12&&x<2)||(z< -9&&z> -25&&x<11))continue;trees.push({x,z,h:7+rand()*10,r:1.3+rand()*1.3});if(x<25&&z> -34&&z<40)addObstacle(x,z,.55,.55)}const tr=new T.InstancedMesh(new T.CylinderGeometry(.11,.24,1,8,9),bark,trees.length);const foliage=new T.InstancedMesh(cedarGeometry(),mat('#125039'),trees.length*3);const dummy=new T.Object3D();trees.forEach((t,i)=>{dummy.position.set(t.x,t.h*.45,t.z);dummy.scale.set(1,t.h*.9,1);dummy.updateMatrix();tr.setMatrixAt(i,dummy.matrix);for(let j=0;j<3;j++){dummy.position.set(t.x,t.h*(.55+j*.16),t.z);dummy.scale.set(t.r*(1-j*.2),t.h*.5,t.r*(1-j*.2));dummy.rotation.y=i;dummy.updateMatrix();foliage.setMatrixAt(i*3+j,dummy.matrix);foliage.setColorAt(i*3+j,new T.Color().setHSL(.37+(i%5)*.009,.48,.46+j*.09))}});windPlants(tr,trees,.7,nature);windPlants(foliage,trees.flatMap(t=>[t,t,t]),1.05,nature);tr.castShadow=true;foliage.castShadow=true;scene.add(tr,foliage);
for(let i=0;i<32;i++){let x=10+rand()*12,z=-30+rand()*66;rock(x,z,.4+rand()*.6)}
// Slender tapered ribbons, with curved tips rather than thick cones or rectangles.
function grassBlade(width,height){const g=new T.BufferGeometry(),v=[],idx=[];for(let j=0;j<=8;j++){const f=j/8,w=width*Math.pow(1-f,.8);for(const side of [-1,1])v.push(side*w/2+f*f*.07,height*f,Math.sin(f*Math.PI)*.025);if(j<8){const k=j*2;idx.push(k,k+1,k+2,k+1,k+3,k+2)}}g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();return g;}
const grassMat=new T.MeshStandardMaterial({color:'#ffffff',roughness:.92,side:T.DoubleSide});const reeds=new T.InstancedMesh(grassBlade(.024,.85),grassMat,560),reedRoots=[];
for(let i=0;i<560;i++){const x=-10.8+rand()*.8,z=-33+rand()*70;dummy.position.set(x,.015,z);dummy.scale.set(.65+rand()*.5,.55+rand()*.7,1);dummy.rotation.set(0,rand()*6,(rand()-.5)*.2);dummy.updateMatrix();reedRoots.push({x,z,h:.85*dummy.scale.y});reeds.setMatrixAt(i,dummy.matrix);reeds.setColorAt(i,new T.Color().setHSL(.22+rand()*.045,.58,.25+rand()*.17));}windPlants(reeds,reedRoots,2.2,nature);scene.add(reeds);
const pathGrass=new T.InstancedMesh(grassBlade(.018,.56),new T.MeshStandardMaterial({color:'#ffffff',roughness:.9,side:T.DoubleSide}),1050),pathRoots=[];
for(let i=0;i<1050;i++){let side=i%2===0?-1:1,z=[18,25,30][i%3]+(rand()-.5)*2.5,x=(side<0?-.65:5.65)+(rand()-.5)*.9;dummy.position.set(x,.03,z);dummy.rotation.set(0,rand()*Math.PI*2,(rand()-.5)*.25);dummy.scale.set(.65+rand()*.45,.45+rand()*.65,1);dummy.updateMatrix();pathGrass.setMatrixAt(i,dummy.matrix);pathGrass.setColorAt(i,new T.Color().setHSL(.25+rand()*.055,.63,.20+rand()*.14));pathRoots.push({x,z,h:.56*dummy.scale.y});}windPlants(pathGrass,pathRoots,2.3,nature);scene.add(pathGrass);
// A small flock: articulated wings alternate between flapping and gliding.
const birds=[],birdMaterial=new T.MeshStandardMaterial({color:'#343d38',roughness:.85,side:T.DoubleSide});
for(let i=0;i<7;i++){const group=new T.Group();group.userData.dynamic=true;group.name='flying-bird';const body=new T.Mesh(new T.SphereGeometry(.075,8,6),birdMaterial);body.scale.set(1,.85,2.8);group.add(body);const wings=[];for(const side of [-1,1]){const wing=new T.Group(),g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,0,0,side*.62,0,.12,side*.28,0,-.15,0,0,.15],3));g.setIndex([0,1,2,0,3,1]);g.computeVertexNormals();wing.add(new T.Mesh(g,birdMaterial));group.add(wing);wings.push(wing)}scene.add(group);birds.push({group,wings,phase:i*.88});}
function updateBirds(t){for(const [i,b]of birds.entries()){const a=t*.11+b.phase,r=17+i*1.3;b.group.position.set(-8+Math.cos(a)*r,7+i*.48+Math.sin(t*.35+b.phase)*.55,14+Math.sin(a)*r*.67);b.group.rotation.y=Math.atan2(-Math.sin(a),Math.cos(a)*.67);b.group.rotation.z=Math.sin(a)*.12;const flap=Math.sin(t*6.5+b.phase)*.48*(Math.sin(t*.45+b.phase)>.1?1:.12);b.wings[0].rotation.z=flap+.12;b.wings[1].rotation.z=-flap-.12;}}
updateBirds(0);
// Water rings and a few fireflies.
const ps=[];for(let i=0;i<70;i++)ps.push(-11+rand()*36,.5+rand()*4,-30+rand()*65);const pg=new T.BufferGeometry();pg.setAttribute('position',new T.Float32BufferAttribute(ps,3));const motes=new T.Points(pg,new T.PointsMaterial({size:.035,color:'#f8e7a8',transparent:true,opacity:.6}));scene.add(motes);
const atmosphere=fluidClouds(scene,nature,typeof matchMedia!=='undefined'&&matchMedia('(pointer:coarse)').matches);
return {nature,water,birds,pierPiles,reduceQuality(){atmosphere.reduceQuality();},vegetation:[tr,foliage,reeds,pathGrass],atmosphere,setWeather(id,value){nature.set(id,value);},update(t,reduce){nature.update(t,reduce);updateBirds(reduce?0:t);if(!reduce)motes.position.y=Math.sin(t*.3)*.12;}};
}
