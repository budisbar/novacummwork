import type { SceneAtmosphere } from '../utils/sound';

export interface WellBeingStats {
  energy: number;       // 0 - 100 (higher is better)
  stress: number;       // 0 - 100 (lower is better)
  workStanding: number; // 0 - 100 (Work Efficiency — directly boosted by lower stress & higher energy!)
}

export interface CameraKeyframe {
  scale: number; // e.g., 1.04 to 1.28
  x: number;     // % offset (-10 to +10)
  y: number;     // % offset (-10 to +10)
}

export interface MovieShot {
  id: string;
  durationMs: number;
  speaker: 'Narrator' | 'Leo' | 'Manager';
  subtitle: string;
  cameraLabel: string;
  from: CameraKeyframe;
  to: CameraKeyframe;
  handheld?: boolean;
}

export interface ChoiceOption {
  id: 'option1' | 'option2';
  keyHint: '1' | '2';
  shortLabel: string;
  description: string;
  tone: 'overwork' | 'rest';
  effects: {
    energy: number;
    stress: number;
    workStanding: number; // Work Efficiency delta
  };
  consequenceTitle: string;
  consequenceText: string;
  presenterBullets: string[];
  funnyQuip: string;
  insightLabel: string;
  insightText: string;
  nextNodeId: string;
}

export interface StoryScene {
  id: string;
  type: 'scene';
  speakerNumber: 1 | 2 | 3 | 4 | 5;
  speakerRole: string;
  speakerCue: string;
  isCrisisIntervention?: boolean;
  actLabel: string;
  dayTime: string;
  title: string;
  location: string;
  image: string;
  imageAlt: string;
  atmosphere: SceneAtmosphere;
  narrative: string;
  leoThought: string;
  promptQuestion: string;
  shots: MovieShot[];
  choices: [ChoiceOption, ChoiceOption];
}

export interface StoryEnding {
  id: string;
  type: 'ending';
  speakerNumber: 1 | 2 | 3 | 4 | 5;
  speakerRole: string;
  speakerCue: string;
  outcomeKey: 'fired' | 'rescued' | 'burnout' | 'warning' | 'learning' | 'ready';
  verdictTitle: string;
  readinessLabel: string;
  dayTime: string;
  image: string;
  imageAlt: string;
  atmosphere: SceneAtmosphere;
  summary: string;
  funnyBadge: string;
  takeaway: string;
  shots: MovieShot[];
  discussionQuestions: string[];
}

export type StoryNode = StoryScene | StoryEnding;

export type PledgeId = 'disconnect' | 'reset_1on1' | 'eap_day';

export interface WellbeingPledgeOption {
  id: PledgeId;
  code: string;
  title: string;
  shortTag: string;
  description: string;
  efficiencyBoost: string;
}

export const WELLBEING_PLEDGES: WellbeingPledgeOption[] = [
  {
    id: 'disconnect',
    code: 'Policy 1 · Digital Curfew',
    title: 'Right-to-Disconnect After 6 PM',
    shortTag: 'No 10 PM Slack pings',
    description: 'Mute non-emergency notifications after hours so sleep actually restores your brain.',
    efficiencyBoost: '-35% Stress · +40% Morning Focus',
  },
  {
    id: 'reset_1on1',
    code: 'Policy 2 · Listen-to-Lead',
    title: '15-Min Priority Reset with Manager',
    shortTag: 'Trade hours for clarity',
    description: 'Replace late-night guesswork with a candid check-in on what can wait until tomorrow.',
    efficiencyBoost: '-28% Overwhelm · +45% Output Quality',
  },
  {
    id: 'eap_day',
    code: 'Policy 3 · Emergency Brake',
    title: 'Confidential EAP & Recharge Day',
    shortTag: 'Stop the crash early',
    description: 'Use company counseling & a protected mental health day before exhaustion becomes a crisis.',
    efficiencyBoost: 'Prevents Burnout & Career Crash',
  },
];

export const INITIAL_STATS: WellBeingStats = {
  energy: 44,
  stress: 64,
  workStanding: 52, // Work Efficiency starts mediocre because Leo is already tired & stressed
};

export const SCENE_IMAGES = {
  vergeDesk: '/src/assets/images/scene_verge_desk_1795877564648.jpg',
  keepWorkingFumes: '/src/assets/images/scene_keep_working_fumes_1795877564946.jpg',
  restMorning: '/src/assets/images/scene_rest_morning_1795877570344.jpg',
  workplacePressure: '/src/assets/images/scene_workplace_pressure_1795877571807.jpg',
  burnoutCrash: '/src/assets/images/ending_burnout_crash_1795877573001.jpg',
  balancedThriving: '/src/assets/images/ending_balanced_thriving_1795877573129.jpg',
} as const;

export const STORY_NODES: Record<string, StoryNode> = {
  start: {
    id: 'start',
    type: 'scene',
    speakerNumber: 1,
    speakerRole: 'Speaker 1 · The Hook & Scene 1',
    speakerCue:
      'Introduce Leo at 9:45 PM. Point out his top bar: Stress is 64%, so his Work Efficiency is already dragging at 52%!',
    actLabel: 'Scene 1 · The 9:45 PM Ping',
    dayTime: 'Thursday · 9:45 PM',
    title: 'On the Verge',
    location: 'Leo’s Apartment Desk',
    image: SCENE_IMAGES.vergeDesk,
    imageAlt:
      'Leo sitting exhausted at his cluttered desk late at night surrounded by coffee mugs and glowing monitors',
    atmosphere: 'late_night',
    narrative:
      'Leo has been clocked in since 8:30 AM. He has 4 empty mugs on his desk and just reread the exact same email five times without absorbing a single word. Suddenly, Slack pings from his manager: "Hey! Tiny 14-slide revision before the 9 AM client review?"',
    leoThought:
      '"My brain has the processing power of a microwave right now... but if I sleep, will they think I’m slacking?"',
    promptQuestion: '9:45 PM Slack Ping: What should Leo do tonight?',
    shots: [
      {
        id: 'start-1',
        durationMs: 4000,
        speaker: 'Narrator',
        subtitle:
          'Thursday, 9:45 PM. Leo has been staring at two glowing monitors for 13 hours straight. He has reread the same sentence five times.',
        cameraLabel: 'Establishing Shot',
        from: { scale: 1.03, x: -1.5, y: 0 },
        to: { scale: 1.1, x: 1.5, y: -1 },
      },
      {
        id: 'start-2',
        durationMs: 4200,
        speaker: 'Manager',
        subtitle:
          'A sharp Slack ping lights up his room: "Hey Leo—can we squeeze in one more revision before the 9 AM review?"',
        cameraLabel: 'Pan to Monitor',
        from: { scale: 1.18, x: 5.5, y: -1.5 },
        to: { scale: 1.24, x: 3.5, y: 0.5 },
      },
      {
        id: 'start-3',
        durationMs: 4000,
        speaker: 'Leo',
        subtitle:
          '"My eyes are vibrating. Do I chug a 4th coffee and push through, or actually go to sleep?"',
        cameraLabel: 'Close-Up · Leo',
        from: { scale: 1.22, x: -4.5, y: 2.5 },
        to: { scale: 1.3, x: -5.5, y: 3.5 },
        handheld: true,
      },
    ],
    choices: [
      {
        id: 'option1',
        keyHint: '1',
        shortLabel: 'Chug coffee & grind till 2 AM',
        description: 'Brew a 10 PM espresso, ignore your trembling eyelids, and force the slides out tonight.',
        tone: 'overwork',
        effects: { energy: -24, stress: +22, workStanding: -20 },
        consequenceTitle: 'Leo works until 2:15 AM... and his Efficiency craters!',
        consequenceText:
          'What should have taken 35 minutes takes 4.5 zombie hours. He finally hits send at 2:15 AM—after accidentally pasting his grocery list ("oat milk, deodorant, cry") onto Slide 4.',
        presenterBullets: [
          '⏱️ 35-minute task stretched into 4.5 hours of zombie clicking',
          '🛒 Accidentally pasted his personal grocery list onto Slide 4',
          '📉 Stress jumped +22% → Work Efficiency dropped -20%!',
        ],
        funnyQuip: 'Caffeine Level: Vibrating through solid matter.',
        insightLabel: 'Why Efficiency Dropped (-20%)',
        insightText:
          'After 11+ hours awake, cognitive efficiency drops by over 50%. More hours at the desk meant slower speed and embarrassing typos.',
        nextNodeId: 'keep_working_1',
      },
      {
        id: 'option2',
        keyHint: '2',
        shortLabel: 'Log off & sleep 8 hours',
        description:
          'Close the laptop, message that you will finish it fresh at 8:00 AM, and actually sleep.',
        tone: 'rest',
        effects: { energy: +28, stress: -24, workStanding: +24 },
        consequenceTitle: 'Leo sleeps 8 hours—and his Work Efficiency skyrockets!',
        consequenceText:
          'Saying "not tonight" makes his heart race for five minutes—and then he passes out like a rock. At 8:00 AM, with a clear head, he crushes the revision in 25 minutes.',
        presenterBullets: [
          '😴 Slept 8 full hours instead of doom-staring at PowerPoint',
          '⚡ Finished the 3-hour revision in just 25 razor-sharp minutes at 8 AM',
          '📈 Stress dropped -24% → Work Efficiency jumped +24%!',
        ],
        funnyQuip: 'Plot twist: Closing your eyes for 8 hours makes you smarter.',
        insightLabel: 'Less Stress = +24% Efficiency Boost',
        insightText:
          'Rest isn’t laziness—it’s cognitive fuel. Lowering stress overnight restored his problem-solving speed and doubled his morning output.',
        nextNodeId: 'rest_1',
      },
    ],
  },

  keep_working_1: {
    id: 'keep_working_1',
    type: 'scene',
    speakerNumber: 2,
    speakerRole: 'Speaker 2 · The Espresso Spiral',
    speakerCue:
      'Explain how the 2 AM grind backfired: Leo mixed up the charts, yet his manager only saw the 2 AM timestamp and wants to dump the weekend pitch on him!',
    actLabel: 'Scene 2 · The 2 AM Fallout',
    dayTime: 'Friday · 10:15 AM',
    title: 'Running on Fumes & Espresso',
    location: 'Office Desk & Morning Review',
    image: SCENE_IMAGES.keepWorkingFumes,
    imageAlt:
      'Leo slumped over his laptop looking drained with dark circles under his eyes reaching for espresso',
    atmosphere: 'fumes',
    narrative:
      'Leo arrives on 3.5 hours of sleep vibrating from a triple espresso. In the 9 AM review, everyone sees his grocery list on Slide 4 AND he mixes up two revenue charts. Yet his manager misses the warning signs: "Leo, saw your 2 AM timestamp—love the hustle! Want to solo the urgent weekend pitch too?"',
    leoThought:
      '"I can currently hear colors. If I say yes to the weekend pitch, I might legally become an office chair."',
    promptQuestion: 'His manager praises the 2 AM timestamp. How does Leo respond?',
    shots: [
      {
        id: 'kw-1',
        durationMs: 4000,
        speaker: 'Narrator',
        subtitle:
          'Friday, 10:15 AM. Three espressos deep. Leo’s left eyelid has developed its own independent heartbeat.',
        cameraLabel: 'Tight Over-Shoulder',
        from: { scale: 1.06, x: 2, y: -1 },
        to: { scale: 1.16, x: -1, y: 1 },
        handheld: true,
      },
      {
        id: 'kw-2',
        durationMs: 4200,
        speaker: 'Manager',
        subtitle:
          'Despite the grocery list on Slide 4, his manager beams at the 2 AM timestamp: "You’re a machine! Can you take the weekend pitch too?"',
        cameraLabel: 'Push-In · Fatigue',
        from: { scale: 1.18, x: -3, y: 2 },
        to: { scale: 1.28, x: 1, y: 3.5 },
        handheld: true,
      },
      {
        id: 'kw-3',
        durationMs: 4000,
        speaker: 'Leo',
        subtitle:
          '"My brain is pure TV static. Do I sacrifice my whole weekend, or admit I’m running on empty?"',
        cameraLabel: 'Extreme Close-Up',
        from: { scale: 1.26, x: 2.5, y: 3 },
        to: { scale: 1.32, x: 3.5, y: 4 },
        handheld: true,
      },
    ],
    choices: [
      {
        id: 'option1',
        keyHint: '1',
        shortLabel: 'Say "I’m a machine!" & work all weekend',
        description:
          'Accept the weekend pitch, cancel your social life, and live on cold pizza until Monday.',
        tone: 'overwork',
        effects: { energy: -20, stress: +18, workStanding: -18 },
        consequenceTitle: 'Leo gives a thumbs-up and locks himself indoors for 48 hours.',
        consequenceText:
          'He cancels Saturday dinner. By Saturday night, he is so sleep-deprived he tries to unlock his apartment door by tapping his office badge against it.',
        presenterBullets: [
          '🍕 Canceled Saturday plans for 48 hours of spreadsheet purgatory',
          '🪪 Tried to unlock his microwave with his corporate ID badge',
          '📉 Stress hit 100% Red Zone → Efficiency collapsed to 14%!',
        ],
        funnyQuip: 'Reward for working till 2 AM? More work on Saturday!',
        insightLabel: 'The Competence & Hustle Trap',
        insightText:
          'When leaders reward 2 AM timestamps instead of healthy output, employees hide their exhaustion—and error rates triple.',
        nextNodeId: 'spiral_point',
      },
      {
        id: 'option2',
        keyHint: '2',
        shortLabel: 'Speak up honestly & protect the weekend',
        description:
          'Admit the 2 AM grind caused the chart error, decline the weekend pitch, and recharge.',
        tone: 'rest',
        effects: { energy: +26, stress: -22, workStanding: +22 },
        consequenceTitle: 'Leo admits the truth—and breaks the communication failure!',
        consequenceText:
          'He tells his manager: "Working till 2 AM is why I put oat milk on Slide 4. I need the weekend off so Monday’s work is actually good." His manager pauses, laughs, and respects it.',
        presenterBullets: [
          '🗣️ Used honest upward communication instead of fake hustle',
          '🛌 Protected Saturday & Sunday to reset his brain',
          '📈 Stress dropped -22% → Work Efficiency rebounded +22%!',
        ],
        funnyQuip: 'Honesty saved Leo from becoming a cautionary HR poster.',
        insightLabel: 'Listen to Lead · Fixing Failed Communication',
        insightText:
          'His manager only saw the timestamp until Leo spoke up. Honest feedback helps leaders adjust unrealistic workloads.',
        nextNodeId: 'recovery_pivot',
      },
    ],
  },

  rest_1: {
    id: 'rest_1',
    type: 'scene',
    speakerNumber: 2,
    speakerRole: 'Speaker 2 · The Hallway Guilt Trip',
    speakerCue:
      'Highlight how resting boosted Leo’s Efficiency to 76%—he even caught a huge budget error! Then explain the classic workplace guilt comment in the hallway.',
    actLabel: 'Scene 2 · Peak Efficiency vs. Guilt',
    dayTime: 'Friday · 9:10 AM',
    title: 'Sharp Mind, Passive-Aggressive Hallway',
    location: 'Sunlit Office Corridor',
    image: SCENE_IMAGES.restMorning,
    imageAlt:
      'Leo standing calmly by a sunlit apartment window holding a warm mug after a full night of rest',
    atmosphere: 'morning_sun',
    narrative:
      'Because Leo slept 8 hours, his Work Efficiency is soaring. He finishes the deck in 25 minutes AND spots a $50,000 formula typo on Slide 7! Yet in the hallway, his manager glances at her watch: "Nice catch, Leo... though the rest of the team stayed online past midnight to show dedication."',
    leoThought:
      '"Wait—I saved the client $50,000 because I slept, and I’m getting guilt-tripped for not being tired?!"',
    promptQuestion: 'The manager drops a midnight guilt-trip. What does Leo do?',
    shots: [
      {
        id: 'rest-1',
        durationMs: 4000,
        speaker: 'Narrator',
        subtitle:
          'Friday morning. After 8 hours of real sleep, Leo finishes the deck in 25 minutes—and catches a $50,000 spreadsheet disaster.',
        cameraLabel: 'Sunlit Glide',
        from: { scale: 1.05, x: 2.5, y: 1 },
        to: { scale: 1.12, x: -2, y: -0.5 },
      },
      {
        id: 'rest-2',
        durationMs: 4200,
        speaker: 'Manager',
        subtitle:
          'In the hallway, his manager checks her watch: "Good work, Leo... though others stayed online past midnight to show commitment."',
        cameraLabel: 'Medium Framing',
        from: { scale: 1.14, x: -1.5, y: 1 },
        to: { scale: 1.22, x: 0.5, y: 2 },
      },
      {
        id: 'rest-3',
        durationMs: 4000,
        speaker: 'Leo',
        subtitle:
          '"Wait—I delivered on time AND fixed a $50k error. Do I cave to the guilt, or stand behind my results?"',
        cameraLabel: 'Close-Up · Reflection',
        from: { scale: 1.22, x: 0.5, y: 2.5 },
        to: { scale: 1.27, x: -0.5, y: 3.2 },
      },
    ],
    choices: [
      {
        id: 'option1',
        keyHint: '1',
        shortLabel: 'Cave to guilt & fake late-night hustle',
        description:
          'Apologize and start staying at your desk until 9:30 PM every night just so your Slack dot stays green.',
        tone: 'overwork',
        effects: { energy: -30, stress: +28, workStanding: -24 },
        consequenceTitle: 'Leo trades real efficiency for performative exhaustion.',
        consequenceText:
          'All next week, Leo sits at his desk until 9:30 PM doing 2 hours of actual work stretched across 12 hours—wiggling his mouse so his Slack status stays green.',
        presenterBullets: [
          '🟢 Kept wiggling his mouse at 9:30 PM just to look "dedicated"',
          '🥱 Traded 8 hours of sleep for performative desk-sitting',
          '📉 Stress spiked +28% → Work Efficiency plunged -24%!',
        ],
        funnyQuip: 'Professional Mouse-Jiggler: 0% output, 100% eye bags.',
        insightLabel: 'Presenteeism Destroys Efficiency',
        insightText:
          'Measuring commitment by late-night green dots instead of results is one of the #1 causes of corporate burnout.',
        nextNodeId: 'guilt_trap',
      },
      {
        id: 'option2',
        keyHint: '2',
        shortLabel: 'Hold boundary & show the $50k save',
        description:
          'Calmly show how sleeping helped you catch the $50k error, and propose a 6 PM team cutoff.',
        tone: 'rest',
        effects: { energy: +16, stress: -16, workStanding: +18 },
        consequenceTitle: 'Leo proves that Low Stress = Peak Efficiency!',
        consequenceText:
          'He smiles calmly: "Because I slept, I caught that $50,000 formula error at 8:15 AM." His manager blinks, realizes midnight zombies missed that bug, and agrees on clear daytime handoffs.',
        presenterBullets: [
          '💡 Showed concrete proof: rested eyes caught a $50,000 mistake',
          '🤝 Turned a leadership communication failure into mutual respect',
          '🚀 Stress dropped to 24% → Work Efficiency hit 94% Peak Flow!',
        ],
        funnyQuip: 'Turns out clients prefer accurate math over 2 AM typos.',
        insightLabel: 'Listen to Lead · Communicating Results Over Hours',
        insightText:
          'When you connect boundaries to higher work quality, leaders shift from counting hours to trusting outcomes.',
        nextNodeId: 'healthy_ripple',
      },
    ],
  },

  spiral_point: {
    id: 'spiral_point',
    type: 'scene',
    speakerNumber: 3,
    speakerRole: 'Speaker 3 · The Sunday Night Meltdown',
    speakerCue:
      'Have fun with this! The class pushed Leo to the brink: 48 hours indoors, Stress at 100%, Efficiency at 14%. Ask if they want to push him into the Danger Zone or save him!',
    actLabel: 'Scene 3 · The 11:15 PM Breakdown',
    dayTime: 'Sunday · 11:15 PM',
    title: 'Talking to the Houseplant',
    location: 'Leo’s Living Room Floor',
    image: SCENE_IMAGES.burnoutCrash,
    imageAlt:
      'Leo sitting exhausted on his couch in a dimly lit rainy apartment holding his head in his hands',
    atmosphere: 'rain_burnout',
    narrative:
      'Leo has not touched grass in 52 hours. His Stress is maxed out, his Work Efficiency is down to 14%, and he just apologized to his houseplant for missing a deadline. At 11:15 PM Sunday, Slack dings: "Hey! Can we redo the entire pricing model before 8:30 AM?"',
    leoThought:
      '"The spreadsheet cells are dancing. If I pull an all-nighter right now, something catastrophic is going to happen..."',
    promptQuestion: 'Leo is on the edge of total burnout. What does the class vote?',
    shots: [
      {
        id: 'sp-1',
        durationMs: 4000,
        speaker: 'Narrator',
        subtitle:
          'Sunday, 11:15 PM. Leo hasn’t stepped outside in 52 hours. He just asked his potted fern to review Slide 12.',
        cameraLabel: 'Slow Rain Drift',
        from: { scale: 1.04, x: 2.5, y: 0 },
        to: { scale: 1.12, x: -1, y: 0.5 },
      },
      {
        id: 'sp-2',
        durationMs: 4200,
        speaker: 'Manager',
        subtitle:
          'His laptop dings in the dark: "Quick Sunday midnight tweak—can we rebuild the whole pricing model before 8:30 AM?"',
        cameraLabel: 'Push-In · Phone & Shadow',
        from: { scale: 1.14, x: -1.5, y: 1.5 },
        to: { scale: 1.24, x: -3.5, y: 2.5 },
        handheld: true,
      },
      {
        id: 'sp-3',
        durationMs: 4000,
        speaker: 'Leo',
        subtitle:
          '"I have zero brain cells left. Do I pull a Sunday all-nighter, or hit the emergency brake right now?"',
        cameraLabel: 'Intimate Close-Up',
        from: { scale: 1.24, x: -4, y: 2.5 },
        to: { scale: 1.31, x: -5, y: 3.5 },
        handheld: true,
      },
    ],
    choices: [
      {
        id: 'option1',
        keyHint: '1',
        shortLabel: 'Pull the all-nighter (Full Goblin Mode)',
        description:
          'Drink an expired energy drink, sleep 0 hours, and rebuild the pricing model at 4 AM.',
        tone: 'overwork',
        effects: { energy: -15, stress: +12, workStanding: -10 },
        consequenceTitle: '🚨 BURNOUT ALERT: Leo enters Monday morning on 0 hours of sleep!',
        consequenceText:
          'At 4:30 AM, Leo finishes the slides in a caffeine trance. By 8:00 AM Monday, he is in full burnout crisis—and the CEO is walking into the conference room!',
        presenterBullets: [
          '🧟 0 hours of sleep + 6 espressos = Total Burnout Crisis',
          '📉 Work Efficiency has flatlined to 4% (Critical Danger)',
          '🆘 NEXT UP: Can the class solve his burnout before he gets FIRED?!',
        ],
        funnyQuip: 'Warning: Employee operating on 0% sleep and 100% delusion.',
        insightLabel: 'Critical Burnout Threshold Reached',
        insightText:
          'When chronic stress goes unchecked, cognitive control shuts down completely. Only an immediate workplace intervention can prevent a career crash.',
        nextNodeId: 'burnout_intervention',
      },
      {
        id: 'option2',
        keyHint: '2',
        shortLabel: 'Stop & activate Company Wellbeing Support',
        description:
          'Close the laptop, request an Emergency Mental Health Day, and book a manager workload reset.',
        tone: 'rest',
        effects: { energy: +34, stress: -36, workStanding: +32 },
        consequenceTitle: 'Leo pulls the emergency brake right before the cliff!',
        consequenceText:
          'He messages his manager honestly, takes Monday as a protected mental health day, and uses the company’s Wellbeing Reset protocol to split the workload.',
        presenterBullets: [
          '🛑 Stopped the Sunday all-nighter before crashing the pitch',
          '🏥 Activated the company’s Confidential EAP & Workload Reset',
          '📈 Stress dropped -36% → Efficiency recovered +32%!',
        ],
        funnyQuip: 'The fern is relieved. Leo finally went to bed.',
        insightLabel: 'Solving Burnout Early Works',
        insightText:
          'Using workplace support services before a total collapse protects both your health and your professional reputation.',
        nextNodeId: 'ending_rescued',
      },
    ],
  },

  recovery_pivot: {
    id: 'recovery_pivot',
    type: 'scene',
    speakerNumber: 3,
    speakerRole: 'Speaker 3 · The Leadership Reset',
    speakerCue:
      'Connect this to "Listen to Lead": Leo’s manager actually listened after Friday’s honest talk! Now ask how Leo locks in a system that keeps Stress low and Efficiency high.',
    actLabel: 'Scene 3 · Listen to Lead in Action',
    dayTime: 'Monday · 9:15 AM',
    title: 'The Manager Reset Conversation',
    location: 'Glass Office Hallway',
    image: SCENE_IMAGES.workplacePressure,
    imageAlt:
      'Leo standing thoughtfully in a glass office hallway listening to his manager holding a tablet',
    atmosphere: 'office_tension',
    narrative:
      'After a real weekend off, Leo’s Efficiency is back on track. On Monday morning, his manager pulls him aside—not angry, just candid: "You were right on Friday. I was rewarding late-night timestamps instead of sustainable pacing. How should we structure your week?"',
    leoThought:
      '"She actually listened! Do I play it safe and over-promise again, or use the company’s new Wellbeing Initiative?"',
    promptQuestion: 'His manager is listening. What system does Leo choose?',
    shots: [
      {
        id: 'rp-1',
        durationMs: 4000,
        speaker: 'Narrator',
        subtitle:
          'Monday, 9:15 AM. Rested and clear-headed, Leo walks into the office with his Efficiency climbing back up.',
        cameraLabel: 'Hallway Tracking Shot',
        from: { scale: 1.05, x: -2, y: 0 },
        to: { scale: 1.12, x: 1.5, y: -0.5 },
      },
      {
        id: 'rp-2',
        durationMs: 4200,
        speaker: 'Manager',
        subtitle:
          'His manager stops him candidly: "You were right Friday. I missed the warning signs. How should we pace this sprint?"',
        cameraLabel: 'Pan Across Conversation',
        from: { scale: 1.16, x: -3.5, y: 1 },
        to: { scale: 1.22, x: 3.5, y: 1.5 },
      },
      {
        id: 'rp-3',
        durationMs: 4000,
        speaker: 'Leo',
        subtitle:
          '"This is my chance. Do I fall back into skipping lunches, or lock in a sustainable wellbeing plan?"',
        cameraLabel: 'Close-Up · Leo',
        from: { scale: 1.24, x: 4.5, y: 2.5 },
        to: { scale: 1.3, x: 5.5, y: 3 },
      },
    ],
    choices: [
      {
        id: 'option1',
        keyHint: '1',
        shortLabel: 'Over-promise & skip lunches to "make up" for it',
        description:
          'Volunteer to eat lunch at your keyboard and stay late three nights a week so you look tough.',
        tone: 'overwork',
        effects: { energy: -24, stress: +22, workStanding: -18 },
        consequenceTitle: 'Leo relapses straight back into the stress trap.',
        consequenceText:
          'Within ten days of keyboard-lunches, his stress spikes back to 86% and his afternoon efficiency drops right back into sluggish survival mode.',
        presenterBullets: [
          '🥪 Ate sad desk-sandwiches over his keyboard every day',
          '🔄 One good weekend couldn’t fix bad daily habits',
          '📉 Stress jumped +22% → Efficiency fell -18%!',
        ],
        funnyQuip: 'Crumbs in the keyboard: +100. Actual productivity: -18%.',
        insightLabel: 'The Boom-and-Bust Trap',
        insightText:
          'One weekend off doesn’t cure burnout if Monday brings back the exact same unspoken expectations.',
        nextNodeId: 'ending_warning',
      },
      {
        id: 'option2',
        keyHint: '2',
        shortLabel: 'Lock in the Wellbeing Initiative (6 PM Cutoff + Priority Check-ins)',
        description:
          'Adopt the company’s Right-to-Disconnect after 6 PM and a 15-minute Monday priority alignment.',
        tone: 'rest',
        effects: { energy: +22, stress: -22, workStanding: +24 },
        consequenceTitle: 'Leo turns a near-burnout into a high-efficiency system!',
        consequenceText:
          'With a 15-minute Monday priority check-in and zero after-hours pings, Leo finishes his weekly deliverables ahead of schedule with half the stress.',
        presenterBullets: [
          '📋 15-minute Monday priority check-in eliminated busywork',
          '🔕 6 PM Right-to-Disconnect protected his evening recovery',
          '🚀 Stress fell to 42% → Work Efficiency surged to 78%!',
        ],
        funnyQuip: 'Working smarter > staring at Excel at midnight.',
        insightLabel: 'Clear Leadership Communication Boosts Efficiency',
        insightText:
          'When leaders and employees align on top priorities early, wasted effort disappears and efficiency climbs.',
        nextNodeId: 'ending_learning',
      },
    ],
  },

  guilt_trap: {
    id: 'guilt_trap',
    type: 'scene',
    speakerNumber: 3,
    speakerRole: 'Speaker 3 · The Guilt Spiral',
    speakerCue:
      'Explain how caving to guilt ruined Leo’s head start: because his Slack dot was green at 9:30 PM, everyone dumped their emergencies on him!',
    actLabel: 'Scene 3 · The Green-Dot Curse',
    dayTime: 'Wednesday · 9:30 PM',
    title: 'Trapped by the Green Slack Dot',
    location: 'Empty Office Floor',
    image: SCENE_IMAGES.workplacePressure,
    imageAlt: 'Leo in the office hallway feeling pressure from a rushed manager gesturing at a watch',
    atmosphere: 'office_tension',
    narrative:
      'Because Leo kept staying online until 9:30 PM out of guilt, the whole department now treats him as the 24/7 emergency hotline. His Stress is back at 68%, his Efficiency dropped to 52%, and his manager just dropped 3 "urgent" decks on his desk at 9:30 PM.',
    leoThought:
      '"I was thriving a week ago! How did one guilt-trip turn me into the nocturnal office janitor?!"',
    promptQuestion: 'Leo is drowning in guilt-work at 9:30 PM. What does he do?',
    shots: [
      {
        id: 'gt-1',
        durationMs: 4000,
        speaker: 'Narrator',
        subtitle:
          'Wednesday, 9:30 PM. Because Leo stayed online late out of guilt, every last-minute panic now lands on his desk.',
        cameraLabel: 'Hallway Pressure Shot',
        from: { scale: 1.06, x: 2.5, y: 0 },
        to: { scale: 1.16, x: -2.5, y: 1 },
        handheld: true,
      },
      {
        id: 'gt-2',
        durationMs: 4000,
        speaker: 'Narrator',
        subtitle:
          'Three "urgent" decks arrive at 9:30 PM. His Stress is climbing fast—and his Work Efficiency is sliding backwards.',
        cameraLabel: 'Tight Tension Crop',
        from: { scale: 1.18, x: -3, y: 1.5 },
        to: { scale: 1.24, x: 2.5, y: 2.5 },
        handheld: true,
      },
      {
        id: 'gt-3',
        durationMs: 4000,
        speaker: 'Leo',
        subtitle:
          '"If I do all three tonight, I’ll break. Do I keep suffering in silence, or use the Wellbeing Initiative to reset?"',
        cameraLabel: 'Close-Up · Leo',
        from: { scale: 1.24, x: 4, y: 2.5 },
        to: { scale: 1.3, x: 5.5, y: 3.5 },
      },
    ],
    choices: [
      {
        id: 'option1',
        keyHint: '1',
        shortLabel: 'Swallow the rage & do all 3 decks till 5 AM',
        description:
          'Say "Happy to help!! :)" through gritted teeth and pull an angry all-nighter.',
        tone: 'overwork',
        effects: { energy: -32, stress: +28, workStanding: -34 },
        consequenceTitle: '🚨 BURNOUT ALERT: Silent resentment triggers a 5 AM meltdown!',
        consequenceText:
          'Leo stays awake until 5 AM fuelled by pure spite and cold brew. By 8:30 AM Thursday, he is in a full burnout crisis right before the big executive meeting!',
        presenterBullets: [
          '😡 Typed "Happy to help!! :)" while internally screaming',
          '📉 Stress hit 96% → Work Efficiency crashed to 18%!',
          '🆘 NEXT UP: Emergency Burnout Intervention—save him or watch him get FIRED!',
        ],
        funnyQuip: 'Passive-aggressive smiley faces per email: 14.',
        insightLabel: 'Silence Fuels Burnout',
        insightText:
          'When you never communicate capacity limits, organizations assume you have infinite bandwidth—until you crash.',
        nextNodeId: 'burnout_intervention',
      },
      {
        id: 'option2',
        keyHint: '2',
        shortLabel: 'Use the Wellbeing Initiative (Digital Curfew + Triage)',
        description:
          'Activate the company’s Right-to-Disconnect policy and book a morning triage with your manager.',
        tone: 'rest',
        effects: { energy: +26, stress: -26, workStanding: +28 },
        consequenceTitle: 'Leo sets a clear boundary—and 2 of the 3 "emergencies" vanish!',
        consequenceText:
          'Once Leo replies that he is offline until 8:30 AM per the company’s Right-to-Disconnect policy, two senders reply: "Oh, no rush, next week is fine!"',
        presenterBullets: [
          '🔕 Used the company Right-to-Disconnect policy at 9:30 PM',
          '✨ 2 out of 3 "urgent midnight emergencies" weren’t even due this week',
          '📈 Stress dropped -26% → Work Efficiency jumped +28%!',
        ],
        funnyQuip: '90% of 9:30 PM "emergencies" can wait until 9:00 AM.',
        insightLabel: 'Policies Only Work When We Use Them',
        insightText:
          'Company wellbeing initiatives aren’t just HR posters—actively using digital boundaries protects your focus and efficiency.',
        nextNodeId: 'ending_learning',
      },
    ],
  },

  healthy_ripple: {
    id: 'healthy_ripple',
    type: 'scene',
    speakerNumber: 3,
    speakerRole: 'Speaker 3 · Leading the Culture Shift',
    speakerCue:
      'Point out the top bar: Leo’s Stress is low (24%) and his Work Efficiency is at an elite 94%! Now show how storytelling and leadership inspire others (Maya the intern).',
    actLabel: 'Scene 3 · Leading by Example',
    dayTime: 'Two Weeks Later · 5:30 PM',
    title: 'The 94% Efficiency Ripple',
    location: 'Sunlit Studio Office',
    image: SCENE_IMAGES.balancedThriving,
    imageAlt:
      'Leo smiling calmly as he closes his laptop at a bright desk at 5:30 PM while coworkers chat near the exit',
    atmosphere: 'golden_hour',
    narrative:
      'Two weeks later, the math is undeniable: with low stress (24%), Leo’s Work Efficiency is at 94%—highest on the team. At 5:30 PM, he packs up to leave, but spots Maya, the new intern, staring at the company’s 84-page HR Wellbeing PDF while terrified to close her laptop.',
    leoThought:
      '"Maya thinks the Wellbeing Initiative is just corporate fluff—because nobody told her a real story yet."',
    promptQuestion: 'Final choice: How does Leo lead as a role model?',
    shots: [
      {
        id: 'hr-1',
        durationMs: 4000,
        speaker: 'Narrator',
        subtitle:
          'Two weeks later, 5:30 PM. Leo’s stress is low, his Work Efficiency is 94%, and his deliverables are the sharpest on the team.',
        cameraLabel: 'Golden Hour Crane',
        from: { scale: 1.04, x: -2, y: 0 },
        to: { scale: 1.12, x: 1.5, y: 0.5 },
      },
      {
        id: 'hr-2',
        durationMs: 4000,
        speaker: 'Narrator',
        subtitle:
          'Near the exit, he spots Maya—a new intern—rubbing her eyes, afraid to use the company’s Right-to-Disconnect policy.',
        cameraLabel: 'Pan to Studio Door',
        from: { scale: 1.16, x: 4.5, y: 0.5 },
        to: { scale: 1.22, x: 1.5, y: 1.5 },
      },
      {
        id: 'hr-3',
        durationMs: 4000,
        speaker: 'Leo',
        subtitle:
          '"HR sent her 84 slides of statistics and she’s still scared to leave. Do I head out quietly, or share my story?"',
        cameraLabel: 'Warm Close-Up',
        from: { scale: 1.2, x: 0.5, y: 2 },
        to: { scale: 1.26, x: 0, y: 2.5 },
      },
    ],
    choices: [
      {
        id: 'option1',
        keyHint: '1',
        shortLabel: 'Moonwalk out quietly on your own',
        description:
          'Enjoy your own 5:30 PM freedom—every intern has to survive the gauntlet on their own.',
        tone: 'overwork',
        effects: { energy: +2, stress: +4, workStanding: -4 },
        consequenceTitle: 'Leo thrives solo, while Maya stays until 10:30 PM.',
        consequenceText:
          'Leo enjoys his evening, but Maya stays late out of fear and burns out two weeks later. Individual habits help one person; storytelling changes the team.',
        presenterBullets: [
          '🚶‍♂️ Leo left on time, but kept his secret to himself',
          '💻 Maya stayed until 10:30 PM thinking overwork was mandatory',
          '💡 Without shared stories, company policies stay unused',
        ],
        funnyQuip: 'Rule #1 of Fight Club: Nobody told the intern.',
        insightLabel: 'Why HR Policies Fail Without Stories',
        insightText:
          'Employees ignore policy PDFs until they see peers and leaders actively modeling and talking about healthy boundaries.',
        nextNodeId: 'ending_learning',
      },
      {
        id: 'option2',
        keyHint: '2',
        shortLabel: 'Share your $50k story & champion the Wellbeing Initiative',
        description:
          'Tell Maya how sleeping 8 hours saved a $50k client error and invite her to use the 6 PM Right-to-Disconnect.',
        tone: 'rest',
        effects: { energy: +12, stress: -10, workStanding: +6 },
        consequenceTitle: 'One honest story makes the Wellbeing Initiative contagious!',
        consequenceText:
          'Hearing Leo’s real story does what 84 HR slides couldn’t: Maya closes her laptop, laughs in relief, and the whole team adopts the 6 PM disconnect.',
        presenterBullets: [
          '📖 Shared a credible human story instead of corporate jargon',
          '🙌 Maya actually believed and used the Wellbeing Initiative',
          '🏆 Stress at 14% → Work Efficiency hits 100% Peak Mastery!',
        ],
        funnyQuip: '1 human story > 84 slides of HR pie charts.',
        insightLabel: 'Storytelling Inspires Action (Scenario #4)',
        insightText:
          'Facts and policies inform, but stories connect emotionally—giving teammates permission to protect their mental health.',
        nextNodeId: 'ending_ready',
      },
    ],
  },

  burnout_intervention: {
    id: 'burnout_intervention',
    type: 'scene',
    speakerNumber: 4,
    speakerRole: 'Speaker 4 · Emergency Burnout Intervention!',
    speakerCue:
      'THE CLIMAX! Tell the audience: "You pushed Leo into total burnout! His Efficiency is basically zero. Now WE have one last chance to solve his burnout using the company Wellbeing Initiative... OR watch him get FIRED!"',
    isCrisisIntervention: true,
    actLabel: '🚨 EMERGENCY INTERVENTION · Solving Burnout',
    dayTime: 'Monday · 8:55 AM (5 Mins Before CEO Pitch)',
    title: 'Code Red in Conference Room B',
    location: 'Executive Boardroom Doorway',
    image: SCENE_IMAGES.burnoutCrash,
    imageAlt:
      'Leo on the verge of collapse before a high-stakes presentation after zero sleep',
    atmosphere: 'rain_burnout',
    narrative:
      'ALERT: Because of the room’s choices, Leo is in full Burnout Crisis! He is wearing two different shoes, his shirt is inside-out, and he is holding a stapler like a microphone 5 minutes before the CEO pitch. This is why the company launched the Wellbeing Initiative—can we rescue him right now?',
    leoThought:
      '"Why is the ceiling fan speaking Portuguese to me? Should I drink a 7th espresso and wing it in front of the CEO?"',
    promptQuestion: '🚨 BURNOUT CRISIS! Do we use the Wellbeing Initiative to save him, or let him wing it?',
    shots: [
      {
        id: 'bi-1',
        durationMs: 3800,
        speaker: 'Narrator',
        subtitle:
          'CODE RED: Monday, 8:55 AM. Leo is wearing one dress shoe and one bright pink Crocs sandal. His Work Efficiency is 4%.',
        cameraLabel: 'Crisis Alert Zoom',
        from: { scale: 1.06, x: -2, y: 0 },
        to: { scale: 1.18, x: 2, y: 1.5 },
        handheld: true,
      },
      {
        id: 'bi-2',
        durationMs: 4000,
        speaker: 'Leo',
        subtitle:
          '"I am 98% espresso by volume. If I walk into that boardroom right now, I might try to pitch my Spotify Wrapped to the CEO."',
        cameraLabel: 'Vertigo Close-Up',
        from: { scale: 1.22, x: -3.5, y: 2 },
        to: { scale: 1.32, x: -5, y: 3.5 },
        handheld: true,
      },
      {
        id: 'bi-3',
        durationMs: 3800,
        speaker: 'Narrator',
        subtitle:
          'Last chance, class: Activate the Company Wellbeing Initiative to solve his burnout—or send him into the boardroom!',
        cameraLabel: 'Decision Hold',
        from: { scale: 1.28, x: -2, y: 2 },
        to: { scale: 1.15, x: 0, y: 0 },
        handheld: true,
      },
    ],
    choices: [
      {
        id: 'option1',
        keyHint: '1',
        shortLabel: 'Chug a 7th espresso & wing the CEO pitch!',
        description:
          'Refuse all help, kick open the boardroom door on 0 hours of sleep, and improvise!',
        tone: 'overwork',
        effects: { energy: -20, stress: +20, workStanding: -50 },
        consequenceTitle: '💀 DISASTER: Leo screenshares 47 chaotic tabs and falls asleep on the table!',
        consequenceText:
          'Leo plugs in his HDMI cable, projects his search history ("can humans survive on Red Bull alone"), calls the CEO "Mom," and face-plants onto the mahogany table. He is FIRED on the spot!',
        presenterBullets: [
          '💻 Screenshared 47 tabs including "how to fake my own disappearance"',
          '🫡 Called the CEO "Mom" and fell asleep mid-sentence on the table',
          '📦 Security handed him a cardboard box with his desk fern. FIRED!',
        ],
        funnyQuip: 'Achievement Unlocked: Speedrun Unemployment Any%.',
        insightLabel: 'Burnout Destroys Both Health & Performance',
        insightText:
          'Pushing through severe burnout never ends in heroic success—when stress hits 100%, efficiency hits 0% and catastrophic errors follow.',
        nextNodeId: 'ending_fired',
      },
      {
        id: 'option2',
        keyHint: '2',
        shortLabel: 'RESCUE LEO: Activate the Wellbeing Initiative Protocol!',
        description:
          'Have a teammate step in for the pitch, activate Confidential EAP support, and reset his workload.',
        tone: 'rest',
        effects: { energy: +55, stress: -58, workStanding: +62 },
        consequenceTitle: '🛠️ BURNOUT SOLVED! The Wellbeing Initiative saves Leo’s health & job!',
        consequenceText:
          'Instead of crashing in front of the CEO, Leo’s manager steps in to cover the pitch, activates the company’s Confidential EAP & Recovery Leave, and rebuilds his schedule.',
        presenterBullets: [
          '🛟 Manager stepped in as a true leader ("Listen to Lead") to cover the pitch',
          '🏥 Leo used the Company EAP Counseling + 3-Day Recovery Reset',
          '📈 Three weeks later: Stress dropped -58% and Work Efficiency rebounded to 80%!',
        ],
        funnyQuip: 'He put matching shoes back on and kept his job!',
        insightLabel: 'How Organizations Actually Solve Burnout',
        insightText:
          'Burnout recovery requires two things: psychologically safe leadership communication and active use of company wellbeing resources.',
        nextNodeId: 'ending_rescued',
      },
    ],
  },

  ending_fired: {
    id: 'ending_fired',
    type: 'ending',
    speakerNumber: 5,
    speakerRole: 'Speaker 5 · The "Fired" Debrief & Live Pledge',
    speakerCue:
      'Laugh with the class ("Congratulations, you got Leo fired!"), then deliver the punchline: look at the top bar—100% Stress meant 0% Efficiency. Ask everyone to vote on their phone for the 1 Wellbeing Initiative that would have saved him!',
    outcomeKey: 'fired',
    verdictTitle: 'GAME OVER: Leo Got Fired! 📦🪴',
    readinessLabel: 'Final Verdict · Cardboard Box Ending',
    dayTime: 'Monday · 9:12 AM (Parking Lot)',
    image: SCENE_IMAGES.burnoutCrash,
    imageAlt: 'Leo sitting stunned after a catastrophic burnout crash',
    atmosphere: 'rain_burnout',
    summary:
      'You pushed Leo all the way past the human limit! On 0 hours of sleep and 7 espressos, his Stress hit 100% and his Work Efficiency hit 0%. After calling the CEO "Mom" and snoring on the boardroom table, Leo was escorted out with a cardboard box and his houseplant.',
    funnyBadge: '🏆 Class Achievement: Turned a Star Employee into a Cautionary Tale in 96 Hours',
    takeaway:
      'Here is the real takeaway behind the comedy: High stress does NOT equal high output. Every time Leo sacrificed sleep and ignored the company’s Wellbeing Initiative, his efficiency plummeted until his career crashed.',
    shots: [
      {
        id: 'ef-1',
        durationMs: 4200,
        speaker: 'Narrator',
        subtitle:
          '9:12 AM. Leo stands in the parking lot holding a cardboard box, his potted fern, and a half-empty mug of cold espresso.',
        cameraLabel: 'Slow Pull-Back',
        from: { scale: 1.22, x: -3.5, y: 2 },
        to: { scale: 1.06, x: 0, y: 0 },
      },
      {
        id: 'ef-2',
        durationMs: 4200,
        speaker: 'Narrator',
        subtitle:
          'When Stress hits 100%, Work Efficiency hits 0%. Without boundaries and wellbeing support, overwork eventually costs everything.',
        cameraLabel: 'Final Frame',
        from: { scale: 1.06, x: 0, y: 0 },
        to: { scale: 1.02, x: 1, y: 0 },
      },
    ],
    discussionQuestions: [
      'Look at the top bar: how did pushing Leo to work more hours actually destroy his Work Efficiency?',
      'At which exact moment failed communication between Leo and his manager could have been fixed ("Listen to Lead")?',
      'Check your phones now: Which of the 3 Company Wellbeing Initiatives would have saved Leo before Monday morning?',
    ],
  },

  ending_rescued: {
    id: 'ending_rescued',
    type: 'ending',
    speakerNumber: 5,
    speakerRole: 'Speaker 5 · The Comeback Debrief & Live Pledge',
    speakerCue:
      'Celebrate the comeback! The class pushed Leo into burnout, BUT solved it using the Company Wellbeing Initiative and honest leadership communication. Invite everyone to tap their phone pledge!',
    outcomeKey: 'rescued',
    verdictTitle: 'Burnout Solved — The Comeback Story! 🛠️✨',
    readinessLabel: 'Final Verdict · Rescued by the Initiative',
    dayTime: 'Three Weeks Later · 5:00 PM',
    image: SCENE_IMAGES.restMorning,
    imageAlt: 'Leo recovered and looking calm by a sunlit window',
    atmosphere: 'morning_sun',
    summary:
      'Leo hit rock bottom on Sunday night—but instead of crashing and getting fired, your class activated the Company Wellbeing Initiative! With confidential EAP counseling, a manager who practiced "Listen to Lead," and a realistic workload reset, Leo’s Stress dropped and his Work Efficiency soared back.',
    funnyBadge: '🛟 Class Achievement: Pulled Leo Back from the Brink (And Saved His Job!)',
    takeaway:
      'Burnout is solvable when two things meet: an employee brave enough to speak up, and a workplace where wellbeing initiatives are actively used instead of gathering dust in an HR binder.',
    shots: [
      {
        id: 'eres-1',
        durationMs: 4200,
        speaker: 'Narrator',
        subtitle:
          'Three weeks after the intervention. Matching shoes, 8 hours of sleep, and a workload built for a human being.',
        cameraLabel: 'Morning Pull-Back',
        from: { scale: 1.18, x: -1, y: 1.5 },
        to: { scale: 1.05, x: 1, y: 0 },
      },
      {
        id: 'eres-2',
        durationMs: 4200,
        speaker: 'Narrator',
        subtitle:
          'As his Stress dropped, his Work Efficiency rebounded stronger than ever. That is why the Wellbeing Initiative exists.',
        cameraLabel: 'Final Frame',
        from: { scale: 1.05, x: 1, y: 0 },
        to: { scale: 1.02, x: 0, y: 0 },
      },
    ],
    discussionQuestions: [
      'Why did experiencing Leo’s crisis make the company’s EAP & Workload Reset policies way more memorable than an HR slide?',
      'How did the manager shift from being part of the problem to part of the solution ("Listen to Lead")?',
      'Check your phones now: Which Company Wellbeing Initiative are you pledging to use first?',
    ],
  },

  ending_burnout: {
    id: 'ending_burnout',
    type: 'ending',
    speakerNumber: 5,
    speakerRole: 'Speaker 5 · Final Verdict & Live Pledge',
    speakerCue:
      'Point out the inverse relationship on the top bar: high stress crushed Leo’s efficiency. Then direct classmates to vote on the live phone pledge!',
    outcomeKey: 'burnout',
    verdictTitle: 'Burned Out — Efficiency Flatlined',
    readinessLabel: 'Final Verdict · Pause & Recover',
    dayTime: 'Final Outcome',
    image: SCENE_IMAGES.burnoutCrash,
    imageAlt: 'Leo sitting alone and exhausted on his sofa during a rainy evening',
    atmosphere: 'rain_burnout',
    summary:
      'Pushing through "just one more hour" stacked up until Leo’s mind and body hit a wall. Notice the top bar: as his Stress maxed out, his Work Efficiency collapsed.',
    funnyBadge: '⚠️ Warning: Humans Do Not Run on Espresso Alone',
    takeaway:
      'Burnout rarely arrives all at once. It builds from small moments where we trade sleep, boundaries, and honesty for short-term approval.',
    shots: [
      {
        id: 'eb-1',
        durationMs: 4200,
        speaker: 'Narrator',
        subtitle:
          'Monday arrives in silence. Leo didn’t fail because he lacked talent—he crashed because high stress destroys efficiency.',
        cameraLabel: 'Slow Pull-Back',
        from: { scale: 1.22, x: -3.5, y: 2 },
        to: { scale: 1.06, x: 0, y: 0 },
      },
    ],
    discussionQuestions: [
      'Why do we often feel guilty for resting even when our efficiency is dropping?',
      'Which early warning sign did Leo ignore first?',
      'Vote on your phones: Which Wellbeing Initiative would have changed Leo’s story?',
    ],
  },

  ending_warning: {
    id: 'ending_warning',
    type: 'ending',
    speakerNumber: 4,
    speakerRole: 'Speaker 4 & 5 · The Hidden Burnout Debrief & Live Pledge',
    speakerCue:
      'Speaker 4 explains why Leo survived the weekend but fell back into the "sad desk-sandwich" loop (Stress 64%, Efficiency stuck at 56%). Speaker 5 launches the live phone pledge!',
    outcomeKey: 'warning',
    verdictTitle: 'Stuck in the Loop — Sad Desk-Sandwich Mode 🥪',
    readinessLabel: 'Final Verdict · Warning Signs',
    dayTime: 'Two Weeks Later · 7:45 PM',
    image: SCENE_IMAGES.keepWorkingFumes,
    imageAlt: 'Leo exhausted at his desk surrounded by coffee cups and late-night shadows',
    atmosphere: 'fumes',
    summary:
      'Leo avoided getting fired, but he slipped back into "hidden burnout"—skipping lunches, answering late pings out of guilt, and operating at half his true Work Efficiency. Millions of employees live in this grey zone because they never adopt lasting wellbeing systems.',
    funnyBadge: '🥪 Status: Surviving on Desk Sandwiches & Mild Anxiety',
    takeaway:
      'One rescue weekend off isn’t enough if Monday immediately resets the same unsustainable habits. Real efficiency requires ongoing daily boundaries.',
    shots: [
      {
        id: 'ew-1',
        durationMs: 4200,
        speaker: 'Narrator',
        subtitle:
          'Leo avoided a total crash—yet wakes up drained every morning, operating at half his true Work Efficiency.',
        cameraLabel: 'Slow Drift',
        from: { scale: 1.18, x: 2, y: 1.5 },
        to: { scale: 1.06, x: -1, y: 0 },
      },
      {
        id: 'ew-2',
        durationMs: 4200,
        speaker: 'Narrator',
        subtitle:
          'Occasional rest is a band-aid. Lasting efficiency comes from actively using your company’s wellbeing boundaries every week.',
        cameraLabel: 'Final Frame',
        from: { scale: 1.06, x: -1, y: 0 },
        to: { scale: 1.02, x: 0, y: 0 },
      },
    ],
    discussionQuestions: [
      'Why is "hidden burnout" (staying late out of guilt) so dangerous for both mental health and work efficiency?',
      'What prevented Leo from locking in a sustainable pace after his manager listened to him?',
      'Check your phones now: Which of the 3 Wellbeing Initiatives would break this loop for good?',
    ],
  },

  ending_learning: {
    id: 'ending_learning',
    type: 'ending',
    speakerNumber: 4,
    speakerRole: 'Speaker 4 & 5 · The Smart Balance Debrief & Live Pledge',
    speakerCue:
      'Speaker 4 highlights how lowering Stress pushed Leo’s Work Efficiency up to 78%+! Speaker 5 leads the final phone pledge and connects it back to Scenario #4.',
    outcomeKey: 'learning',
    verdictTitle: 'Smart Balance — Low Stress, High Efficiency! ⚡',
    readinessLabel: 'Final Verdict · Thriving & Sustainable',
    dayTime: 'One Month Later · 5:30 PM',
    image: SCENE_IMAGES.restMorning,
    imageAlt: 'Leo standing calmly by a sunlit apartment window looking refreshed',
    atmosphere: 'morning_sun',
    summary:
      'Leo felt the real pull of overwork and hallway guilt—and used honest communication plus the Company Wellbeing Initiative to course-correct. Look at the top bar: as his Stress dropped, his Work Efficiency climbed into the green zone!',
    funnyBadge: '⚡ Status: 8 Hours of Sleep & Crushing Deadlines Before 5:30 PM',
    takeaway:
      'Lowering stress doesn’t mean lowering standards. When you protect recovery and align on priorities with your leader, your work efficiency actually increases.',
    shots: [
      {
        id: 'el-1',
        durationMs: 4200,
        speaker: 'Narrator',
        subtitle:
          'Leo felt the pull of overwork and guilt—and used the company’s Wellbeing Initiative to reset before exhaustion took over.',
        cameraLabel: 'Morning Pull-Back',
        from: { scale: 1.18, x: -1, y: 1.5 },
        to: { scale: 1.05, x: 1, y: 0 },
      },
      {
        id: 'el-2',
        durationMs: 4200,
        speaker: 'Narrator',
        subtitle:
          'Less stress didn’t mean less output—it unlocked higher focus, zero typos, and sustainable efficiency.',
        cameraLabel: 'Final Frame',
        from: { scale: 1.05, x: 1, y: 0 },
        to: { scale: 1.02, x: 0, y: 0 },
      },
    ],
    discussionQuestions: [
      'Look at the Efficiency bar: how did saying "no" to midnight work actually make Leo a better employee?',
      'How did honest leadership communication ("Listen to Lead") change his manager’s expectations?',
      'Check your phones now: Vote for the Wellbeing Initiative you will use in your career!',
    ],
  },

  ending_ready: {
    id: 'ending_ready',
    type: 'ending',
    speakerNumber: 4,
    speakerRole: 'Speaker 4 & 5 · The Culture Champion Debrief & Live Pledge',
    speakerCue:
      'Speaker 4 celebrates the 100% Peak Efficiency score and how Leo’s story helped Maya the intern. Speaker 5 launches the live phone pledge to close the workshop!',
    outcomeKey: 'ready',
    verdictTitle: '100% Peak Efficiency — Culture Champion! 🏆🌟',
    readinessLabel: 'Final Verdict · Ready to Clock In',
    dayTime: 'Two Weeks Later · 5:30 PM',
    image: SCENE_IMAGES.balancedThriving,
    imageAlt:
      'Leo smiling warmly while packing up his laptop at 5:30 PM in a bright sunlit office',
    atmosphere: 'golden_hour',
    summary:
      'Your class guided Leo to the ultimate outcome: 14% Stress and 100% Peak Work Efficiency! Because he rested, he saved the client $50,000, earned his manager’s respect, and used storytelling to inspire Maya the intern to engage with the company’s Wellbeing Initiative too.',
    funnyBadge: '👑 Class Achievement: Saved $50k, Slept 8 Hours, and Saved the Intern!',
    takeaway:
      'An 84-page HR policy manual sits on a shelf; a real workplace story changes culture. Lowering stress isn’t the opposite of high performance—it is the engine that drives it.',
    shots: [
      {
        id: 'er-1',
        durationMs: 4200,
        speaker: 'Narrator',
        subtitle:
          '5:30 PM. Leo and Maya walk out into the golden afternoon—sharp, proud of their work, and energized for their actual lives.',
        cameraLabel: 'Closing Crane Shot',
        from: { scale: 1.18, x: 0, y: 1.5 },
        to: { scale: 1.04, x: 0, y: 0 },
      },
      {
        id: 'er-2',
        durationMs: 4200,
        speaker: 'Narrator',
        subtitle:
          'Low stress fuels peak efficiency—and sharing our stories turns company policies into real human habits.',
        cameraLabel: 'Final Frame',
        from: { scale: 1.04, x: 0, y: 0 },
        to: { scale: 1.01, x: -0.5, y: 0 },
      },
    ],
    discussionQuestions: [
      'Why did Leo’s $50,000 story convince both his manager and Maya the intern when HR’s statistics couldn’t?',
      'How does the top bar prove that "- Stress = + Work Efficiency"?',
      'Check your phones right now: Tap the #1 Wellbeing Initiative you pledge to bring into your workplace!',
    ],
  },
};

export function clampStat(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

/**
 * Computes Work Efficiency directly from Stress Load & Mental Energy so that
 * as Stress goes DOWN (and Energy goes UP), Work Efficiency visibly improves!
 */
export function computeEfficiencyFromStats(energy: number, stress: number): number {
  const inverseStress = 100 - stress;
  const raw = Math.round(inverseStress * 0.68 + energy * 0.32);
  return clampStat(raw);
}

export function getEnergyStatus(val: number): { label: string; colorClass: string; barClass: string } {
  if (val >= 65) return { label: 'Rested', colorClass: 'text-emerald-400', barClass: 'bg-emerald-400' };
  if (val >= 35) return { label: 'Drained', colorClass: 'text-amber-400', barClass: 'bg-amber-400' };
  return { label: 'Zombie Mode', colorClass: 'text-rose-400', barClass: 'bg-rose-400' };
}

export function getStressStatus(val: number): { label: string; colorClass: string; barClass: string } {
  if (val <= 35) return { label: 'Calm & Clear', colorClass: 'text-emerald-400', barClass: 'bg-emerald-400' };
  if (val <= 68) return { label: 'Strained', colorClass: 'text-amber-400', barClass: 'bg-amber-400' };
  return { label: 'Red Zone 🚨', colorClass: 'text-rose-400', barClass: 'bg-rose-400' };
}

export function getStandingStatus(val: number): { label: string; colorClass: string; barClass: string } {
  if (val >= 72) return { label: 'Peak Flow ⚡', colorClass: 'text-emerald-400', barClass: 'bg-emerald-400' };
  if (val >= 45) return { label: 'Sluggish', colorClass: 'text-amber-400', barClass: 'bg-amber-400' };
  return { label: 'Crashing 💥', colorClass: 'text-rose-400', barClass: 'bg-rose-400' };
}
