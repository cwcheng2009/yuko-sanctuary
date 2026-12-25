import * as T from './three.js?v=wellbeing5';
// Small woodland birds: feathered tapered wings, a beak and a fan tail.
export function createWoodlandBird(){
 const group=new T.Group();group.name='flying-bird';group.userData.dynamic=true;
 const brown=new T.MeshStandardMaterial({color:'#826c51',roughness:.94});
 const pale=new T.MeshStandardMaterial({color:'#d4c7a5',roughness:.94});
 const feather=new T.MeshStandardMaterial({color:'#74634f',roughness:.96,side:T.DoubleSide});
 const tip=new T.MeshStandardMaterial({color:'#594e40',roughness:.96,side:T.DoubleSide});
 const beakMat=new T.MeshStandardMaterial({color:'#b79858',roughness:.8});
 function oval(name,material,x,y,z,sx,sy,sz){const m=new T.Mesh(new T.SphereGeometry(1,10,8),material);m.name=name;m.position.set(x,y,z);m.scale.set(sx,sy,sz);group.add(m);return m;}
 oval('bird-body',brown,0,0,0,.095,.09,.20);
 oval('bird-breast',pale,0,-.035,-.035,.078,.066,.15);
 oval('bird-head',brown,0,.065,-.17,.068,.065,.072);
 const beak=new T.Mesh(new T.ConeGeometry(.024,.075,8),beakMat);beak.name='bird-beak';beak.rotation.x=-Math.PI/2;beak.position.set(0,.054,-.26);group.add(beak);
 const eyeMat=new T.MeshBasicMaterial({color:'#171c18'});
 for(const s of [-1,1])oval('bird-eye',eyeMat,s*.061,.081,-.188,.009,.01,.01);
 function blade(parent,name,material,points){const shape=new T.Shape();points.forEach(([x,z],i)=>i?shape.lineTo(x,z):shape.moveTo(x,z));shape.closePath();const g=new T.ShapeGeometry(shape);g.rotateX(Math.PI/2);const m=new T.Mesh(g,material);m.name=name;parent.add(m);return m;}
 // Five overlapping tail feathers produce an unmistakable bird silhouette.
 for(let j=-2;j<=2;j++){const x=j*.027;blade(group,'bird-tail-feather',j%2?tip:feather,[[x-.025,.14],[x+.025,.14],[x+j*.026+.028,.37-Math.abs(j)*.017],[x+j*.026,.40-Math.abs(j)*.017],[x+j*.026-.028,.37-Math.abs(j)*.017]]);}
 const wings=[];
 for(const s of [-1,1]){const wing=new T.Group();wing.position.set(s*.065,.025,-.025);group.add(wing);
 blade(wing,'bird-wing-coverts',feather,[[0,-.095],[s*.16,-.13],[s*.31,-.07],[s*.29,.13],[s*.12,.17],[0,.10]]);
 const outer=new T.Group();outer.position.x=s*.23;wing.add(outer);
 // Distinct rounded primary feathers, no continuous triangular membrane.
 for(let j=0;j<5;j++){const z=-.065+j*.045,len=.25-Math.abs(j-1)*.028;blade(outer,'bird-primary-feather',j%2?tip:feather,[[0,z-.027],[s*len,z-.016],[s*(len+.025),z+.005],[s*len,z+.027],[0,z+.04]]);}
 wings.push({root:wing,outer,side:s});}
 return {group,wings};
}
export function poseWoodlandBird(b,t,phase){
 const cycle=t*7.2+phase,glide=Math.sin(t*.47+phase)>.32;
 const flap=glide?.035:Math.sin(cycle)*.52;
 for(const wing of b.wings){wing.root.rotation.z=wing.side*(.10+flap);wing.root.rotation.x=glide?.035:Math.cos(cycle)*.045;wing.outer.rotation.z=wing.side*(glide?.035:Math.sin(cycle-.55)*.17);}
}
