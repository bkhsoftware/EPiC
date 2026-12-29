// The poses behind every picture. See js/figure.js for how a pose is read.
// k: poses in order, looped. v: front, or left out for the side. p: things in the room. d and r: seconds moving and resting.
const at = (x, y, a, l) => [x + l * Math.cos(a * Math.PI / 180), y + l * Math.sin(a * Math.PI / 180)];
const F = 2.5; // ankle height when the foot is flat
const pose = (h, t, legs, arms, more = {}) => ({ h, t, legs, arms, ...more });
const both = x => [x, x];
const DOWN = ['a', -92, -86], FLAT = [['a', -8, 0], ['a', -8, 0]];
/** Standing with both feet at x. */
const stand = (x, arms = both(DOWN), more) => pose([x, 48.4], 90, [[x, F], [x + 2, F]], arms, more);
/** A straight body from the ankles (or the knees, l = 23) up to the shoulders at angle a. */
const straight = (x, y, a, hand, l = 46, more = {}) => pose(at(x, y, a, l), a, both(['a', 180 + a, l === 46 ? 180 + a : 180]), both(hand), { ft: l === 46 ? both(-65) : both(180), ...more });
/** Lying on the back with the head to the left. */
const supine = (legs, arms = both(['a', -7, -3]), more = {}) => pose([66, 6], 180, legs, arms, { n: 180, ...more });
/** On hands and knees. */
const fours = (more = {}) => pose([60, 27], 0, both(['a', -90, -180]), both([89, 1]), { ft: both(-180), ...more });
const front = (h, t, legs, arms, more) => pose(h, t, legs, arms, more);
const HANG = [['a', -84, -90], ['a', 264, 270]], FEET = [[73, F], [59, F]];

export const FIG = {
  /* warm */
  march: { d: .55, r: .05, still: 0, quiet: true, k: [
    pose([64, 48.4], 90, [['a', -12, -95], ['a', -90, -90]], [['a', -118, -55], ['a', -62, 12]]),
    pose([64, 48.4], 90, [['a', -90, -90], ['a', -12, -95]], [['a', -62, 12], ['a', -118, -55]])] },
  shake: { v: 'front', d: .16, r: 0, quiet: true, still: 0, k: [
    front([65, 46.5], 89, FEET, [['a', -62, -40], ['a', 232, 250]], { lift: 1.5 }), front([67, 45], 92, FEET, [['a', -72, -75], ['a', 244, 222]], { lift: 0 }),
    front([66.5, 46.8], 91, FEET, [['a', -56, -60], ['a', 240, 262]], { lift: 1.5 }), front([65.5, 45.2], 88, FEET, [['a', -70, -42], ['a', 236, 230]], { lift: 0 })] },
  dance: { v: 'front', d: .6, r: .05, quiet: true, still: 0, k: [
    front([61, 44], 84, [[79, F], [55, F]], [['a', 25, 75], ['a', 215, 150]]), front([66, 47], 90, [[77, F], [55, F]], [['a', -20, 30], ['a', 200, 150]]),
    front([71, 44], 96, [[77, F], [53, F]], [['a', -35, 30], ['a', 155, 105]]), front([66, 47], 90, [[77, F], [55, F]], [['a', -20, 30], ['a', 200, 150]])] },
  'arm-swings': { d: 1.1, r: .1, k: [pose([62, 43], 80, [[62, F], [64, F]], both(['a', -122, -116])), pose([62, 48.4], 90, [[62, F], [64, F]], both(['a', 74, 82]))] },
  'shoulder-rolls': { v: 'front', d: .9, r: .1, k: [front([66, 48.4], 90, FEET, HANG, { lift: -1 }), front([66, 48.4], 90, FEET, [['a', -76, -90], ['a', 256, 270]], { lift: 5 })] },
  'lift-sky': { v: 'front', d: 3.2, r: .8, k: [front([66, 46.5], 90, FEET, [['a', -62, 208], ['a', 242, -28]]), front([66, 48.4], 90, FEET, [['a', 74, 104], ['a', 106, 76]])] },
  'side-bend': { v: 'front', d: 1.8, r: .4, k: [front([66, 48], 90, [[75, F], [57, F]], HANG), front([63, 47.5], 66, [[75, F], [57, F]], [['a', -92, -96], ['a', 72, 40]]),
    front([66, 48], 90, [[75, F], [57, F]], HANG), front([69, 47.5], 114, [[75, F], [57, F]], [['a', 108, 140], ['a', 272, 276]])] },
  'hip-circles': { v: 'front', d: .7, r: 0, quiet: true, still: 0, k: [[59, 45, 76], [66, 43, 90], [73, 45, 104], [66, 46.5, 90]].map(([x, y, t]) => front([x, y], t, [[78, F], [54, F]], [[x + 7, y + 3], [x - 7, y + 3]])) },
  'cat-cow': { d: 2, r: .4, k: [fours({ bow: -5, n: 35 }), fours({ bow: 7, n: -48 })] },
  'down-dog': { d: 2, r: 1, k: [pose([58, 32], -28, [[34, 5], [36, 5]], both([102, 1]), { n: -34, ft: both(-35) }), pose([62, 40], -45, [[36, F], [38, F]], both([100.4, 1.4]), { n: -58 })] },
  'low-lunge': { d: 2.2, r: 1.2, k: [pose([60, 24], 88, [['a', -118, 180], [84, F]], both(['a', -72, -30]), { ft: [180, 0] }), pose([65, 21.6], 94, [['a', -131, 180], [84, F]], both(['a', 74, 84]), { ft: [180, 0] })] },
  'deep-squat': { d: 2.4, r: .2, quiet: true, k: [pose([50, 13], 72, [[63, F], [66, F]], both([77, 33])), pose([54, 13], 66, [[63, F], [66, F]], both([79, 32]))] },
  ginga: { d: .75, r: .12, quiet: true, still: 0, k: [
    pose([62, 37], 66, [[36, 6], [80, F]], [['a', -28, 62], ['a', -140, -70]], { ft: [-55, 0] }), pose([68, 40], 78, [[62, F], [74, F]], [['a', -70, 30], ['a', -70, 30]]),
    pose([62, 37], 66, [[80, F], [36, 6]], [['a', -140, -70], ['a', -28, 62]], { ft: [0, -55] }), pose([68, 40], 78, [[74, F], [62, F]], [['a', -70, 30], ['a', -70, 30]])] },

  /* push */
  'fist-press': { v: 'front', d: 1.5, r: 1.5, quiet: true, k: [front([66, 48.4], 90, FEET, [[72, 64], [60, 64]]), front([66, 48.4], 90, FEET, [[67.5, 66], [64.5, 66]])] },
  'wall-push': { p: [['wall', 102]], d: 1.5, k: [straight(58, F, 79, [99, 73], 46, { ft: both(0) }), straight(58, F, 63, [99, 73], 46, { ft: both(0) })] },
  'counter-push': { p: [['counter', 90, 41]], d: 1.6, k: [straight(26, 5, 48.5, [92, 42]), straight(26, 5, 37, [92, 42])] },
  'knee-push': { d: 1.7, k: [straight(42, 4, 27, [87.6, 1], 23), straight(42, 4, 5, [87.6, 1], 23)] },
  'push-up': { d: 1.7, k: [straight(18, 6, 16.5, [89, 1]), straight(18, 6, 4, [89, 1])] },
  dand: { d: 1.3, r: .2, still: 1, k: [pose([50.5, 38.5], -43, [[21.5, 4], [22, 4]], both([91, 1]), { n: -55, ft: both(-50) }), pose([64.6, 19.5], -24, [[21.5, 4], [22, 4]], both([91, 1]), { n: 0, ft: both(-60) }), pose([67.2, 8.5], 40, [[21.5, 4], [22, 4]], both([91, 1]), { n: 70, ft: both(-60) })] },

  /* pull */
  'blade-squeeze': { d: 1.3, r: .8, k: [stand(64, both(['a', -68, 14])), stand(64, both(['a', -140, -8]), { n: 92 })] },
  'towel-pull': { towel: [93, 11], d: 1.5, r: 1.6, k: [pose([46, 6], 74, [[91.5, 6], [92, 6]], both([72, 20]), { ft: both(90) }), pose([46, 6], 93, [[91.5, 6], [92, 6]], both([64, 19]), { ft: both(90) })] },
  'back-lift': { d: 1.7, r: .9, k: [pose([62, 6], 0, both(['a', 181.5, 181.5]), both(['a', 183, 183]), { ft: both(200) }), pose([62, 6], 15, both(['a', 181.5, 181.5]), both(['a', 176, 172]), { n: 12, ft: both(200) })] },
  swimming: { d: .9, r: .25, quiet: true, still: 0, k: [
    pose([58, 6], 8, [['a', 180, 179], ['a', 168, 168]], [['a', 24, 24], ['a', -5, -5]], { n: 6, ft: [190, 175] }), pose([58, 6], 8, [['a', 168, 168], ['a', 180, 179]], [['a', -5, -5], ['a', 24, 24]], { n: 6, ft: [175, 190] })] },
  'bag-row': { p: [['chair', 82, -1]], bag: 0, d: 1.4, r: .4, k: [pose([46, 42], 8, [[60, F], [35, F]], [[73.5, 22], [88, 27]]), pose([46, 42], 8, [[60, F], [35, F]], [[62, 37], [88, 27]])] },
  'bag-row-two': { bag: 0, d: 1.4, r: .4, k: [pose([48, 41], 18, [[58, F], [60, F]], both([74, 25])), pose([48, 41], 18, [[58, F], [60, F]], both([61, 37]))] },

  /* legs */
  'calf-raise': { p: [['wall', 90]], d: 1.2, r: .5, k: [pose([63, 48.4], 90, [[63, F], [65, F]], [['a', -92, -86], [87, 70]]), pose([66.5, 54.4], 90, [[66.5, 8.5], [68.5, 8.5]], [['a', -92, -86], [87, 72]], { ft: both(-60) })] },
  'chair-stand': { p: [['chair', 38, 1]], d: 1.1, r: .15, still: 1, k: [pose([48, 30], 90, [[70, F], [72, F]], both(['a', -30, 8])), pose([54, 33], 54, [[70, F], [72, F]], both(['a', -10, 12])), pose([69, 48.2], 90, [[70, F], [72, F]], both(['a', -72, -40])), pose([54, 33], 54, [[70, F], [72, F]], both(['a', -10, 12]))] },
  'leg-raise': { d: 1.7, r: .5, k: [supine([['a', 1, 1], [88, F]], undefined, { ft: [80, 0] }), supine([['a', 42, 42], [88, F]], undefined, { ft: [122, 0] })] },
  'wall-sit': { p: [['wall', 40]], d: 2, r: .3, quiet: true, k: [pose([47, 26], 90, [[70, F], [72, F]], both([64, 34])), pose([47, 25.2], 90, [[70, F], [72, F]], both([64, 33.6]))] },
  squat: { d: 1.6, k: [stand(66), pose([51, 24], 58, [[66, F], [68, F]], both(['a', 0, 6]), { n: 72 })] },
  'split-squat': { d: 1.6, k: [pose([62, 43], 90, [[43, 8], [81, F]], both(DOWN), { ft: [-60, 0] }), pose([60, 24], 88, [[43, 8], [81, F]], both(DOWN), { ft: [-60, 0] })] },
  'side-lunge': { v: 'front', d: 1.4, still: 1, k: [front([66, 40], 90, [[96, F], [36, F]], [[70, 60], [62, 60]]), front([81, 22], 80, [[96, F], [36, F]], [[91, 43], [83, 43]]), front([66, 40], 90, [[96, F], [36, F]], [[70, 60], [62, 60]]), front([51, 22], 100, [[96, F], [36, F]], [[49, 43], [41, 43]])] },
  'reverse-lunge': { d: 1.6, k: [pose([72, 48.4], 90, [[72, F], [74, F]], both(DOWN)), pose([53, 24], 86, [[36, 8], [74, F]], both(DOWN), { ft: [-60, 0] })] },
  baithak: { d: 1.2, r: .1, k: [stand(66, both(['a', -6, 0])), pose([51, 15], 72, [[66, 8.5], [68, 8.5]], both(['a', -112, -96]), { n: 80, ft: both(-60) })] },

  /* hinge */
  'leg-back': { p: [['wall', 98]], d: 1.4, r: .5, k: [pose([70, 48.4], 90, [['a', -90, -90], [72, F]], [['a', -92, -86], [95, 70]]), pose([71, 48.4], 85, [['a', -120, -120], [72, F]], [['a', -92, -86], [95, 70]], { ft: [-25, 0] })] },
  'hip-hinge': { d: 1.7, k: [pose([64, 48.4], 90, [[64, F], [66, F]], both([67, 53])), pose([51, 44], 20, [[64, F], [66, F]], both([57, 48.5]), { n: 26 })] },
  bridge: { d: 1.6, r: .7, k: [supine([[88, F], [90, F]]), pose([61.7, 20.8], 212, [[88, F], [90, F]], both(['a', -7, -3]), { n: 180 })] },
  'bag-lift': { bag: 0, d: 1.7, k: [pose([64, 48.4], 90, [[64, F], [66, F]], both(['a', -84, -84])), pose([48, 37], 30, [[62, F], [64, F]], both(['a', -98, -91]), { n: 40 })] },
  'single-bridge': { d: 1.6, r: .6, k: [supine([['a', 48, 32], [86, F]], undefined, { ft: [115, 0] }), pose([61.7, 20.8], 212, [['a', 32, 32], [86, F]], both(['a', -7, -3]), { n: 180, ft: [115, 0] })] },

  /* core */
  'knee-lift': { d: .9, r: .1, still: 1, k: [pose([64, 48.4], 92, [['a', -90, -90], ['a', -90, -90]], both(['a', 72, 88])), pose([64, 48.4], 80, [['a', 6, -92], ['a', -90, -90]], both(['a', -34, -20])),
    pose([64, 48.4], 92, [['a', -90, -90], ['a', -90, -90]], both(['a', 72, 88])), pose([64, 48.4], 80, [['a', -90, -90], ['a', 6, -92]], both(['a', -34, -20]))] },
  'toe-taps': { d: 1, r: .15, still: 1, k: [supine(both(['a', 90, 2])), supine([['a', 45, -58], ['a', 90, 2]]), supine(both(['a', 90, 2])), supine([['a', 90, 2], ['a', 45, -58]])] },
  'dead-bug': { d: 1.5, r: .25, still: 1, k: [supine(both(['a', 90, 2]), both(['a', 90, 90])), supine([['a', 90, 2], ['a', 14, 8]], [['a', 166, 172], ['a', 90, 90]], { ft: [0, 80] }), supine(both(['a', 90, 2]), both(['a', 90, 90])), supine([['a', 14, 8], ['a', 90, 2]], [['a', 90, 90], ['a', 166, 172]], { ft: [80, 0] })] },
  'belly-brace': { d: 3, r: .5, quiet: true, k: [pose([64, 48.4], 90, [[64, F], [65, F]], both([70.5, 57]), { bow: -1.8 }), pose([64, 48.4], 90, [[64, F], [65, F]], both([68.6, 57]), { bow: .8 })] },
  'bird-dog': { d: 1.5, r: .6, k: [fours({ arms: both(['a', -90, -88]) }), fours({ arms: [['a', 2, 4], ['a', -90, -88]], legs: [['a', -90, -180], ['a', -180, -180]], n: -6, ft: [-180, -120] })] },
  'bag-hold': { v: 'front', bag: 0, d: 2, r: .2, quiet: true, k: [front([66, 48.4], 90, FEET, [['a', -82, -90], ['a', 250, 262]]), front([66, 48.4], 90, FEET, [['a', -82, -90], ['a', 250, 262]], { lift: 1 })] },
  'knee-plank': { d: 2, r: .2, quiet: true, k: [straight(40, 4, 13.8, ['a', -90, 0], 23), straight(40, 4, 13.2, ['a', -90, 0], 23)] },
  'side-plank-knee': { v: 'flat', d: 2, r: .3, quiet: true, k: [straight(40, 4, 13.8, ['a', -90, 0], 23, { arms: [['a', 90, 90], ['a', -90, 0]] }), straight(40, 4, 14.6, ['a', -90, 0], 23, { arms: [['a', 88, 90], ['a', -90, 0]] })] },
  plank: { d: 2, r: .2, quiet: true, k: [straight(16, 5, 8.6, ['a', -90, 0]), straight(16, 5, 8.2, ['a', -90, 0])] },
  bear: { d: 1.4, r: 1.6, k: [pose([50, 26], 2, [[35, 7], [36, 7]], both([78, 1.5]), { ft: both(-60), n: -4 }), pose([50, 30.5], -3, [[35, 7], [36, 7]], both([78, 2.4]), { ft: both(-60), n: -8 })] },
  'side-plank': { v: 'flat', d: 2, r: .3, quiet: true, k: [straight(16, 5, 8.6, ['a', -90, 0], 46, { arms: [['a', 90, 90], ['a', -90, 0]], ft: both(-20) }), straight(16, 5, 9.2, ['a', -90, 0], 46, { arms: [['a', 88, 90], ['a', -90, 0]], ft: both(-20) })] },

  /* balance */
  'weight-shift': { v: 'front', d: 2.2, r: .4, still: 1, k: [front([57, 41], 90, [[82, F], [50, F]], [['a', -30, 25], ['a', 210, 155]]), front([75, 41], 90, [[82, F], [50, F]], [['a', -30, 25], ['a', 210, 155]])] },
  'one-leg': { p: [['wall', 92]], d: 1.4, r: 3, k: [pose([66, 48.4], 90, [['a', -90, -90], [67, F]], [['a', -92, -86], [89, 70]]), pose([66, 48.4], 90, [['a', -28, -108], [67, F]], [['a', -92, -86], [89, 70]])] },
  tree: { v: 'front', d: 1.8, r: 2.6, k: [front([62, 48.4], 90, [[64, 20], [58, F]], [['a', -55, 170], ['a', 235, 10]], { ft: [-60, 200] }), front([62, 48.4], 90, [[64, 20], [58, F]], [['a', 72, 106], ['a', 108, 74]], { ft: [-60, 200] })] },
  'warrior-two': { v: 'front', d: 1.8, r: 2.4, k: [front([66, 37], 90, [[99, F], [33, F]], [['a', 0, 0], ['a', 180, 180]]), front([73, 30], 90, [[99, F], [33, F]], [['a', 0, 0], ['a', 180, 180]])] },
  'warrior-three': { d: 1.8, r: 1.6, k: [pose([62, 48.4], 90, [['a', -90, -90], [63, F]], both(['a', -70, -60])), pose([60, 47.6], 8, [['a', -177, -177], [63, F]], both(['a', 4, 6]), { ft: [-110, 0], n: 4 })] },

  /* calm */
  breath: { p: [['chair', 50, 1]], d: 4, r: .4, quiet: true, k: [pose([60, 30], 89, [[82, F], [84, F]], both([68, 40])), pose([60, 30], 92, [[82, F], [84, F]], both([69.5, 41]), { bow: -1.4 })] },
  'stand-tree': { d: 4, r: .3, quiet: true, k: [pose([62, 46], 89, [[64, F], [66, F]], both(['a', -32, 14])), pose([62, 46.6], 90, [[64, F], [66, F]], both(['a', -29, 17]))] },
  child: { d: 4, r: .3, quiet: true, k: [pose([44, 12], -6, both(['a', -20, 180]), both(['a', -10, -5]), { n: 0, bow: 4, ft: both(180) }), pose([44, 12.6], -7, both(['a', -21, 180]), both(['a', -10, -5]), { n: 0, bow: 5.4, ft: both(180) })] },
  'knees-hug': { d: 3, r: .3, quiet: true, k: [supine(both(['a', 118, -20]), both([61.5, 21.5]), { h: [70, 6] }), supine(both(['a', 126, -14]), both([58.6, 21.5]), { h: [70, 6.6] })] },
  'legs-wall': { p: [['wall', 100]], d: 4, r: .3, quiet: true, k: [supine([['a', 86, 86], ['a', 84, 84]], both(['a', -7, -3]), { h: [91, 6], ft: both(150) }), supine([['a', 86, 86], ['a', 84, 84]], both(['a', -7, -3]), { h: [91, 6], ft: both(150), bow: -1 })] },
  rest: { d: 4, r: .3, quiet: true, k: [supine(both(['a', -1.5, -1.5]), both(['a', -7, -3]), { h: [62, 6], ft: both(70) }), supine(both(['a', -1.5, -1.5]), both(['a', -7, -3]), { h: [62, 6], ft: both(70), bow: -1.2 })] },
};
