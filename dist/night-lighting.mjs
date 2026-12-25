// Staggered dusk/dawn switches; deterministic when scrubbing the day slider.
const smooth=(a,b,x)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u);};
export function lampLevel(phase,index=0,count=1){
 const p=((phase%1)+1)%1,order=count>1?index/(count-1):0;
 return smooth(.47+order*.07,.476+order*.07,p)*(1-smooth(.90+order*.05,.906+order*.05,p));
}
export function registerNightLight(scene,{material=null,light=null,intensity=1,emissive=1,x=0,z=0,name='lamp'}){
 const lamps=scene.userData.nightLights??=[];const lamp={material,light,intensity,emissive,x,z,name,level:0};
 if(material)material.emissiveIntensity=0;if(light)light.intensity=0;lamps.push(lamp);return lamp;
}
export function updateNightLights(lamps,phase){
 for(let i=0;i<lamps.length;i++){const lamp=lamps[i],level=lampLevel(phase,i,lamps.length);lamp.level=level;if(lamp.material)lamp.material.emissiveIntensity=lamp.emissive*level;if(lamp.light)lamp.light.intensity=lamp.intensity*level;}
}
