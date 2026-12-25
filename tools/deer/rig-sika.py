import bpy,math,json
from pathlib import Path
from mathutils import Vector,Matrix
r=Path(__file__).resolve().parent
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
bpy.ops.import_scene.gltf(filepath=str(r/'sika-tripo-p1-v1.glb'));mesh=next(o for o in bpy.context.scene.objects if o.type=='MESH');mesh.name='Sika_Coat'
bpy.context.view_layer.objects.active=mesh;mesh.select_set(True);bpy.ops.object.transform_apply(location=False,rotation=True,scale=True)
rot=Matrix.Rotation(-math.pi/4,3,'Z')
def smooth(a,b,x):
 t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)
for v in mesh.data.vertices:
 p=rot@v.co;p.z+=.4990234375
 # Reduce the over-high generated rump while retaining hips and flank volume.
 p.z-=.045*smooth(.08,.36,p.y)*smooth(.50,.77,p.z)

 v.co=p
mesh.data.update()
# Weld coincident Tripo surface seams before solving heat weights.
bpy.context.view_layer.objects.active=mesh;bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.remove_doubles(threshold=.0015);bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
# Place limb joints over the actual generated hooves.
feet={'FL':Vector((-.1164,-.2198,.025)),'FR':Vector((.1213,-.2347,.025)),'HL':Vector((-.1606,.4041,.025)),'HR':Vector((.1922,.3607,.025))}
adata=bpy.data.armatures.new('Sika_Skeleton');rig=bpy.data.objects.new('Sika_Rig',adata);bpy.context.collection.objects.link(rig);bpy.context.view_layer.objects.active=rig;bpy.ops.object.mode_set(mode='EDIT');spec={}
def bone(n,a,b,parent=None):
 o=adata.edit_bones.new(n);o.head=a;o.tail=b
 if parent:o.parent=adata.edit_bones[parent]
 spec[n]=(Vector(a),Vector(b));return o
bone('root',(0,0,.48),(0,0,.60));bone('pelvis',(0,.26,.56),(0,.06,.58),'root');bone('spine',(0,.06,.58),(0,-.17,.58),'pelvis');bone('chest',(0,-.17,.58),(0,-.23,.65),'spine');bone('neck',(0,-.23,.65),(.025,-.38,.81),'chest');bone('head',(.025,-.38,.81),(.19,-.38,.77),'neck');bone('jaw',(.055,-.38,.775),(.19,-.38,.748),'head')
for side in [-1,1]:bone('ear_L' if side<0 else 'ear_R',(side*.06,-.36,.87),(side*.14,-.36,.97),'head')
bone('tail',(0,.44,.60),(0,.50,.53),'pelvis')
for n,foot in feet.items():
 hind=n.startswith('H');x=foot.x
 hip=Vector((x*.82,.28 if hind else -.22,.565 if hind else .60))
 knee=Vector((x*.90,.17 if hind else -.17,.45 if hind else .44))
 hock=Vector((x*.96,foot.y+.02 if hind else foot.y-.008,.24 if hind else .25))
 fetlock=Vector((x,foot.y+.012,.075))
 bone(n+'_upper',hip,knee,'pelvis' if hind else 'chest')
 bone(n+'_lower',knee,hock,n+'_upper')
 bone(n+'_cannon',hock,fetlock,n+'_lower')
 bone(n+'_hoof',fetlock,foot,n+'_cannon')
bpy.ops.object.mode_set(mode='OBJECT');bpy.ops.object.select_all(action='DESELECT');mesh.select_set(True);rig.select_set(True);bpy.context.view_layer.objects.active=rig
bpy.ops.object.parent_set(type='ARMATURE_AUTO');print('groups',len(mesh.vertex_groups))
# Keep the complete skull/muzzle rigid; heat weights must not bend the two mouth corners differently.
for v in mesh.data.vertices:
 p=v.co;mask=smooth(.70,.75,p.z+.45*p.x)*(1-smooth(-.26,-.18,p.y))
 if mask>0:
  previous={g.group:g.weight for g in v.groups}
  for gi,w in previous.items():mesh.vertex_groups[gi].add([v.index],w*(1-mask),'REPLACE')
  skull=mesh.vertex_groups.get('head');skull.add([v.index],previous.get(skull.index,0)*(1-mask)+mask,'REPLACE')
  if mask>.999 and p.z>.89 and abs(p.x)>.045:
   ear=mesh.vertex_groups.get('ear_L' if p.x<0 else 'ear_R');ew=smooth(.89,.94,p.z)*.8;skull.add([v.index],1-ew,'REPLACE');ear.add([v.index],ew,'REPLACE')
  elif mask>.999 and p.x>.10 and p.z<.785:
   # The generated mouth is a closed surface: only sub-millimetre lower-lip motion is safe.
   jw=.15*smooth(.10,.16,p.x)*(1-smooth(.755,.785,p.z));skull.add([v.index],1-jw,'REPLACE');mesh.vertex_groups.get('jaw').add([v.index],jw,'REPLACE')
# Normalize any unassigned vertices to the nearest bone, and limit web skinning to four influences.
for v in mesh.data.vertices:
 if not v.groups:
  n=min(spec,key=lambda n:(v.co-(spec[n][0]+spec[n][1])*.5).length);mesh.vertex_groups.get(n).add([v.index],1,'REPLACE')
bpy.context.view_layer.objects.active=mesh;bpy.ops.object.vertex_group_limit_total(group_select_mode='ALL',limit=4);bpy.ops.object.vertex_group_normalize_all(group_select_mode='ALL',lock_active=False)
# Preserve the reference material, reduce oversized PBR textures for the website.
for image in bpy.data.images:
 if image.size[0]>2048:image.scale(2048,2048)
 if image.source=='FILE':image.pack()
# Corrective four-beat walk: authored contact/swing paths replace overextended BVH targets.
# A slower 0.9-second authored stride, with C1-continuous hoof trajectories.
loop=json.loads((r/'mocap-walk-loop.json').read_text());fps=60;duration=1.8;count=round(duration*fps)
source={'FL':'b__LeftFinger','FR':'b_RightFinger','HL':'b_LeftToe','HR':'b_RightToe'}
rests={n:rig.data.bones[n].matrix_local.copy() for n in spec}
for p in rig.pose.bones:p.rotation_mode='QUATERNION'

def aim(n,a,b):
 rest=rests[n];direction=(b-a).normalized();orig=(spec[n][1]-spec[n][0]).normalized();q=orig.rotation_difference(direction);mat=q.to_matrix().to_4x4()@rest;mat.translation=a;rig.pose.bones[n].matrix=mat

def ik(hip,ankle,L1,L2,hind):
 delta=ankle-hip;dist=max(.001,min(delta.length,L1+L2-.0001));axis=delta.normalized();along=(L1*L1-L2*L2+dist*dist)/(2*dist);height=math.sqrt(max(0,L1*L1-along*along));bend=Vector((0,-1 if hind else 1,0));bend=(bend-axis*bend.dot(axis)).normalized();return hip+axis*along+bend*height

def walk_foot(n,t):
 # Lateral four-beat sequence; each hoof stays planted for 2/3 of a stride.
 offsets={'HL':0.0,'FL':.25,'HR':.5,'FR':.75}
 phase=(t/.9+offsets[n])%1.0;stance=2/3;stride=.23;toeOff=.08 if n.startswith('F') else .025
 if phase<stance:
  u=phase/stance;fore=stride*(u-.5);lift=0
  roll=-toeOff*smooth(.80,1,u)
 else:
  u=(phase-stance)/(1-stance)
  h00=2*u**3-3*u*u+1;h10=u**3-2*u*u+u;h01=-2*u**3+3*u*u;h11=u**3-u*u
  fore=stride*(.5*h00-.5*h01+((1-stance)/stance)*(h10+h11));lift=(math.sin(math.pi*u)**2)*(.045 if n.startswith('F') else .04)
  roll=-toeOff*(1-smooth(0,.30,u))+(.27 if n.startswith('F') else .065)*math.sin(math.pi*u)**2
 return fore,lift,roll

for clip in ['Idle','Walk_Mocap','Graze','Eat']:
 rig.animation_data_clear();rig.animation_data_create();action=bpy.data.actions.new(clip);rig.animation_data.action=action
 frames=count if clip=='Walk_Mocap' else 180
 for frame in range(frames+1):
  bpy.context.scene.frame_set(frame+1)
  for p in rig.pose.bones:p.matrix_basis=Matrix.Identity(4)
  t=frame/fps;phase=frame/frames;walking=clip=='Walk_Mocap';grazing=clip=='Graze';eating=clip=='Eat';bob=-.026+.003*math.cos(2*math.pi*t/.45) if walking else -.018+math.sin(2*math.pi*phase)*.0015
  # Torso load transfer: a small pelvis/shoulder roll and scapular glide.
  gait=2*math.pi*t/.9
  bodyR=(Matrix.Rotation(.012*math.sin(gait),3,'Y')@Matrix.Rotation(.007*math.cos(gait*2+.6),3,'X')@Matrix.Rotation(.009*math.sin(gait+.3),3,'Z')) if walking else Matrix.Identity(3)
  shift=Vector((.003*math.sin(gait) if walking else 0,0,bob))
  def bodypoint(p):return bodyR@p+shift
  for n in ['root','pelvis','spine','chest']:
   mat=bodyR.to_4x4()@rests[n];mat.translation=bodypoint(spec[n][0]);rig.pose.bones[n].matrix=mat;bpy.context.view_layer.update()
  neckA=bodypoint(spec['neck'][0])
  angle=1.28 if grazing else .16+.008*math.sin(2*math.pi*phase*4) if eating else .012*math.sin(gait+.5) if walking else .015*math.sin(2*math.pi*phase)
  q=bodyR@Matrix.Rotation(angle,3,'X');neckB=neckA+q@(spec['neck'][1]-spec['neck'][0]);headTurn=Matrix.Rotation(-math.pi/4,3,'Z')
  aim('neck',neckA,neckB);bpy.context.view_layer.update();headMatrix=(q@headTurn).to_4x4()@rests['head'];headMatrix.translation=neckB;rig.pose.bones['head'].matrix=headMatrix;bpy.context.view_layer.update()
  for n,foot0 in feet.items():
   foot=foot0.copy();fore=lift=roll=0
   if walking:
    fore,lift,roll=walk_foot(n,t);foot.y+=fore;foot.z+=lift
   # The hoof and long cannon are separate: toe-off no longer twists the whole shank.
   fetlock=foot+Matrix.Rotation(roll*.5,3,'X')@(spec[n+'_hoof'][0]-foot0)
   cannonOffset=spec[n+'_cannon'][0]-spec[n+'_cannon'][1]
   swing=lift/(.045 if n.startswith('F') else .04)
   cannonAngle=(.45 if n.startswith('F') else -.18)*swing+.08*fore/.115 if walking else 0
   hock=fetlock+Matrix.Rotation(cannonAngle,3,'X')@cannonOffset
   hip=bodypoint(spec[n+'_upper'][0])
   if walking and n.startswith('F'):hip+=Vector((0,fore*.10,-.003*swing))
   L1=(spec[n+'_upper'][1]-spec[n+'_upper'][0]).length;L2=(spec[n+'_lower'][1]-spec[n+'_lower'][0]).length
   knee=ik(hip,hock,L1,L2,n.startswith('H'))
   aim(n+'_upper',hip,knee);bpy.context.view_layer.update()
   aim(n+'_lower',knee,hock);bpy.context.view_layer.update()
   aim(n+'_cannon',hock,fetlock);bpy.context.view_layer.update()
   aim(n+'_hoof',fetlock,foot);bpy.context.view_layer.update()
  # Small jaw and ear motion, authored after retargeting; not attributed to mocap.
  jaw=rig.pose.bones['jaw'];jaw.rotation_quaternion=Vector((1,0,0)).rotation_difference(Vector((1,0,0)))
  if eating or grazing:jaw.rotation_quaternion=Matrix.Rotation((1+math.sin(2*math.pi*phase*6))*.012,3,'X').to_quaternion()
  for n,sign in [('ear_L',-1),('ear_R',1)]:rig.pose.bones[n].rotation_quaternion=Matrix.Rotation(math.sin(2*math.pi*phase+sign)**10*.08,3,'Y').to_quaternion()
  rig.pose.bones['tail'].rotation_quaternion=Matrix.Rotation(math.sin(2*math.pi*phase)*.05,3,'Y').to_quaternion()
  for p in rig.pose.bones:
   p.keyframe_insert(data_path='location',frame=frame+1,group=p.name);p.keyframe_insert(data_path='rotation_quaternion',frame=frame+1,group=p.name)
 # Put each clip in its own NLA track so the glTF exporter retains all four.
 slot=rig.animation_data.action_slot;rig.animation_data.action=None;track=rig.animation_data.nla_tracks.new();track.name=clip;strip=track.strips.new(clip,1,action)
 if hasattr(strip,'action_slot'):strip.action_slot=slot
 track.mute=True
 print('clip',clip,'frames',frames+1)
# Rebuild all four tracks after action authoring (animation_data_clear removes old tracks).
rig.animation_data_clear();rig.animation_data_create()
for clip in ['Idle','Walk_Mocap','Graze','Eat']:
 action=bpy.data.actions[clip];track=rig.animation_data.nla_tracks.new();track.name=clip;strip=track.strips.new(clip,1,action)
 if hasattr(strip,'action_slot') and action.slots:strip.action_slot=action.slots[0]
# Keep native and GLB copies available outside the website source.
rig.scale=(1.35,)*3
for track in rig.animation_data.nla_tracks:track.mute=False
rig.animation_data.action=None
bpy.context.scene.render.fps=60;bpy.context.scene.frame_start=1;bpy.context.scene.frame_end=181
# NLA export groups tracks by name; all strips are baked individually.
bpy.ops.wm.save_as_mainfile(filepath=str(r/'sika-rigged-mocap.blend'))
kwargs={'filepath':str(r/'sika-rigged-mocap.glb'),'export_format':'GLB','use_selection':False,'export_animations':True,'export_animation_mode':'NLA_TRACKS','export_nla_strips':True,'export_skins':True,'export_image_format':'JPEG','export_jpeg_quality':88,'export_force_sampling':True}
bpy.ops.export_scene.gltf(**kwargs)
print('EXPORTED',r/'sika-rigged-mocap.glb')

(r/'walk-calibration.json').write_text(json.dumps({'stride_duration':.9,'stance_fraction':2/3,'stride_length':.23,'model_scale':1.35,'speed_at_time_scale_one':.23/(.9*2/3)*1.35,'gait':'authored four-beat walk with continuous toe-off, planted stance and smooth swing'},indent=2))
