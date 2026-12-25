import {registerNightLight} from './night-lighting.mjs?v=lighting7';
import {batchStatic} from './optimize.js?v=wellbeing5';
import * as T from './three.js?v=wellbeing5';
import {addObstacle} from './navigation.mjs?v=wellbeing5';
// Stylized small Shinto worship hall; reference notes accompany the source.
export function furnishShrine(scene){
 const material=(color,roughness=.72,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const wood=material('#855b35'),pale=material('#aa8050'),darkWood=material('#482d20'),gold=material('#bb9348',.3,.7),porcelain=material('#f3ead7',.27),riceMat=material('#ece4cb'),saltMat=material('#ffffff'),leafMat=material('#205d35'),red=material('#923823'),ink=material('#252c25'),straw=material('#b7985e'),paper=material('#f2efdc'),purple=material('#583e60');paper.side=T.DoubleSide;
 const group=new T.Group();group.name='shrine-furnishings';scene.add(group);const inventory=[];
 function mesh(g,m,x,y,z){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;group.add(o);return o;}
 const box=(w,h,d,m,x,y,z)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z);
 const cyl=(rt,rb,h,m,x,y,z,n=24)=>mesh(new T.CylinderGeometry(rt,rb,h,n),m,x,y,z);
 const sphere=(r,m,x,y,z)=>mesh(new T.SphereGeometry(r,12,8),m,x,y,z);
 function line(points,r,m=wood){return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),Math.max(8,points.length*3),r,6,false),m,0,0,0);}
 function item(name,x,z){inventory.push({name,x,z});}
 function lathe(profile,m,x,y,z){return mesh(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),32),m,x,y,z);}
 function plate(x,y,z,r=.22){lathe([[0,0],[r*.5,0],[r*.95,.025],[r,.05],[r*.98,.065],[r*.9,.045],[0,.035]],porcelain,x,y,z);}
 // A rimmed hinoki sanbo, with genuinely open cutouts on three faces.
 function sanbo(x,y,z,w=.72){const d=w*.84;box(w,.055,d,pale,x,y+.29,z);box(w*.84,.012,d*.83,paper,x,y+.324,z);for(const side of [-1,1]){box(w,.065,.028,pale,x,y+.345,z+side*d/2);box(.028,.065,d,pale,x+side*w/2,y+.345,z);}
 const face=(x0,z0,rot,hole)=>{const shape=new T.Shape();shape.moveTo(-w*.3,0);shape.lineTo(w*.3,0);shape.lineTo(w*.3,.265);shape.lineTo(-w*.3,.265);shape.closePath();if(hole){const p=new T.Path();p.absellipse(0,.14,.068,.062,0,Math.PI*2,true);shape.holes.push(p);}const o=mesh(new T.ExtrudeGeometry(shape,{depth:.028,bevelEnabled:false}),pale,x0,y,z0);o.rotation.y=rot;};
 face(x,z+d*.31,0,true);face(x,z-d*.31,Math.PI,false);face(x-w*.3,z,Math.PI/2,true);face(x+w*.3,z,-Math.PI/2,true);item('三方供台',x,z);return y+.33;}
 // Open timber offering table with real legs, rails, pegged joints and edging.
 box(7.6,.16,2.1,wood,2,2.02,-19.65);box(7.68,.05,2.18,darkWood,2,2.10,-19.65);
 for(const x of [-1.35,5.35])for(const z of [-20.35,-18.95]){box(.16,.86,.16,wood,x,1.59,z);box(.25,.08,.25,darkWood,x,1.14,z);sphere(.035,gold,x,1.95,z+.09);}
 for(const z of [-20.35,-18.95])box(6.9,.12,.10,wood,2,1.48,z);addObstacle(2,-19.65,7.6,2.1);item('神饌供桌',2,-19.65);
 // Closed inner sanctuary doors, restrained gold fittings and slatted transom.
 box(3.2,2.75,.32,darkWood,2,3.1,-21.36);for(const side of [-1,1]){const x=2+side*.73;box(1.42,2.42,.1,wood,x,3.08,-21.14);box(1.18,1.92,.04,pale,x,3.1,-21.075);for(let k=0;k<7;k++)box(.032,.65,.055,darkWood,x-.48+k*.16,3.72,-21.04);for(const y of [2.3,3.6])box(.12,.13,.045,gold,x+side*.59,y,-21.035);sphere(.045,gold,2+side*.11,2.85,-21.005);}
 box(3.48,.14,.5,wood,2,4.55,-21.36);box(3.45,.13,.5,darkWood,2,1.68,-21.36);item('內陣扉',2,-21.36);
 // Carved stepped mirror stand, rim and rivets; no opaque placeholder vessel in front.
 box(.76,.09,.48,darkWood,2,2.21,-20.5);box(.62,.09,.38,wood,2,2.30,-20.5);const support=box(.16,.65,.14,wood,2,2.65,-20.60);support.name='sacred-mirror-support';support.userData.dynamic=true;for(const side of [-1,1])line([[2+side*.31,2.36,-20.60],[2+side*.24,2.65,-20.60],[2+side*.12,2.87,-20.60]],.045,wood);
 const backing=cyl(.44,.44,.08,darkWood,2,3.17,-20.49,48);backing.rotation.x=Math.PI/2;backing.name='sacred-mirror-backing';backing.userData.dynamic=true;
 const mirror=mesh(new T.CircleGeometry(.44,48),material('#b1c9c4',.2,.9),2,3.17,-20.43);mirror.name='sacred-mirror';mirror.userData.dynamic=true;mesh(new T.TorusGeometry(.465,.035,10,48),gold,2,3.17,-20.45);mesh(new T.TorusGeometry(.50,.022,8,48),darkWood,2,3.17,-20.46);for(let i=0;i<12;i++){let a=i/12*Math.PI*2;sphere(.018,gold,2+Math.cos(a)*.465,3.17+Math.sin(a)*.465,-20.405);}item('神鏡',2,-20.5);
 // Five principal trays: rice center, sake right, mochi left, produce farther out.
 const baseY=2.125,z=-19.35;
 const ry=sanbo(2,baseY,z);plate(2,ry,z);const mound=sphere(.19,riceMat,2,ry+.09,z);mound.scale.set(1,.65,1);for(let i=0;i<60;i++){let a=i*2.399,r=.17*Math.sqrt(i/60),h=Math.sqrt(Math.max(0,1-r*r/.034))*.105;const grain=sphere(.012,porcelain,2+Math.cos(a)*r,ry+.05+h,z+Math.sin(a)*r);grain.scale.set(.55,.5,1.8);grain.rotation.y=a;}item('白米',2,z);
 const sy=sanbo(3.25,baseY,z);for(const dx of [-.145,.145]){lathe([[0,0],[.07,0],[.105,.06],[.10,.16],[.06,.23],[.035,.27],[.035,.36],[.045,.37],[.045,.39],[.028,.39],[.028,.36]],porcelain,3.25+dx,sy,z);cyl(.04,.04,.025,pale,3.25+dx,sy+.405,z); }item('瓶子御神酒',3.25,z);
 const my=sanbo(.75,baseY,z);plate(.75,my,z);for(const dx of [-.1,.1]){const m=sphere(.105,porcelain,.75+dx,my+.09,z);m.scale.y=.65;}const mochi=sphere(.10,porcelain,.75,my+.21,z);mochi.scale.y=.65;item('餅',.75,z);
 const fy=sanbo(-.5,baseY,z);plate(-.5,fy,z);for(const [dx,dz,h]of [[-.12,-.07,.12],[.12,-.07,.12],[0,.10,.12],[0,0,.29]]){sphere(.105,material('#c8772d'),-.5+dx,fy+h,z+dz);cyl(.014,.018,.02,leafMat,-.5+dx,fy+h+.105,z+dz,8);}item('時令果物',-.5,z);
 const vy=sanbo(4.5,baseY,z);plate(4.5,vy,z);for(const dx of [-.12,.10]){const root=lathe([[0,0],[.035,.01],[.075,.16],[.055,.25],[0,.26]],porcelain,4.5+dx,vy+.04,z);root.rotation.z=-.3;for(let j=0;j<3;j++){let leaf=sphere(.1,leafMat,4.5+dx+(j-1)*.035,vy+.32,z);leaf.scale.set(.35,1.4,.35);leaf.rotation.z=(j-1)*.4;}}item('蔬菜',4.5,z);
 // Water and salt on small forward trays, clearly distinct from rice and sake.
 const wy=sanbo(1.35,baseY,-18.92,.52);lathe([[0,0],[.09,0],[.125,.06],[.12,.15],[.065,.20],[.06,.22]],porcelain,1.35,wy,-18.92);cyl(.072,.09,.035,porcelain,1.35,wy+.23,-18.92);sphere(.027,porcelain,1.35,wy+.264,-18.92);item('水玉水器',1.35,-18.92);
 const ty=sanbo(2.65,baseY,-18.92,.52);plate(2.65,ty,-18.92,.16);cyl(0,.105,.16,saltMat,2.65,ty+.115,-18.92,28);item('盛鹽',2.65,-18.92);
 // Paired sakaki, with faceted ceramic vases, branching twigs and veined leaves.
 for(const x of [-1.1,5.1]){lathe([[0,0],[.13,0],[.18,.10],[.16,.27],[.08,.38],[.085,.43],[.065,.43],[.06,.38]],porcelain,x,baseY,-20.05);for(let i=0;i<5;i++){const dx=(i-2)*.12,top=3.25-Math.abs(i-2)*.08;line([[x,baseY+.39,-20.05],[x+dx*.4,2.8,-20.05],[x+dx,top,-20+(i%2)*.07]],.009);for(let j=0;j<4;j++)for(const side of [-1,1]){const yy=2.72+j*.12,xx=x+dx*(j+1)/4+side*.07;const leaf=sphere(.1,leafMat,xx,yy,-20+(i%2)*.07);leaf.scale.set(1,.32,.45);leaf.rotation.z=side*.45;line([[xx-side*.06,yy-.02,-19.95],[xx+side*.06,yy+.03,-19.95]],.0025,pale);}}item('榊立與榊枝',x,-20.05);}
 // Two continuous pedestal lanterns: base, stem, latticed light chamber, roof.
 const glow=new T.MeshStandardMaterial({color:'#ffdf9d',emissive:'#ffc36c',emissiveIntensity:.65,roughness:.6});
 for(const x of [-2.05,6.05]){cyl(.21,.3,.10,gold,x,1.2,-20);cyl(.07,.12,1.35,gold,x,1.91,-20);cyl(.24,.14,.13,gold,x,2.65,-20);const pane=glow.clone();const chamber=box(.36,.50,.36,pane,x,2.96,-20);chamber.name='shrine-lantern';chamber.userData.dynamic=true;for(const dx of [-.205,.205])for(const dz of [-.205,.205])box(.033,.59,.033,darkWood,x+dx,2.96,-20+dz);for(const y of [2.7,2.94,3.23]){box(.46,.035,.46,gold,x,y,-20);}cyl(.12,.37,.20,darkWood,x,3.35,-20,4).rotation.y=Math.PI/4;cyl(.035,.10,.15,gold,x,3.51,-20);sphere(.04,gold,x,3.605,-20);const l=new T.PointLight('#ffd098',3,4,2);l.position.set(x,2.98,-19.8);group.add(l);registerNightLight(scene,{material:pane,light:l,intensity:3,emissive:.65,x,z:-20,name:'shrine-lantern'});item('神燈',x,-20);}
 // Braided shimenawa, straw tassels and folded shide above the sacred threshold.
 const ropeY=x=>4.62-.18*(1-Math.pow((x-2)/3.35,2));
 for(let strand=0;strand<3;strand++){const pts=[];for(let i=0;i<=170;i++){let x=-1.35+i/170*6.7,a=i/170*26*Math.PI*2+strand*Math.PI*2/3;pts.push([x,ropeY(x)+Math.sin(a)*.042,-20.92+Math.cos(a)*.042]);}line(pts,.029,straw);}
 for(const x of [-.55,1.15,2.85,4.55]){const y=ropeY(x);for(let i=0;i<7;i++)line([[x+(i-3)*.014,y-.02,-20.91],[x+(i-3)*.018,y-.22,-20.90],[x+(i-3)*.024,y-.34,-20.89]],.004,straw);const coords=[0,0,.16,-.1,.06,-.2,.22,-.3,.12,-.43,.26,-.55];const v=[];for(let i=0;i<coords.length;i+=2){const xx=coords[i],yy=coords[i+1];v.push(x+xx-.055,y-.05+yy,-20.84+(i%4)*.012,x+xx+.055,y-.05+yy,-20.84+(i%4)*.012);}const idx=[];for(let i=0;i<5;i++){const k=i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();mesh(g,paper,0,0,0);}item('注連繩與紙垂',2,-20.92);
 // Shrine curtain with folds and white geometric crests above the inner doors.
 for(let i=0;i<30;i++)box(.108,.30,.045,purple,.45+i*.107,4.30,-21.0+Math.sin(i*1.2)*.025);for(const x of [1,2,3]){const ring=mesh(new T.TorusGeometry(.07,.009,6,20),paper,x,4.30,-20.94);mesh(new T.CircleGeometry(.018,12),paper,x,4.30,-20.92);}item('神前幕',2,-21.0);
 // Refined side cabinets and cushions, kept outside a generous central aisle.
 for(const side of [-1,1]){const x=2+side*4.45;box(1.35,.10,.7,wood,x,1.84,-17.5);for(const dx of [-.5,.5])box(.09,.7,.55,wood,x+dx,1.45,-17.5);addObstacle(x,-17.5,1.4,.75);box(1.1,.52,.52,red,x,2.15,-17.5);for(const dx of [-.27,.27]){box(.48,.43,.035,wood,x+dx,2.15,-17.22);const h=mesh(new T.TorusGeometry(.045,.009,6,14),gold,x+dx,2.17,-17.185);for(const y of [1.98,2.31])box(.065,.045,.025,gold,x+dx+side*.2,y,-17.185);}
 const scrollX=2+side*4.65;
 // Original figurative ink paintings replace the old unreadable gold geometry.
 box(1.06,1.78,.035,purple,scrollX,4.25,-21.64);box(.94,1.44,.015,paper,scrollX,4.25,-21.61);
 const subject=side<0?'pine-mountains':'crane-reeds';
 const paintingTexture=typeof document==='undefined'?null:new T.TextureLoader().load(new URL('./assets/'+subject+'-scroll.webp',import.meta.url).href);
 if(paintingTexture){paintingTexture.colorSpace=T.SRGBColorSpace;paintingTexture.anisotropy=4;}
 const painting=mesh(new T.PlaneGeometry(.88,1.32),new T.MeshBasicMaterial({map:paintingTexture,color:paintingTexture?'#ffffff':'#e6dcc8',toneMapped:false}),scrollX,4.25,-21.585);
 painting.name='scroll-'+subject;painting.userData.dynamic=true;painting.userData.subject=side<0?'水墨松山':'白鶴蘆葦';painting.castShadow=false;
 for(const y of [3.33,5.17]){cyl(.035,.035,1.17,darkWood,scrollX,y,-21.60).rotation.z=Math.PI/2;for(const dx of [-.60,.60])cyl(.044,.044,.055,gold,scrollX+dx,y,-21.60).rotation.z=Math.PI/2;}
 line([[scrollX-.47,5.17,-21.62],[scrollX,5.43,-21.66],[scrollX+.47,5.17,-21.62]],.009,pale);

 for(const z of [-15.1,-16.4]){const cx=2+side*1.65;box(.85,.09,.8,purple,cx,1.14,z);for(const dx of [-.36,.36])box(.012,.012,.69,pale,cx+dx,1.19,z);for(const dz of [-.34,.34])box(.72,.012,.012,pale,cx,1.19,z+dz);for(const [dx,dz]of [[-.38,-.35],[.38,-.35],[-.38,.35],[.38,.35]])line([[cx+dx,1.15,z+dz],[cx+dx*1.15,1.11,z+dz*1.15]],.015,purple);}}
 const light=new T.PointLight('#ffe6bd',6,9,2);light.position.set(2,4,-18);group.add(light);registerNightLight(scene,{light,intensity:6,x:2,z:-18,name:'altar-light'});group.userData.inventory=inventory;group.userData.batching=batchStatic(group);return group;
}
