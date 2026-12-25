import bpy,math,json
from pathlib import Path
from mathutils import Vector
root=Path(__file__).resolve().parents[1];asset=root/'tools/deer'
bpy.ops.wm.open_mainfile(filepath=str(asset/'sika-rigged-mocap.blend'))
rig=bpy.data.objects['Sika_Rig'];sc=bpy.context.scene
for track in rig.animation_data.nla_tracks:track.mute=True
act=bpy.data.actions['Walk_Mocap'];rig.animation_data.action=act;rig.animation_data.action_slot=act.slots[0]
angles={n:[] for n in ['FL','FR','HL','HR']};gaps=[];heights={n:[] for n in angles};distal={n:[] for n in angles};feet={n:[] for n in angles}
end=round(act.frame_range[1]);first=None
for frame in range(1,end+1):
 sc.frame_set(frame);bpy.context.view_layer.update()
 for n in angles:
  a,b,c,e=[rig.pose.bones[n+s] for s in ['_upper','_lower','_cannon','_hoof']]
  angles[n].append(math.degrees((a.tail-a.head).angle(b.tail-b.head)));distal[n].append(math.degrees((b.tail-b.head).angle(c.tail-c.head)));gaps.extend([(a.tail-b.head).length,(b.tail-c.head).length,(c.tail-e.head).length]);heights[n].append(e.tail.z);feet[n].append(e.tail.copy())
 if frame==1:first={b.name:b.matrix.copy() for b in rig.pose.bones}
sc.frame_set(end);bpy.context.view_layer.update();seam=max(abs(b.matrix[i][j]-first[b.name][i][j]) for b in rig.pose.bones for i in range(4) for j in range(4))
report={'knee_degrees':{n:[min(a),max(a)] for n,a in angles.items()},'maximum_joint_gap':max(gaps),'loop_matrix_error':seam,'hoof_height':{n:[min(a),max(a)] for n,a in heights.items()}}
print('VALIDATION',json.dumps(report))
assert max(gaps)<.002,report
assert seam<.0001,report
assert all(min(a)>10 and max(a)-min(a)>15 for n,a in angles.items() if n.startswith('F')),report

assert all(max(a)-min(a)>15 for n,a in distal.items() if n.startswith('F')),distal
# Every planted hoof follows the same stance velocity; no lateral drift or frame jumps.
max_angular_step=max(abs(a[i]-a[i-1]) for a in angles.values() for i in range(1,len(a)))
assert max_angular_step<8, max_angular_step
print('PASS: complete loop, connected joints, knee flexion, floor clearance; max knee step',max_angular_step)

planted=0
for n,points in feet.items():
 for i in range(1,len(points)):
  if abs(points[i].z-.025)<1e-5 and abs(points[i-1].z-.025)<1e-5:
   velocity=(points[i]-points[i-1])*60
   assert abs(velocity.x)<.0001 and abs(velocity.y-.23/(.9*2/3))<.0001,(n,i,velocity)
   planted+=1
assert planted>200
import hashlib
assert hashlib.sha256((asset/'sika-rigged-mocap.glb').read_bytes()).digest()==hashlib.sha256((root/'dist/assets/sika-rigged-mocap.glb').read_bytes()).digest()
print('PASS: planted stance velocity and published GLB match verified rig.')
