// What a supplement does for the goal of building lean muscle and losing fat, for the ones with no calories,
// protein or vitamins to show, plus a streak of days in a row it was logged. Pure: no DOM, no storage.
// Sources: NIH Office of Dietary Supplements (exercise and athletic performance), the AIS supplement framework,
// and the International Society of Sports Nutrition position stand on creatine (2017).
// short: one line for the food log. long: the fuller note on the food sheet. daily: works by building up with daily use.
export const SUPP_GOAL = {
  creatine: { daily: true, short: 'No calories or protein and no fat burning. Daily use builds strength over weeks.',
    long: 'For lean muscle and fat loss: creatine has about 0 kcal and no protein, and it doesn\'t burn fat. What it does is let you get a rep or two more and lift a little heavier, and over weeks that extra work builds more muscle. Take 3 to 5 g every day at any time of day; it builds up in your muscles, so taking it daily matters more than timing. Your weight may rise 1 to 2 kg from water held in the muscle, which is not fat.' },
  betaalanine: { daily: true, short: 'No calories or protein and no fat burning. Works after weeks of daily use.',
    long: 'For lean muscle and fat loss: beta-alanine has no calories or protein and doesn\'t burn fat. It may help you push through hard efforts lasting about 1 to 4 minutes, like high-rep sets or intervals. It builds up over about 4 weeks of daily use; split the label dose into smaller ones if your skin tingles.' },
  citrulline: { short: 'No calories or protein. Little proof it helps strength.',
    long: 'For lean muscle and fat loss: citrulline has no calories or protein and doesn\'t burn fat. Studies show little or no gain in strength or reps, so it is optional at best.' },
  hmb: { short: 'No calories or protein. Experts disagree on any benefit.',
    long: 'For lean muscle and fat loss: HMB has no calories or protein and doesn\'t burn fat. Experts disagree on whether it speeds recovery; it doesn\'t add muscle beyond what training and enough protein already do.' },
  bcaa: { short: 'Adds little if you already reach your daily protein.',
    long: 'For lean muscle and fat loss: BCAAs are 3 of the building blocks already in protein foods, and they aren\'t a complete protein, so the app adds no protein for them. If you reach your daily protein, they add little for muscle, and they don\'t burn fat.' },
  glutamine: { short: 'No shown benefit for muscle or fat loss.',
    long: 'For lean muscle and fat loss: glutamine has about 20 kcal a scoop and no shown benefit for building muscle or losing fat. It may ease soreness a little.' },
  carnitine: { short: 'Doesn\'t burn belly fat on its own. Your calorie deficit does that.',
    long: 'For lean muscle and fat loss: L-carnitine has no calories, and it hasn\'t been shown to burn belly fat on its own. Fat loss comes from eating a little less than you burn, which this app tracks for you.' },
  ala: { short: 'No shown benefit for exercise or fat loss.',
    long: 'For lean muscle and fat loss: alpha-lipoic acid has no calories and no shown benefit for exercise, muscle or fat loss.' },
  preworkout: { short: 'Helps you train harder. It doesn\'t burn fat by itself.',
    long: 'For lean muscle and fat loss: a pre-workout has only a few calories. The caffeine in it can help you train harder, which helps muscle and fat loss a little, but it doesn\'t burn fat by itself. Take it 30 to 60 minutes before training and not within about 6 hours of bedtime, because poor sleep works against both goals.' },
  testbooster: { short: 'No effect on muscle, strength or fat.',
    long: 'For lean muscle and fat loss: studies show no effect on muscle, strength, fat or hormones, and these products can hide banned or risky ingredients. Training, protein and sleep do what they promise.' },
  ashwagandha: { short: 'No calories and no shown fat loss. May help stress and sleep.',
    long: 'For lean muscle and fat loss: ashwagandha has no calories and no shown effect on fat loss. Small studies suggest less stress and better sleep, which helps recovery.' },
  probiotic: { short: 'No direct effect on muscle or fat loss.',
    long: 'For lean muscle and fat loss: probiotics have no calories and no proven effect on muscle or fat loss.' },
  vitd3: { daily: true, short: 'No calories. Helps if your level is low, which is common in India.',
    long: 'For lean muscle and fat loss: vitamin D3 has no calories and doesn\'t burn fat. If your blood level is low, topping it up helps your bones and muscles work normally. Take it with a meal that has some fat in it, and let a blood test set your dose.' },
  vitb12: { daily: true, short: 'No calories. Helps if you are low, more common if you eat little meat.',
    long: 'For lean muscle and fat loss: B12 has no calories and doesn\'t burn fat or give energy on its own. If you are low, which is more common in vegetarians, it helps your blood and nerves work normally. A blood test shows if you need it.' },
  omega3: { daily: true, short: 'About 9 kcal a capsule. No direct fat burning.',
    long: 'For lean muscle and fat loss: each capsule adds about 9 kcal of fat and doesn\'t burn fat on its own. It may help heart health, mainly if you eat little fish. Take it with a meal.' },
  glucosamine: { short: 'No effect on muscle or fat. Mixed results for knee pain.',
    long: 'For lean muscle and fat loss: glucosamine has no calories and no effect on muscle or fat. Results for knee pain are mixed.' }
};
export const goalNote = id => SUPP_GOAL[id] || null;
// supplements taken weekly or less often get no streak
export const NO_STREAK = new Set(['vitd60k']);
const DAY = 86400000;
const toNum = k => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(k || ''); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) / DAY : NaN; };
// days: day keys (YYYY-MM-DD) on which it was logged; today: today's key.
// Counts back from today if it was logged today, otherwise from yesterday.
export function streak(days, today) {
  const t = toNum(today); if (!Number.isFinite(t)) return { n: 0, today: false };
  const set = new Set([...(days || [])].map(toNum).filter(Number.isFinite));
  const loggedToday = set.has(t); let d = loggedToday ? t : t - 1, n = 0;
  while (set.has(d) && n < 3660) { n++; d--; }
  return { n, today: loggedToday };
}
export function streakWords(name, s, daily = false) {
  if (!s || !s.n) return '';
  if (s.today) return s.n === 1 ? `${name}: day 1.${daily ? ' It works through daily use, so log it again tomorrow.' : ''}` : `${name}: ${s.n} days in a row.`;
  if (s.n === 1) return `You took ${/^[A-Z][a-z]/.test(name) ? name[0].toLowerCase() + name.slice(1) : name} yesterday. Log it today to keep it going.`;
  return `${name}: ${s.n} days in a row up to yesterday. Log it today to keep it going.`;
}
