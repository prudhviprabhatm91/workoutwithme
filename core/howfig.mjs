// Which how-to drawings really show the exercise. A drawing is shown only when it depicts that exact movement;
// otherwise the sheet shows the written steps and no picture, so nobody copies the wrong position.
const FIG_FITS = {
  squat: [/\b(back|front|goblet|body-?weight|bodyweight|box|sumo|band|pause|zercher|dumbbell|dumbbell sumo|dumbbell front|landmine|barbell|freehand|prisoner|air)?\s*squat\b/, /split|bulgarian|pistol|hack|machine|smith|leg press|jump|sissy|cossack|thrust|to press|pendulum|belt|overhead|wall|single|one.leg|sit-to-stand|hold|lunge|lever|cable|chair|plie|kettlebell|weighted|anderson|pin|speed|bands|chains|rack|frankenstein|narrow|wide stance stiff|olympic|side to side|hip squat|step/],
  hinge: [/romanian deadlift|good morning|stiff.?legged? deadlift|\bdeadlift\b|rack pull/, /single|one.leg|sumo|smith|machine|cable|band|swing|snatch|clean|lever|car |axle|deficit|chains|seated|kettlebell|rickshaw|atlas|jefferson|hyperext/],
  lunge: [/\blunges?\b|split squats?/, /bulgarian|side|lateral|curtsy|jump|rear.?foot|elevated|smith|machine|overhead|crossover|sprint|step|cable|kettlebell|band|pass|lateral|rear lunge with|single.leg|suspended|alternating/],
  bridge: [/\b(glute|hip|barbell glute|banded glute|butt lift)\s*bridge\b/, /single|one.leg|physioball|ball|smith|thrust|march|elevated|feet up/],
  pushup: [/push-?ups?\b/, /wall|incline|knee|decline|handstand|archer|clap|pike|plyo|depth|ball|single|one.arm|side plank|clock|feet|drop|suspended|medicine|spider|off|dumbbell|to side|band|hindu|dive|t push|stability|isometric/],
  bench: [/\bbench press\b/, /incline|decline|smith|machine|standing|cable|board|pin|one.arm|leverage|neck|hammer|reverse|band|chains|floor|speed|guillotine|jm|kettlebell|single|alternating/],
  press: [/overhead press|shoulder press|military press|arnold press/, /machine|smith|landmine|seated|behind|one.arm|single|leverage|pike|clean|bradford|z press|incline|band|kettlebell|push press|alternating|cable|see.?saw|bottoms/],
  row: [/bent.?over (barbell |dumbbell |two-arm dumbbell |two.dumbbell )?rows?\b|pendlay row/, /rear delt|smith|one.arm|single|t-bar|cable|band|lying|seated|incline|chest|landmine|kettlebell|reverse/],
  pulldown: [/lat pull-?down|pulldown \(plate-loaded\)|machine pulldown/, /straight|single|one.arm|kneeling|behind|band|underhand|v-bar|close/],
  curl: [/\b(biceps?|dumbbell|barbell|ez-?bar|barbell or ez-bar|cable|hammer|reverse|zottman|alternate|standing)\s+curls?\b|^biceps curl|^hammer curl/, /leg|wrist|preacher|concentration|incline|spider|lying|seated|machine|behind|drag|high|overhead|prone|cross.?body|one.arm|single|rope|band|plate|21|bench|flexor|reverse plate/],
  triceps: [/push-?down|pressdown/, /straight.arm|lat|single|one.arm|reverse grip|v-bar|rope/],
  raise: [/lateral raise|side raise/, /machine|lying|incline|one.arm|single|seated|bent|rear|front|leaning|cable|band|power partial/],
  plank: [/^(plank|forearm plank|front plank)( \(hold\))?$/i, /$^/],
  crunch: [/^(crunch|crunches|basic crunch|floor crunch)$/i, /$^/],
  calf: [/standing calf raises?|^calf raises?( \(machine\))?$|dumbbell calf raise|single.leg calf raise|standing (barbell|dumbbell) calf raise|calf raise \(standing/, /seated|donkey|press|smith|shoulder|rocking|band|toe|reverse/],
  carry: [/farmer'?s? (carry|walk)|suitcase carry/, /$^/],
  march: [/\bmarch|high knees?/, /$^/],
  jack: [/jumping jacks?|star jumps?/, /$^/],
  legext: [/leg extensions?/, /$^/],
  legcurl: [/seated leg curl|leg curl \(seated or lying\)/, /$^/]
};
export function figFits(pat, name) {
  const r = FIG_FITS[pat]; if (!r) return false;
  const n = String(name || '').toLowerCase();
  return r[0].test(n) && !r[1].test(n);
}
