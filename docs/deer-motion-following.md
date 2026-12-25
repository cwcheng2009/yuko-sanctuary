# 骨架鹿、動捕行走、可移動仙貝與嘴部修正

正式場景以 Tripo P1 生成並經 Blender 修整的 GLB 取代舊程序鹿。模型有 22 個骨骼、四權重蒙皮及 Idle、Walk_Mocap、Graze、Eat 四個片段。八隻鹿共用網格及材質，骨架與混合器各自獨立；三隻成鹿、兩隻幼鹿、三隻鹿仔，最大與最小尺度約相差兩倍。出生位置會避開固定建物及彼此重疊。

行走片段節錄 Lei Han 等人的 Lifelike Agility 四足動捕資料 dog_quad_walk_001.bvh，原始 120 Hz 的第 2340–2508 幀，轉為 30 Hz、1.4 秒循環。腳部軌跡經比例調整、落地修正、IK 與循環接縫混合。來源是犬，不是鹿；低頭、吃食、耳朵與嘴部另行製作。完整作者、CC BY 4.0 授權及改作項目保存在 dist/assets/sika-motion-provenance.json，並在網站授權頁標註。

F 拿出／收起仙貝。食物拿在前方時跟著行走與視角移動；可直接拖曳仙貝，或點「移動仙貝」後拖曳畫面，把食物移到附近可行走區域。「拿回手中」恢復攜帶模式。鹿的目標是食物位置，不是固定玩家座標。食物停穩且鹿靠近後才開始吃，移走食物會中止吃食並繼續跟隨；完成一次才計一次餵食。仙貝高度可在 0.45–1.30 公尺間調整，鹿仔夠不到太高的食物時會等待，介面提示降低高度；進食中上下移走食物也會停止吃食。尋路避開建築、欄杆與非地面區域，並處理鹿彼此及玩家的距離；直線接近也檢查柱基，不能忽略尋路結果而卡在鳥居柱旁。

嘴部修正：取消直接扭轉頭部頂點的變形；保留原始嘴形，改由頭骨旋轉。口鼻區域以頭骨為主，避免左右嘴角由不同關節拉扯，下顎只保留非常小的下唇動作。已焊接 Tripo 重疊接縫，避免骨架變形裂開。Blender 跨四個片段檢查 355 條口鼻邊，長度比約 0.9975–1.0022，並檢視正面、側面及進食近景。

驗證：實際 GLB 解析、四片段、蒙皮權重總和、動畫頂點有限值與體積範圍、食物移動後跟隨、停穩才吃、單次消耗、暫停、取消、地面與尋路。瀏覽器實測 F、拿著走、拖曳／移動模式、進食中移開食物，以及修正後嘴部近景；未出現執行錯誤。既有導航、聲音與小物測試通過。

原始及可編輯交付檔在工作區 outputs/tripo-deer/，包含原始 Tripo GLB、修整後骨架 GLB、Blender .blend、製作與動捕抽取腳本、選取後軌跡、來源及驗證紀錄。本次沒有再呼叫付費生成。


## Leg stiffness correction

The old front-leg targets exceeded the two-bone reach during stance, locking the knee. The revised authored four-beat gait uses a slower authored 0.9-second stride with continuous contact/swing trajectories: 2/3 stance with a planted hoof, 0.23 model-unit stride, 0.050–0.055 swing clearance, and articulated hoof roll. Lower walking hips preserve knee flexion. All cyclic head, ear and tail channels now close exactly. Runtime playback uses the calibrated stance velocity multiplied by the 1.35 rig scale and each deer's individual size.

Rebuild with Blender using `tools/deer/rig-sika.py`; copy its generated GLB into `dist/assets/sika-rigged-mocap.glb`. The clip name `Walk_Mocap` remains for runtime compatibility; provenance records the authored correction.


## Stable playback and living behaviors

A moving lookahead target, continuous steering, acceleration and avoidance-side commitment replace the old move/stop oscillation near route points. Failed A* requests wait for their retry timer. Animation cadence follows filtered displacement and uses soft transitions rather than freezing a hoof in midair. The 60 fps GLB now closes toe-off position/velocity and hoof rotation across stance/swing, with reduced hock motion. Rig tests cover all 109 walk keys, loop seam, joint gaps, knee flexion and maximum per-key angular change.
