// Study blocks and the timetable for each time and goal.
// B = question types this block prepares for Part B. A = exact Part A questions it prepares.
export const BLOCKS = {
  rules: { mod: 0, title: 'Know the paper', line: 'Pass rule, time split and where the marks hide.' },
  mi: { mod: 3, title: 'Centroid and moment of inertia', line: 'One table solves it every time. Start here: no other question is this regular.', B: ['mi', 'cent'], topics: ['m3-centroid', 'm3-axes', 'm3-composite'], qs: ['b-am26', 'b-ad25', 'b-am25', 'b-ad23', 'b-ad24', 'b-ad19', 'b-an24'] },
  rot: { mod: 5, title: 'Rotation and the heavy pulley', line: 'Three rotation equations, then T = Iα for a pulley with loads.', B: ['rkin', 'rotk'], topics: ['m5-rot', 'm5-torque', 'm5-pulley'], qs: ['b-pul10', 'b-wh180', 'b-comp800n', 'b-fly100', 'b-rot2500', 'b-disc100', 'b-rpm3060'] },
  cyl: { mod: 1, title: 'Cylinders and rollers', line: 'Draw the FBD of the top ball first. Then the lower one is easy.', B: ['cyl'], topics: ['m1-fbd', 'm1-lami', 'm1-cyl'], qs: ['b-ditch18', 'b-roll50', 'b-ch15', 'b-three180', 'b-ridge', 'b-pyr50', 'b-two190'] },
  conn: { mod: 4, title: 'Connected bodies and movable pulley', line: 'Write F = ma for each body, add the two equations, tension goes away.', B: ['conn', 'mpul'], topics: ['m4-dal', 'm4-connected', 'm4-movable'], qs: ['b-m7550', 'b-back', 'b-blk10', 'b-m345', 'b-m5338', 'b-m3020', 'b-inc12'] },
  beam: { mod: 2, title: 'Beam reactions', line: 'Moments about one support gives the other. Two lines of working.', B: ['beam', 'supp'], topics: ['m2-beam'], qs: ['b-beamm26', 'b-beamd25', 'b-beam11', 'b-beamm25', 'b-beamd23', 'b-beamd22'] },
  lad: { mod: 2, title: 'Ladder friction', line: 'Same five forces in every ladder sum. Learn the FBD by heart.', B: ['lad'], topics: ['m2-ladder'], qs: ['b-lad300', 'b-ladm26', 'b-ladd25', 'b-ladn23', 'b-ladd24'] },
  theory1: { mod: 0, title: 'Part A: the repeating theory', line: 'Short answers that keep coming back. Read, close, write from memory.', A: ['a-dalem', 'a-ic', 'a-varig', 'a-coul', 'a-trans', 'a-fbd', 'a-pax', 'a-perp', 'a-papp1', 'a-we', 'a-statdyn', 'a-rog', 'a-damp', 'a-freeforced', 'a-supp', 'a-repose', 'a-lami', 'a-plaw'] },
  str: { mod: 1, title: 'Strings and resultants', line: 'Lami for strings, a component table for resultants.', B: ['str', 'res'], topics: ['m1-res', 'm1-lami'], qs: ['b-two100', 'b-str800', 'b-res150', 'b-light15', 'b-str1000', 'b-res20', 'b-rope9'] },
  proj: { mod: 4, title: 'Projectiles', line: 'The path equation answers wall, target and building sums.', B: ['proj'], topics: ['m4-proj'], qs: ['b-wall36', 'b-bld30', 'b-1224', 'b-proj100', 'b-wall6', 'b-plane'] },
  shm: { mod: 5, title: 'SHM and springs', line: 'Four formulas for SHM, two for springs. Mostly putting values in.', B: ['shm', 'spr'], topics: ['m5-shm', 'm5-spring'], qs: ['b-spr50', 'b-shm83', 'b-spr64', 'b-shm45', 'b-shm1', 'b-spr632', 'b-shm84'] },
  wdg: { mod: 2, title: 'Wedges', line: 'Two FBDs, reactions tilted by φ, then Lami twice.', B: ['wdg'], topics: ['m2-angles', 'm2-wedge'], qs: ['b-ab500', 'b-wed120', 'b-wedd23', 'b-wedn23'] },
  par: { mod: 2, title: 'Parallel forces and couples', line: 'Add the forces, add the moments, divide.', B: ['par'], topics: ['m2-parallel'], qs: ['b-pard25', 'b-sq2', 'b-unlike', 'b-pard22'] },
  numA: { mod: 0, title: 'Part A: quick sums', line: 'Three-mark sums from every module. Two or three lines each.', A: ['a-range3', 'a-mom1', 'a-mom2', 'a-bm5d21', 'a-bm6n23', 'a-1600', 'a-120', 'a-600875', 'a-ball10', 'a-car30', 'a-x15', 'a-900', 'a-wh20', 'a-shm75', 'a-spr80', 'a-lift500', 'a-cgcent', 'a-crect'] },
  theory2: { mod: 0, title: 'Part A: the rest of the theory', line: 'Asked once or twice so far. This is how you fill the last marks.', A: ['a-super', 'a-23force', 'a-equil', 'a-systems', 'a-cone', 'a-mutan', 'a-couple', 'a-beams', 'a-wedgean', 'a-rogprod', 'a-first2', 'a-mirect', 'a-pappus', 'a-disc', 'a-ring', 'a-eqspace', 'a-projdef', 'a-impulse', 'a-elastic', 'a-curvproj', 'a-gpm', 'a-shmdef', 'a-freedof', 'a-rotmom', 'a-series'] },
  sqr: { mod: 1, title: 'Forces on squares, hexagons and wheels', line: 'Components plus moments about one corner.', B: ['sqr', 'whl'], topics: ['m1-shape', 'm1-moment'], qs: ['b-hexeq', 'b-tri100', 'b-p2p3p', 'b-wheel60', 'b-sq6'] },
  fblk: { mod: 2, title: 'Blocks on floors and slopes', line: 'Resolve along and across the plane. Friction opposes the motion.', B: ['fblk', 'claw'], topics: ['m2-friction', 'm2-block'], qs: ['b-blk500', 'b-bar45', 'b-inc30', 'b-pull150', 'b-blkP'] },
  space: { mod: 3, title: 'Forces in space', line: 'The other choice in Module 3. Unit vectors, then add i, j, k.', B: ['sp'], topics: ['m3-vectors', 'm3-moment3d', 'm3-space'], qs: ['b-sm26', 'b-sd25', 'b-sd24', 'b-mz1000', 'b-tria24', 'b-par423'] },
  curv: { mod: 4, title: 'Straight and curved motion', line: 'Cars on bends, balls thrown up, stones in wells.', B: ['kin', 'curv', 'theo'], topics: ['m4-kin', 'm4-curve', 'm4-energy', 'm4-impulse'], qs: ['b-car600', 'b-fall80', 'b-balls50', 'b-quarter', 'b-car06', 'b-truck'] },
  vib: { mod: 5, title: 'Instantaneous centre and vibration', line: 'Theory that comes in Part A, plus the crank and the SHM derivation.', B: ['ic', 'shmd'], topics: ['m5-ic', 'm5-vib'], qs: ['b-shmderive', 'b-crank'] },
  mcq: { mod: 0, title: 'Mixed MCQ, 20 questions', line: 'A fast check of what stayed in your head.', go: 'mcq-0' },
  exam: { mod: 0, title: 'Timed module exam', line: 'Pick the module you trust least. 36 minutes, 20 marks.', go: 'test' },
  exam1: { mod: 1, title: 'Module 1 timed exam', line: 'Two short, one long. 36 minutes, 20 marks.', go: 'exam-1' },
  exam2: { mod: 2, title: 'Module 2 timed exam', line: 'Two short, one long. 36 minutes, 20 marks.', go: 'exam-2' },
  exam3: { mod: 3, title: 'Module 3 timed exam', line: 'Two short, one long. 36 minutes, 20 marks.', go: 'exam-3' },
  exam4: { mod: 4, title: 'Module 4 timed exam', line: 'Two short, one long. 36 minutes, 20 marks.', go: 'exam-4' },
  exam5: { mod: 5, title: 'Module 5 timed exam', line: 'Two short, one long. 36 minutes, 20 marks.', go: 'exam-5' },
  mock: { mod: 0, title: 'Predicted mock paper', line: 'Three hours, no phone, then mark it yourself.', go: 'mock' },
  paper: { mod: 0, title: 'One full past paper', line: 'May 2026, timed like the real thing.', go: 'p-m26' },
  review: { mod: 0, title: 'Fix your weak ones', line: 'Redo every question you marked "Do again".', go: 'practice-again' },
  final: { mod: 0, title: 'Formula sheet, last look', line: 'Cover the right side, say the formula, check.', go: 'formulas' },
};

export const TIMES = [['3h', '3 hours'], ['4h', '4 hours'], ['1d', '1 day'], ['3d', '3 days'], ['1w', '1 week']];
export const GOALS = [['pass', 'Pass safely', 'aim 60'], ['75', '75+', 'aim 80'], ['90', '90+', 'aim 95']];

const rescue3 = [['Three hours', 'rules 5', 'mi 35', 'rot 35', 'cyl 30', 'conn 30', 'theory1 30', 'final 15']];
const rescue4 = [['Four hours', 'rules 5', 'mi 40', 'rot 40', 'cyl 35', 'conn 35', 'beam 20', 'lad 15', 'theory1 35', 'final 15']];
const day75 = [
  ['Morning', 'rules 5', 'mi 45', 'rot 45', 'cyl 40', 'conn 45'],
  ['Afternoon', 'beam 30', 'lad 20', 'theory1 45', 'str 35', 'proj 40', 'shm 45'],
  ['Evening', 'wdg 35', 'theory2 35', 'numA 35', 'exam 40', 'review 20', 'final 20'],
];

// PLANS[time][goal] = { days, note }
export const PLANS = {
  '3h': {
    pass: { days: rescue3, note: 'Module 2 is left out to save time. In the hall, still try its beam question: moments about one support is enough to start.' },
    75: { days: rescue3, same: true, note: 'Starting from zero, 75 in three hours is not realistic. This is the pass plan. Give yourself one full day for 75.' },
    90: { days: rescue3, same: true, note: 'Starting from zero, 90 in three hours is not realistic. This is the pass plan. Give yourself three days for 90.' },
  },
  '4h': {
    pass: { days: rescue4, note: '' },
    75: { days: rescue4, same: true, note: 'Starting from zero, 75 in four hours is not realistic. This is the pass plan. Give yourself one full day for 75.' },
    90: { days: rescue4, same: true, note: 'Starting from zero, 90 in four hours is not realistic. This is the pass plan. Give yourself three days for 90.' },
  },
  '1d': {
    pass: { days: [
      ['Morning', 'rules 5', 'mi 55', 'rot 55', 'cyl 45'],
      ['Afternoon', 'conn 50', 'beam 35', 'lad 25', 'theory1 50'],
      ['Evening', 'proj 35', 'exam 40', 'review 20', 'mcq 20', 'final 20'],
    ], note: '' },
    75: { days: day75, note: 'This is a long day, close to ten hours. If you get tired, drop wedges first.' },
    90: { days: day75, same: true, note: '90 in one day only works if you already know the basics. This is the 75 plan. Finish it, then add forces in space.' },
  },
  '3d': {
    pass: { days: [
      ['Day 1', 'rules 5', 'mi 80', 'cyl 70', 'rot 80', 'theory1 45'],
      ['Day 2', 'conn 80', 'beam 50', 'lad 40', 'proj 50', 'exam 40', 'mcq 20'],
      ['Day 3', 'numA 40', 'shm 50', 'mock 200', 'review 30', 'final 20'],
    ], note: '' },
    75: { days: [
      ['Day 1', 'rules 5', 'mi 70', 'rot 70', 'cyl 60', 'conn 70', 'theory1 45'],
      ['Day 2', 'beam 45', 'lad 35', 'str 45', 'proj 50', 'shm 60', 'wdg 45', 'theory2 40'],
      ['Day 3', 'par 35', 'numA 45', 'exam 40', 'mock 200', 'review 40', 'final 20'],
    ], note: '' },
    90: { days: [
      ['Day 1', 'rules 5', 'mi 60', 'rot 60', 'cyl 50', 'conn 60', 'beam 40', 'lad 30', 'theory1 45', 'str 40'],
      ['Day 2', 'proj 50', 'shm 60', 'wdg 45', 'par 35', 'fblk 40', 'space 60', 'sqr 40', 'theory2 40'],
      ['Day 3', 'curv 50', 'vib 40', 'numA 40', 'mock 200', 'review 50', 'final 20'],
    ], note: 'For 90 you can lose only 10 marks. Neat diagrams and units matter as much as new topics.' },
  },
  '1w': {
    pass: { days: [
      ['Day 1', 'rules 5', 'mi 100', 'exam3 40'],
      ['Day 2', 'rot 100', 'exam5 40'],
      ['Day 3', 'cyl 80', 'str 50', 'exam1 40'],
      ['Day 4', 'conn 90', 'proj 50', 'exam4 40'],
      ['Day 5', 'beam 60', 'lad 45', 'exam2 40'],
      ['Day 6', 'theory1 60', 'numA 45', 'mock 200'],
      ['Day 7', 'review 60', 'mcq 20', 'final 30'],
    ], note: '' },
    75: { days: [
      ['Day 1', 'rules 5', 'mi 90', 'exam3 40', 'theory1 45'],
      ['Day 2', 'rot 80', 'shm 70', 'exam5 40'],
      ['Day 3', 'cyl 70', 'str 60', 'exam1 40', 'theory2 30'],
      ['Day 4', 'conn 80', 'proj 60', 'exam4 40'],
      ['Day 5', 'beam 50', 'lad 40', 'wdg 45', 'par 35', 'exam2 40'],
      ['Day 6', 'numA 45', 'mock 200'],
      ['Day 7', 'vib 30', 'review 60', 'final 30'],
    ], note: '' },
    90: { days: [
      ['Day 1', 'rules 5', 'mi 80', 'space 80', 'exam3 40'],
      ['Day 2', 'rot 70', 'shm 80', 'vib 40', 'exam5 40'],
      ['Day 3', 'cyl 60', 'str 50', 'sqr 50', 'exam1 40', 'theory1 40'],
      ['Day 4', 'conn 70', 'proj 60', 'curv 60', 'exam4 40'],
      ['Day 5', 'beam 45', 'lad 40', 'wdg 45', 'par 35', 'fblk 45', 'exam2 40'],
      ['Day 6', 'theory2 45', 'numA 45', 'mock 200'],
      ['Day 7', 'paper 200', 'review 60', 'final 30'],
    ], note: 'For 90 you can lose only 10 marks. Neat diagrams and units matter as much as new topics.' },
  },
};

// friendly names for the question types
export const TAGS = {
  trans: 'Transmissibility', varig: "Varignon's theorem", fbd: 'Free body diagram', lami: "Lami's theorem", equi: 'Equilibrium basics', plaw: 'Parallelogram law', sqr: 'Forces on a square or hexagon', str: 'Strings and cables', res: 'Resultant of forces', whl: 'Wheel over a step', cyl: 'Cylinders and rollers',
  claw: 'Laws and angles of friction', fblk: 'Blocks with friction', wdg: 'Wedges', beam: 'Beam reactions', par: 'Parallel forces and couples', supp: 'Supports and beam types', lad: 'Ladders',
  midef: 'MI of basic shapes, radius of gyration', axes: 'Axis theorems', papp: 'Pappus-Guldinus', massmi: 'Mass moment of inertia', cent: 'Centroid', vec: 'Moment and vectors in space', mi: 'MI of a composite area', sp: 'Forces in space',
  dal: "D'Alembert and lifts", theo: 'Work, energy, momentum', proj: 'Projectiles', kin: 'Straight line motion', conn: 'Connected bodies', mpul: 'Movable pulley', curv: 'Curved motion',
  ic: 'Instantaneous centre', vib: 'Types of vibration', shmd: 'SHM theory', shm: 'SHM sums', spr: 'Springs', rkin: 'Rotation equations', rotk: 'Torque and heavy pulley',
};
export const MODS = [null,
  { name: 'Statics basics', short: 'Forces, FBD, equilibrium, Varignon',
    syl: ['Statics and its basic principles: parallelogram law, equilibrium law, superposition, transmissibility, action and reaction', 'Free body diagrams', 'Concurrent coplanar forces: composition, resolution, resultant and equilibrium equations', 'Method of projections and method of moments', "Varignon's theorem of moments"] },
  { name: 'Friction and beams', short: 'Friction, ladders, wedges, parallel forces, beams',
    syl: ["Sliding friction and Coulomb's laws", 'Single bodies, wedges, ladders and connected bodies with friction', 'Parallel coplanar forces, couple, resultant and centre of parallel forces', 'Simple beams with concentrated vertical loads', 'General coplanar force system: resultant and equilibrium equations'] },
  { name: 'Centroid, MI and space', short: 'Centroid, moment of inertia, forces in space',
    syl: ['Centroid of composite areas', 'Moment of inertia, parallel axis and perpendicular axis theorems', 'Polar moment of inertia and radius of gyration', 'Mass moment of inertia of a ring, cylinder and disc', 'Pappus-Guldinus theorems (idea only)', 'Forces, moments and couples in space as vectors; concurrent forces in space (simple problems)'] },
  { name: 'Moving bodies', short: 'Motion, projectiles, D\'Alembert, connected bodies',
    syl: ['Rectilinear translation: equations of kinematics', "Equation of motion and D'Alembert's principle", 'Motion on horizontal and inclined surfaces, connected bodies', 'Impulse-momentum and work-energy equations (concepts only)', 'Curvilinear translation: projectile motion and equation of motion', 'Moment of momentum and work-energy in curved motion (concepts only)'] },
  { name: 'Rotation and vibration', short: 'Rotation, SHM, springs, instantaneous centre',
    syl: ['Kinematics of rotation', 'Equation of motion of a rigid body turning about a fixed axis; constant moment', 'Plane motion and instantaneous centre (concept only)', 'Simple harmonic motion', 'Degree of freedom, undamped free vibration of a spring-mass system', 'Effect of damping (concept only)'] },
];

/* what the notes were checked against; shown on every module page */
export const SOURCES = [
  ['KTU syllabus and model paper for EST100', 'College of Engineering Trivandrum, PDF', 'https://ee.cet.ac.in/program/btech/KTU_2019/engg_mechanics.pdf'],
  ['EST100 textbook notes, all five modules', 'Dr Irshad Abdul Azeez P, MES College of Engineering, PDF', 'https://mesce.s3.ap-south-1.amazonaws.com/uploads/EST_100_ENGINEERING_MECHANICS_by_DR_IRSHAD_ABDUL_AZEEZ_P_04c7e6f37b.pdf'],
  ['Handwritten notes, module by module', 'ktunotes.in', 'https://ktunotes.in/ktu-est100-engineering-mechanics-notes-2019-scheme/'],
  ['Notes and slides, module by module', 'keralanotes.com', 'https://www.keralanotes.com/2021/09/KTU-S1-S2-Engineering-Mechanics-Notes-New-Scheme.html'],
  ['Valuation scheme, December 2019', 'Studocu preview: shows how each line gets its marks', 'https://www.studocu.com/in/document/svkms-nmims/btech/ktu-engineering-mechanics-2019-scheme-dec-2019-answer-key/39952757'],
];
