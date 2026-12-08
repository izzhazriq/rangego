// Tips & Tricks content. Videos are YouTube lessons found by web search;
// illustrations are drawn in-app (components/TipIllustration.tsx).

export type IllustrationKind =
  | 'grip' | 'ballPosition' | 'swingArc' | 'lowPoint' | 'teeHeight' | 'sessionPlan' | 'safety' | 'dataTiles';

export interface TipVideo {
  id: string; // YouTube video ID
  title: string;
}

export interface Tip {
  id: string;
  title: string;
  summary: string;
  level: 'Beginner' | 'Improver' | 'All levels';
  category: 'Fundamentals' | 'Ball striking' | 'Practice' | 'Range know-how';
  minutes: number;
  illustration: IllustrationKind;
  steps: { title: string; body: string }[];
  drill?: string;
  videos: TipVideo[];
}

export const TIPS: Tip[] = [
  {
    id: 'grip',
    title: 'Grip it in your fingers',
    summary: 'A neutral grip is the quickest way to straighter shots.',
    level: 'Beginner', category: 'Fundamentals', minutes: 3, illustration: 'grip',
    steps: [
      { title: 'Lead hand first', body: 'Lay the grip across the base of your fingers, not your palm. Close the hand so you can see two to three knuckles.' },
      { title: 'Match the Vs', body: 'The V between thumb and index finger on each hand should point towards your trail shoulder.' },
      { title: 'Pick a link', body: 'Overlap, interlock or ten-finger all work. Choose the one that feels secure and stick with it.' },
      { title: 'Light pressure', body: 'Hold the club at about 4 out of 10. Tight hands slow the club down and close the face.' },
    ],
    drill: 'Hold a club out in front at waist height for 10 seconds. If the head wobbles, add a little pressure; if your forearms tense, ease off.',
    videos: [
      { id: 'FZoZMTbr1VA', title: 'How To Grip A Golf Club (Properly!)' },
      { id: 'hhnhHgvOaB0', title: 'How to Hold and Grip the Golf Club' },
    ],
  },
  {
    id: 'setup',
    title: 'Set up like a pro',
    summary: 'Stance width, posture and ball position for every club.',
    level: 'Beginner', category: 'Fundamentals', minutes: 4, illustration: 'ballPosition',
    steps: [
      { title: 'Stance width', body: 'Feet about shoulder-width for mid irons, a little wider for driver, a little narrower for wedges.' },
      { title: 'Hinge from the hips', body: 'Push your hips back, keep your back straight and let your arms hang under your shoulders. Soft knees.' },
      { title: 'Ball position', body: 'Wedges in the middle, mid irons one ball forward of centre, driver inside your lead heel.' },
      { title: 'Aim the face first', body: 'Point the clubface at the target, then set your feet, hips and shoulders parallel to that line.' },
    ],
    drill: 'Lay two clubs on the mat: one at the target, one along your toes. Rehearse your setup over them before every ball.',
    videos: [
      { id: 'f2p_A_LADbA', title: 'Golf Stance and Ball Position For Beginners (How Close To Stand)' },
      { id: 'aeeTIZMJejI', title: 'The Proper Golf Stance Setup for Driver and Irons' },
    ],
  },
  {
    id: 'swing',
    title: 'The simple swing',
    summary: 'Turn back, turn through, finish tall.',
    level: 'Beginner', category: 'Fundamentals', minutes: 4, illustration: 'swingArc',
    steps: [
      { title: 'Takeaway together', body: 'Move the club, hands and chest away as one piece for the first metre.' },
      { title: 'Turn, don’t sway', body: 'Rotate your shoulders around your spine. Your weight moves into the inside of your trail foot.' },
      { title: 'Start down from the ground', body: 'Shift pressure into your lead foot first, then let your body unwind and the arms follow.' },
      { title: 'Hold the finish', body: 'Belt buckle to the target, weight on the lead foot, balanced for three seconds.' },
    ],
    drill: 'Hit 10 balls at half speed with a 7-iron, holding every finish. Only speed up when all 10 finish in balance.',
    videos: [{ id: 'me5gjIUe1Ks', title: 'How to Swing a Golf Club (The EASY way)' }],
  },
  {
    id: 'irons',
    title: 'Ball first, then turf',
    summary: 'Crisp iron contact comes from moving the low point forward.',
    level: 'Improver', category: 'Ball striking', minutes: 3, illustration: 'lowPoint',
    steps: [
      { title: 'Pressure forward', body: 'At impact about 70 to 80 percent of your weight should be on your lead side.' },
      { title: 'Hands ahead', body: 'Your hands should be slightly ahead of the ball at impact, so the shaft leans towards the target.' },
      { title: 'Low point after the ball', body: 'The divot should start just in front of where the ball was, never behind it.' },
    ],
    drill: 'Put a tee in the mat a ball-width in front of your ball. Try to clip the tee after you hit the ball.',
    videos: [{ id: 'utXTKNQQR90', title: 'How to Hit Golf Ball First Then the Ground (PERFECT contact every time!)' }],
  },
  {
    id: 'driver',
    title: 'Straighter drives',
    summary: 'Tee it high, swing up, and let the club release.',
    level: 'Improver', category: 'Ball striking', minutes: 3, illustration: 'teeHeight',
    steps: [
      { title: 'Tee height', body: 'Half the ball should sit above the top edge of the driver at address.' },
      { title: 'Tilt away', body: 'Ball inside your lead heel, trail shoulder slightly lower. This helps you hit up on the ball.' },
      { title: 'Smooth tempo', body: 'Swing at about 80 percent. Centre contact adds more distance than extra effort.' },
      { title: 'Release the club', body: 'Let your forearms rotate through impact so the face squares up instead of staying open.' },
    ],
    drill: 'Pick a narrow target, like two flags. Count how many of 10 drives land between them, then try to beat that score.',
    videos: [{ id: 'y7OzClQTfF0', title: 'Hitting Driver Straighter Is This Simple - Easy Golf Swing Basics' }],
  },
  {
    id: 'session',
    title: 'Your 1-hour range plan',
    summary: 'Turn a bucket of balls into real improvement.',
    level: 'All levels', category: 'Practice', minutes: 2, illustration: 'sessionPlan',
    steps: [
      { title: '10 min · Warm up', body: 'Stretch, then 15 easy half-swings with a wedge.' },
      { title: '20 min · Technique', body: 'One focus only, from the tips above. Use alignment sticks or clubs on the mat.' },
      { title: '15 min · Targets', body: 'Change club and target every ball. Go through your full routine each time.' },
      { title: '15 min · Play a round', body: 'Imagine your home course: driver, then the approach club you would need. Score yourself.' },
    ],
    drill: 'Write down three numbers after each session: balls hit, your best shot, and one thing to work on next time.',
    videos: [{ id: '8K04Nyx3nfQ', title: 'Use This SIMPLE but EFFECTIVE Driving Range Routine' }],
  },
  {
    id: 'etiquette',
    title: 'Range etiquette & safety',
    summary: 'The unwritten rules, so your first visit feels easy.',
    level: 'Beginner', category: 'Range know-how', minutes: 2, illustration: 'safety',
    steps: [
      { title: 'Stay in your bay', body: 'Only hit from your own mat or the marked tee line, and never walk forward to collect balls.' },
      { title: 'Check behind you', body: 'Look behind before every practice swing. Keep bags and people well clear.' },
      { title: 'Range balls stay', body: 'Range balls belong to the range. Leave them in the bucket when you go.' },
      { title: 'Arrive 10 minutes early', body: 'Collect your balls, rent clubs if needed and warm up before your booked time starts.' },
    ],
    videos: [
      { id: 'ufLaRdHy8B0', title: 'First Time at a Golf Driving Range - Beginner Golfer’s Guide' },
      { id: 'JcQpeSbToSE', title: 'Driving Range Basics (10 Tips!)' },
    ],
  },
  {
    id: 'trackman',
    title: 'Read your TrackMan numbers',
    summary: 'Five numbers that explain every shot.',
    level: 'All levels', category: 'Practice', minutes: 4, illustration: 'dataTiles',
    steps: [
      { title: 'Carry', body: 'How far the ball flies in the air. Learn your carry for each club; it decides your club choice.' },
      { title: 'Ball speed & smash factor', body: 'Smash factor is ball speed divided by club speed. Around 1.45 to 1.50 with driver means centre contact.' },
      { title: 'Launch & spin', body: 'High launch with low spin goes furthest with driver. Too much spin makes the ball balloon and curve.' },
      { title: 'Club path', body: 'Negative means out-to-in, positive means in-to-out. Big numbers either way mean big curves.' },
      { title: 'Face to path', body: 'The face angle compared with the path decides curve. Near zero is a straight shot.' },
    ],
    drill: 'Hit 5 balls with a 7-iron and note your average carry. Repeat each session to track progress.',
    videos: [
      { id: 'At-FoOxnpOI', title: 'Must-Watch for Golf Beginners: How to Read Trackman Data! (Part 1)' },
      { id: 'Bs1yOZSntek', title: 'Stop Chasing the Wrong Numbers: 5 Trackman Metrics That Matter' },
    ],
  },
];

export const youtubeUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;
export const youtubeThumb = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
