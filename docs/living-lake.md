# Living lake

The eight named deer have individual traits, persistent ages, mother links and bonds. Their needs select walking, grazing, rest, drinking, playing with leaves and following their mother. Social encounters require actual proximity before a log entry is recorded; adults may gently spar, retreat and recover. Young companions chase; calmer companions nuzzle. The original feeding interaction takes priority over autonomous choices.

One world day is 300 active seconds. The initial pregnant doe has a due time 240 seconds into the first world. Future pregnancies follow bonded adult encounters, exclude parent/child and sibling pairs, last two world days and have a six-day recovery period. The population is capped at twelve. Newborns are real cloned skinned deer in the scene, inherit mother links and size, follow their mothers and gradually grow. No visual mating, injury, death or absence penalties are included.

World memory uses localStorage key `yuko.deer-world.v1`: names, ages, positions, relationships, needs, random seed, pregnancies and the latest 24 events. Hidden-page/pagehide and periodic saves persist progress. Offline progression is applied once on load and capped at 1,800 seconds; needs are normalized for a calm return. Corrupt/unavailable storage falls back gracefully. A stale tab refuses to overwrite a newer tab's saved world. This version is browser-local, not account/cross-device synchronization. The UI states this clearly.

The lake boat uses a distance-sampled curve that stays outside pier/hull clearance. Boarding at the opened pier rail requires proximity. Aboard: start, stop, look freely, face the bow, return along the shorter route, and disembark only at the dock. Walking/feeding/bell interactions are disabled aboard; ground position is restored on exit. Pause and hidden-tab state stop travel; reduced motion removes bob/roll.

Validation: `node tests/living-world.mjs`, `node tests/deer-playback.mjs`, and Blender `--python-exit-code 1 --python tests/deer-rig.py`. Browser QA covers the named roster, tracking, persistent return view, live activities, full boarding/sailing/pause/return/exit flow, and responsive controls.


## Guided comfort journey

Six optional exploration tasks are driven by observable gameplay: eight seconds near the entrance torii; fifteen seconds of stationary listening (or a silent observation alternative); fifteen seconds looking at a nearby deer or one completed feeding; one triggered sound object followed by eight seconds of stillness; twenty seconds seated by the lake or stopped aboard away from the dock; and an explicit offering action inside the shrine. Stops accumulate without failure timers. Tasks may be skipped/retried, and a journey may end early.

Before/after surveys optionally record 0–10 comfort, calm, tension and focus. Results show actual paired differences, task completion/skips and active exploration time. Missing ratings stay missing. No treatment score, diagnosis or inferred medical efficacy is produced. Up to twenty sessions persist locally under `yuko.comfort-journeys.v1`; the five most recent paired comfort changes may be summarized descriptively. Free-form offering text is never copied into storage and is cleared on submission. WHO/NHS self-help materials are linked as design references, not clinical validation of the website.

The sacred mirror's support previously ended on exactly the same depth plane as the face. The post was moved behind a separate backing; geometry checks verify an 8 cm separation and browser close-up confirms the z-fighting artifact is removed.
