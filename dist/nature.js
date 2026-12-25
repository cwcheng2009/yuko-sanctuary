import * as T from './three.js?v=wellbeing5';
// Shared wind, water and cloud clock. Animation stays on the GPU.
export function createNature(){return {time:{value:0},wind:{value:.7},waves:{value:.65},clouds:{value:.78},update(t,reduced){this.time.value=reduced?0:t;},set(id,v){if(this[id])this[id].value=v;}};}
const windCode=`
uniform float uNatureTime;
uniform float uWindStrength;
attribute vec4 aWind;
vec3 windPosition(vec3 p){
 float t=uNatureTime, h=max(0.,p.y), weight=pow(clamp(h/max(aWind.z,.1),0.,1.25),1.8);
 float phase=aWind.x*.11+aWind.y*.07;
 float gust=.58+.23*sin(t*.52-phase*.5)+.14*sin(t*.93+phase);
 float sway=sin(t*.93+phase)*.6+sin(t*1.57+phase*1.9)*.24;
 float bend=weight*aWind.z*aWind.w*uWindStrength*(.09*gust+.05*sway);
 p.x+=bend*.93;p.z+=bend*.37;
 float flutter=weight*aWind.w*uWindStrength*.04*sin(t*3.1+phase+h*2.7);
 p.x+=flutter;p.z+=flutter*.6;
 return p;
}
`;
export function windPlants(mesh,roots,stiffness,nature){
 const attr=new Float32Array(roots.length*4);roots.forEach((r,i)=>attr.set([r.x,r.z,r.h,stiffness],i*4));mesh.geometry.setAttribute('aWind',new T.InstancedBufferAttribute(attr,4));mesh.userData.dynamic=true;mesh.frustumCulled=false;
 const install=(material,key)=>{material.onBeforeCompile=shader=>{shader.uniforms.uNatureTime=nature.time;shader.uniforms.uWindStrength=nature.wind;shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\n'+windCode).replace('#include <project_vertex>',`vec4 windLocal=instanceMatrix*vec4(transformed,1.);vec3 windWorld=windPosition((modelMatrix*windLocal).xyz);vec4 mvPosition=viewMatrix*vec4(windWorld,1.);gl_Position=projectionMatrix*mvPosition;`);};material.customProgramCacheKey=()=>key;};
 install(mesh.material,'rooted-wind-v1');const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});install(depth,'rooted-wind-depth-v1');mesh.customDepthMaterial=depth;return mesh;
}
const waveCode=`
uniform float uNatureTime;
uniform float uWaveStrength;
varying vec3 vLakeWorld;
void lakeWave(vec2 p,vec2 direction,float amplitude,float wavelength,inout vec3 delta,inout vec3 tx,inout vec3 tz){
 vec2 d=normalize(direction);float k=6.2831853/wavelength;
 float phase=k*dot(d,p)-sqrt(9.81*k)*uNatureTime;
 float a=amplitude*(uWaveStrength*2.),s=sin(phase),c=cos(phase),q=.34;
 delta+=vec3(q*a*d.x*c,a*s,q*a*d.y*c);
 tx+=vec3(-q*a*k*d.x*d.x*s,a*k*d.x*c,-q*a*k*d.x*d.y*s);
 tz+=vec3(-q*a*k*d.x*d.y*s,a*k*d.y*c,-q*a*k*d.y*d.y*s);
}
void lakeSurface(vec2 p,out vec3 delta,out vec3 normal){
 vec3 tx=vec3(1.,0.,0.),tz=vec3(0.,0.,1.);delta=vec3(0.);
 lakeWave(p,vec2(1.,.32),.10,14.,delta,tx,tz);
 lakeWave(p,vec2(.65,-1.),.055,8.,delta,tx,tz);
 lakeWave(p,vec2(-.35,.94),.027,4.5,delta,tx,tz);
 lakeWave(p,vec2(.9,.44),.014,2.3,delta,tx,tz);
 normal=normalize(cross(tz,tx));
}
`;
export function lakeMaterial(nature){const m=new T.MeshPhysicalMaterial({color:'#30685f',metalness:.06,roughness:.14,ior:1.333,specularIntensity:1,clearcoat:.3,clearcoatRoughness:.16});m.onBeforeCompile=shader=>{
 shader.uniforms.uNatureTime=nature.time;shader.uniforms.uWaveStrength=nature.waves;
 shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\n'+waveCode).replace('#include <beginnormal_vertex>',`vec3 lakeDelta,lakeN;lakeSurface(position.xz+vec2(-181.,0.),lakeDelta,lakeN);vec3 objectNormal=lakeN;`).replace('#include <begin_vertex>',`vec3 transformed=position+lakeDelta;vLakeWorld=(modelMatrix*vec4(transformed,1.)).xyz;`);
 shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>\nuniform float uNatureTime;uniform float uWaveStrength;varying vec3 vLakeWorld;`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 vec2 lp=vLakeWorld.xz;float t=uNatureTime;
 float scale=uWaveStrength*1.5;
 float rx=cos(dot(lp,vec2(3.7,1.6))-t*2.1)*.036+cos(dot(lp,vec2(-2.8,6.1))-t*2.8)*.023+cos(dot(lp,vec2(11.3,4.7))-t*4.3)*.009;
 float rz=cos(dot(lp,vec2(3.7,1.6))-t*2.1)*.016+cos(dot(lp,vec2(-2.8,6.1))-t*2.8)*.046+cos(dot(lp,vec2(11.3,4.7))-t*4.3)*.004;
 normal=normalize(normal+mat3(viewMatrix)*vec3(-rx*scale,0.,-rz*scale));
 `).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 float shore=1.-smoothstep(0.,1.6,-11.15-vLakeWorld.x);
 float lace=pow(.5+.5*sin(vLakeWorld.z*4.1+vLakeWorld.x*7.3-uNatureTime*2.8),8.);
 totalEmissiveRadiance+=vec3(.23,.30,.24)*shore*lace*.2;
 `);
 };m.customProgramCacheKey=()=> 'gerstner-lake-v1';return m;}
const noiseGLSL=`
float hash13(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float noise3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hash13(i),hash13(i+vec3(1,0,0)),f.x),mix(hash13(i+vec3(0,1,0)),hash13(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash13(i+vec3(0,0,1)),hash13(i+vec3(1,0,1)),f.x),mix(hash13(i+vec3(0,1,1)),hash13(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return noise3(p)*.57+noise3(p*2.07+17.4)*.28+noise3(p*4.19+9.2)*.15;}
`;
export function fluidClouds(scene,nature,mobile=false){
 const skyUniforms={uSkyTop:{value:new T.Color('#376987')},uSkyHorizon:{value:new T.Color('#b8cfc4')},uCloudTint:{value:new T.Color('#eee9d7')},uDaylight:{value:1},uNight:{value:0},uSunDirection:{value:new T.Vector3(-.5,.75,.35).normalize()},uMoonDirection:{value:new T.Vector3(.5,-.75,-.35).normalize()},uSunTint:{value:new T.Color('#f4ddad')}};

 const skyMaterial=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:false,uniforms:{...skyUniforms,uNatureTime:nature.time,uCloudStrength:nature.clouds,uWindStrength:nature.wind},vertexShader:`varying vec3 vSkyWorld;void main(){vec4 p=modelMatrix*vec4(position,1.);vSkyWorld=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,fragmentShader:`uniform float uNatureTime,uCloudStrength,uWindStrength,uNight,uDaylight;uniform vec3 uSkyTop,uSkyHorizon,uCloudTint,uSunDirection,uMoonDirection,uSunTint;varying vec3 vSkyWorld;${noiseGLSL}
 void main(){vec3 ray=normalize(vSkyWorld-cameraPosition);float y=max(ray.y,0.);vec3 sky=mix(uSkyHorizon,uSkyTop,smoothstep(0.,.8,y));vec2 uv=ray.xz/max(.16,y+.09)*2.2;vec3 q=vec3(uv.x,.8,uv.y);q.xz-=vec2(.92,.36)*uNatureTime*(.035+uWindStrength*.12);vec2 warp=vec2(noise3(q*.55+uNatureTime*.009),noise3(q*.6+19.-uNatureTime*.007));q.xz+=warp*1.6;vec2 eddy=vec2(noise3(q*1.3+uNatureTime*.05),noise3(q*1.1+37.-uNatureTime*.04));q.xz+=(eddy-.5)*.65;float n=fbm(q);float cover=smoothstep(mix(.62,.36,uCloudStrength),.73,n);float horizonFade=smoothstep(-.01,.16,ray.y);vec3 cloud=uCloudTint*mix(.66,1.05,smoothstep(.4,.76,n));sky=mix(sky,cloud,cover*horizonFade*.94);float sunDot=max(dot(ray,uSunDirection),0.);float sunHalo=pow(sunDot,48.);float sunDisc=smoothstep(.99955,.99985,sunDot);sky+=uSunTint*(sunHalo*.24+sunDisc*1.8)*smoothstep(-.05,.02,uSunDirection.y);
 float moonDot=max(dot(ray,uMoonDirection),0.);float moon=smoothstep(.99945,.9998,moonDot);sky+=vec3(.62,.71,.86)*moon*uNight;
 vec2 st=vec2(atan(ray.z,ray.x)*.1591549+.5,asin(clamp(ray.y,-1.,1.))*.6366198)*vec2(440.,220.);vec2 cell=floor(st),f=fract(st)-.5;float h=hash13(vec3(cell,7.));float star=step(.987,h)*(1.-smoothstep(.025,.14,length(f)))*(.7+.3*sin(uNatureTime*.5+h*90.));sky+=vec3(.72,.81,1.)*star*uNight*horizonFade*(1.-cover*.75);gl_FragColor=vec4(sky,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});const sky=new T.Mesh(new T.SphereGeometry(300,24,14),skyMaterial);sky.userData.dynamic=true;sky.renderOrder=-10;sky.frustumCulled=false;scene.add(sky);

 const cloudMaterial=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.FrontSide,uniforms:{uCloudTint:skyUniforms.uCloudTint,uDaylight:skyUniforms.uDaylight,uNatureTime:nature.time,uCloudStrength:nature.clouds,uWindStrength:nature.wind,uBoundsMin:{value:new T.Vector3(-220,10,-200)},uBoundsMax:{value:new T.Vector3(160,60,200)}},vertexShader:`varying vec3 vCloudWorld;void main(){vec4 p=modelMatrix*vec4(position,1.);vCloudWorld=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,fragmentShader:`
 precision highp float;
 uniform vec3 uCloudTint;uniform float uDaylight;uniform float uNatureTime,uCloudStrength,uWindStrength;uniform vec3 uBoundsMin,uBoundsMax;varying vec3 vCloudWorld;
 ${noiseGLSL}
 float density(vec3 p){float y=(p.y-uBoundsMin.y)/(uBoundsMax.y-uBoundsMin.y);float height=smoothstep(0.,.20,y)*(1.-smoothstep(.58,1.,y));vec3 q=p*vec3(.022,.063,.022);q.xz-=vec2(.9,.34)*uNatureTime*(.025+uWindStrength*.07);vec3 warp=vec3(noise3(q*.62+uNatureTime*.013),noise3(q*.7+31.),noise3(q*.65-19.+uNatureTime*.01));q+=warp*1.5;q.xz+=vec2(sin(q.z*1.7+uNatureTime*.13),cos(q.x*1.4-uNatureTime*.11))*.23;float n=fbm(q);float threshold=mix(.68,.48,uCloudStrength);vec2 edge=min((p.xz-uBoundsMin.xz)/(uBoundsMax.xz-uBoundsMin.xz),(uBoundsMax.xz-p.xz)/(uBoundsMax.xz-uBoundsMin.xz));float side=smoothstep(0.,.12,min(edge.x,edge.y));return max(0.,n-threshold)*height*side*2.8;}
 void main(){vec3 rd=normalize(vCloudWorld-cameraPosition);vec3 safe=vec3(rd.x<0.?-1.:1.,rd.y<0.?-1.:1.,rd.z<0.?-1.:1.)*max(abs(rd),vec3(.00001));vec3 t0=(uBoundsMin-cameraPosition)/safe,t1=(uBoundsMax-cameraPosition)/safe;vec3 nearV=min(t0,t1),farV=max(t0,t1);float nearT=max(max(nearV.x,nearV.y),nearV.z),farT=min(min(farV.x,farV.y),farV.z);nearT=max(nearT,0.);if(farT<=nearT)discard;float stepT=(farT-nearT)/float(CLOUD_STEPS);float jitter=hash13(vec3(gl_FragCoord.xy,0.));vec4 sum=vec4(0.);for(int i=0;i<CLOUD_STEPS;i++){float t=nearT+(float(i)+jitter)*stepT;vec3 p=cameraPosition+rd*t;float d=density(p);float a=(1.-exp(-d*stepT*.045))*uCloudStrength;float light=clamp((p.y-10.)/50.,0.,1.);vec3 color=uCloudTint*mix(.58,1.,light*.7+.2);color+=pow(max(dot(rd,normalize(vec3(-.5,.8,.3))),0.),8.)*.08;sum.rgb+=(1.-sum.a)*color*a;sum.a+=(1.-sum.a)*a;if(sum.a>.92)break;}if(sum.a<.008)discard;gl_FragColor=vec4(sum.rgb/max(sum.a,.001),sum.a*.24);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`,defines:{CLOUD_STEPS:mobile?12:22}});
 const clouds=new T.Mesh(new T.BoxGeometry(380,50,400),cloudMaterial);clouds.position.set(-30,35,0);clouds.userData.dynamic=true;clouds.renderOrder=2;scene.add(clouds);
 const fogMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{uCloudTint:skyUniforms.uCloudTint,uDaylight:skyUniforms.uDaylight,uNatureTime:nature.time,uCloudStrength:nature.clouds,uWindStrength:nature.wind,uLayer:{value:0}},vertexShader:`varying vec3 vMistWorld;void main(){vec4 p=modelMatrix*vec4(position,1.);vMistWorld=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,fragmentShader:`uniform vec3 uCloudTint;uniform float uDaylight;uniform float uNatureTime,uCloudStrength,uWindStrength,uLayer;varying vec3 vMistWorld;${noiseGLSL}
 void main(){vec3 p=vMistWorld;vec3 q=vec3(p.x*.042,uLayer*3.1,p.z*.033);q.xz-=vec2(.9,.34)*uNatureTime*(.018+uWindStrength*.05);float curl=noise3(q*.7+uNatureTime*.055);q.xz+=vec2(sin(curl*6.28),cos(curl*6.28))*.8;float n=fbm(q);float shore=(1.-smoothstep(-27.,-11.,p.x));float edge=(1.-smoothstep(55.,95.,abs(p.z)))*(1.-smoothstep(100.,140.,abs(p.x+90.)));float d=smoothstep(.42,.76,n)*shore*edge;float a=d*uCloudStrength*.30;gl_FragColor=vec4(uCloudTint*.82,a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
 const layers=[];for(let i=0;i<3;i++){let m=fogMat.clone();m.uniforms.uNatureTime=nature.time;m.uniforms.uCloudStrength=nature.clouds;m.uniforms.uWindStrength=nature.wind;m.uniforms.uLayer.value=i;const sheet=new T.Mesh(new T.PlaneGeometry(240,190),m);sheet.rotation.x=-Math.PI/2;sheet.position.set(-100,.7+i*1.25,0);sheet.userData.dynamic=true;sheet.renderOrder=1;scene.add(sheet);layers.push(sheet)}return{sky,clouds,layers,reduceQuality(){cloudMaterial.defines.CLOUD_STEPS=mobile?8:14;cloudMaterial.needsUpdate=true;}};
}
