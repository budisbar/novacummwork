import type { SceneAtmosphere } from '../utils/sound';

export interface WellBeingStats {
  stress: number;    // 0 - 100 (Starts at 60%. How close André is to burnout. Too high = he breaks.)
  promotion: number; // 0 - 100 (Starts at 50%. How his work looks to his boss. Too low = no promotion.)
}

export interface CameraKeyframe {
  scale: number;
  x: number;
  y: number;
}

export interface MovieShot {
  id: string;
  durationMs: number;
  speaker: 'Narrator' | 'André' | 'Boss';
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
    stress: number;
    promotion: number;
  };
  consequenceTitle: string; // Short one-line summary shown on screen
  consequenceText: string;  // Full "Read:" text for speaker reference
  insightLabel: string;
  insightText: string;      // "Lesson:" shown on screen
  nextNodeId: string;
}

export interface StoryScene {
  id: string;
  type: 'scene';
  speakerNumber: 1 | 2 | 3 | 4 | 5;
  actLabel: string;
  dayTime: string;
  title: string;
  location: string;
  image: string;
  imageAlt: string;
  atmosphere: SceneAtmosphere;
  narrative: string; // Full "Narrator reads:" script
  promptQuestion: string;
  shots: MovieShot[];
  choices: [ChoiceOption, ChoiceOption];
}

export interface StoryEnding {
  id: string;
  type: 'ending';
  speakerNumber: 1 | 2 | 3 | 4 | 5;
  outcomeKey: 'fired' | 'recovered' | 'promoted' | 'warning';
  verdictTitle: string;
  readinessLabel: string;
  dayTime: string;
  image: string;
  imageAlt: string;
  atmosphere: SceneAtmosphere;
  summary: string;       // Short on-screen summary
  narratorRead: string;  // Full "Read:" text for speaker reference
  takeaway: string;      // "Lesson:" text
  classQuestion: string; // "Question for the class:"
  shots: MovieShot[];
}

export type StoryNode = StoryScene | StoryEnding;

export type PledgeId = 'disconnect' | 'reset_1on1' | 'eap_day';

export interface WellbeingPledgeOption {
  id: PledgeId;
  code: string;
  title: string;
  shortTag: string;
  description: string;
}

export const WELLBEING_PLEDGES: WellbeingPledgeOption[] = [
  {
    id: 'disconnect',
    code: 'Tool 1',
    title: 'Right to disconnect after 7 PM',
    shortTag: 'No work messages after 7 PM',
    description: 'No work messages after 7 PM, unless it is a real emergency.',
  },
  {
    id: 'reset_1on1',
    code: 'Tool 2',
    title: 'Weekly 15-minute check-in with your manager',
    shortTag: 'Agree on what matters most',
    description: 'A weekly 15-minute check-in with your manager to agree on what matters most.',
  },
  {
    id: 'eap_day',
    code: 'Tool 3',
    title: 'Free, confidential psychologist + recovery day',
    shortTag: 'Confidential support & recovery day',
    description: 'Free, confidential psychologist sessions and one recovery day when you need it.',
  },
];

export const INITIAL_STATS: WellBeingStats = {
  stress: 60,
  promotion: 50,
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
  // VOTE 1
  start: {
    id: 'start',
    type: 'scene',
    speakerNumber: 1,
    actLabel: 'Vote 1',
    dayTime: 'Thursday, 10 PM',
    title: 'The 10 PM message',
    location: 'André’s apartment',
    image: SCENE_IMAGES.vergeDesk,
    imageAlt: 'André at his apartment desk at 10 PM looking at a message from his boss',
    atmosphere: 'late_night',
    narrative:
      "It's Thursday, 10 PM. André has been working since 8 this morning. He has just read the same email three times and still doesn't know what it says. Then his phone lights up. It's his boss: 'Hi André, the client changed some numbers. Can you update the presentation for tomorrow's 9 AM meeting?' Updating it will take about two hours. If he does it now, he'll go to bed after midnight. If he waits, he'll have to do it early tomorrow, with no time to fix anything that goes wrong.",
    promptQuestion: 'What should André do?',
    shots: [
      {
        id: 'v1-1',
        durationMs: 6000,
        speaker: 'Narrator',
        subtitle: "Thursday, 10 PM · André's apartment",
        cameraLabel: 'Establishing Shot',
        from: { scale: 1.03, x: -1.5, y: 0 },
        to: { scale: 1.12, x: 1.5, y: -1 },
      },
      {
        id: 'v1-2',
        durationMs: 6000,
        speaker: 'Boss',
        subtitle: "'Hi André, the client changed some numbers. Can you update the presentation for tomorrow's 9 AM meeting?'",
        cameraLabel: 'Close-Up',
        from: { scale: 1.12, x: 1.5, y: -1 },
        to: { scale: 1.22, x: -2, y: 1.5 },
        handheld: true,
      },
    ],
    choices: [
      {
        id: 'option1',
        keyHint: '1',
        shortLabel: "Update it tonight, so it's ready and his boss sees he's committed.",
        description: "Update it tonight, so it's ready and his boss sees he's committed.",
        tone: 'overwork',
        effects: { stress: +15, promotion: +10 },
        consequenceTitle: 'André works until 1:30 AM; his boss notices, but the 2-hour task takes 4.',
        consequenceText:
          "André makes a coffee and starts working. Because he's so tired, the two-hour job takes almost four. He goes to bed at 1:30 AM. The next morning, the presentation is ready, but when the client asks a simple question, André takes too long to answer. After the meeting, his boss says: 'Thanks for doing that so late. I really noticed.'",
        insightLabel: 'Lesson',
        insightText: 'Working late was noticed, but a tired brain works slower, so two hours became four.',
        nextNodeId: 'vote_2a',
      },
      {
        id: 'option2',
        keyHint: '2',
        shortLabel: "Reply that he'll do it at 7 AM, and go to sleep now.",
        description: "Reply that he'll do it at 7 AM, and go to sleep now.",
        tone: 'rest',
        effects: { stress: -15, promotion: +5 },
        consequenceTitle: 'André sleeps, finishes in 1 hour at 6:30 AM, and enjoys his sister’s birthday.',
        consequenceText:
          "André replies: 'I'll have it ready by 8:30 tomorrow.' He goes to sleep. He wakes up at 6:30, and with a rested mind the update takes just over an hour. In the meeting he answers every question clearly. Afterwards, his boss says: 'Good meeting. Next time, though, I'd like to know earlier when something can't be done the same night.' On Saturday, André goes to his sister's birthday lunch, and for the first time in weeks he doesn't check his email.",
        insightLabel: 'Lesson',
        insightText: 'Resting made the work faster and better, but André also needs to communicate early with his boss.',
        nextNodeId: 'vote_2b',
      },
    ],
  },

  // VOTE 2A
  vote_2a: {
    id: 'vote_2a',
    type: 'scene',
    speakerNumber: 2,
    actLabel: 'Vote 2A',
    dayTime: 'Friday, 6 PM',
    title: 'The weekend proposal',
    location: 'André’s office desk',
    image: SCENE_IMAGES.keepWorkingFumes,
    imageAlt: 'André exhausted at his desk at 6 PM on Friday when his boss stops by',
    atmosphere: 'fumes',
    narrative:
      "After going to bed at 1:30 AM, André gets through Friday's meeting, but he's exhausted. At 6 PM, his boss stops by his desk: 'The client wants a first proposal by Monday morning. Whoever writes it will lead the whole project.' Leading the project is exactly what André needs for the promotion. But writing it means working all weekend, and tomorrow is his sister's birthday lunch. He promised he'd be there. And his headache hasn't stopped for three days.",
    promptQuestion: 'What should André do?',
    shots: [
      {
        id: 'v2a-1',
        durationMs: 6000,
        speaker: 'Narrator',
        subtitle: "Friday, 6 PM · André's office desk",
        cameraLabel: 'Over-Shoulder',
        from: { scale: 1.06, x: 2, y: -1 },
        to: { scale: 1.16, x: -1, y: 1 },
        handheld: true,
      },
      {
        id: 'v2a-2',
        durationMs: 6000,
        speaker: 'Boss',
        subtitle: "'The client wants a first proposal by Monday morning. Whoever writes it will lead the whole project.'",
        cameraLabel: 'Close-Up',
        from: { scale: 1.16, x: -1, y: 1 },
        to: { scale: 1.25, x: 2, y: 2.5 },
        handheld: true,
      },
    ],
    choices: [
      {
        id: 'option1',
        keyHint: '1',
        shortLabel: "Take the proposal and work all weekend. It's the best chance to win the promotion.",
        description: "Take the proposal and work all weekend. It's the best chance to win the promotion.",
        tone: 'overwork',
        effects: { stress: +15, promotion: +10 },
        consequenceTitle: 'André skips his sister’s birthday, wins the project lead, and snaps at a teammate.',
        consequenceText:
          "André says yes. He texts his sister that he can't come to her lunch, and works Saturday and Sunday until late at night. On Monday the proposal is ready, the client likes it, and his boss gives André the lead on the project. But André has now slept about five hours a night for a week. On Monday afternoon, he answers someone on his team rudely over a small question, and he doesn't even remember doing it.",
        insightLabel: 'Lesson',
        insightText: "André's results went up, but so did the signs of burnout: tiredness, irritation, forgetting.",
        nextNodeId: 'vote_3a',
      },
      {
        id: 'option2',
        keyHint: '2',
        shortLabel: "Tell his boss he's been exhausted and suggest his colleague writes it, with him helping on Monday.",
        description: "Tell his boss he's been exhausted and suggest his colleague writes it, with him helping on Monday.",
        tone: 'rest',
        effects: { stress: -15, promotion: -10 },
        consequenceTitle: 'André rests and goes to his sister’s lunch, while his colleague takes the project lead.',
        consequenceText:
          "André takes a breath and tells his boss the truth: 'I've been very tired lately. I don't think I can do a good job this weekend. Could my colleague write it, and I'll help on Monday?' His boss is surprised, but agrees. His colleague writes the proposal, so she will lead the project. André goes to his sister's birthday lunch and sleeps well for the first time in weeks. On Monday, his boss praises his colleague's proposal in front of the whole team.",
        insightLabel: 'Lesson',
        insightText: "Speaking up honestly protected André's health, but his colleague got the chance to shine.",
        nextNodeId: 'vote_3b',
      },
    ],
  },

  // VOTE 2B
  vote_2b: {
    id: 'vote_2b',
    type: 'scene',
    speakerNumber: 2,
    actLabel: 'Vote 2B',
    dayTime: 'Monday, 9 AM',
    title: 'The big project',
    location: 'Consulting office',
    image: SCENE_IMAGES.restMorning,
    imageAlt: 'André rested on Monday morning after reading the Wellbeing Initiative email',
    atmosphere: 'morning_sun',
    narrative:
      "After a good meeting on Friday and a weekend at his sister's birthday, André feels better than he has in months. On Sunday night, he finally reads the Wellbeing Initiative email he had deleted. On Monday morning, the big project starts, and his boss calls him in: 'I'd like you to lead the analysis for this client. It's two intense weeks, and it's exactly the work I'll look at for the promotion.' André remembers how bad he felt last week, and he's scared of going back there.",
    promptQuestion: 'What should André do?',
    shots: [
      {
        id: 'v2b-1',
        durationMs: 6000,
        speaker: 'Narrator',
        subtitle: 'Monday, 9 AM · The big project begins',
        cameraLabel: 'Morning Shot',
        from: { scale: 1.05, x: 2, y: 0.5 },
        to: { scale: 1.13, x: -1.5, y: 0 },
      },
      {
        id: 'v2b-2',
        durationMs: 6000,
        speaker: 'Boss',
        subtitle: "'I'd like you to lead the analysis for this client. It's two intense weeks, and it's exactly the work I'll look at for the promotion.'",
        cameraLabel: 'Medium Framing',
        from: { scale: 1.13, x: -1.5, y: 0 },
        to: { scale: 1.22, x: 0.5, y: 1.5 },
      },
    ],
    choices: [
      {
        id: 'option1',
        keyHint: '1',
        shortLabel: 'Accept, but plan it: use the weekly check-in with his boss and stop work at 7 PM.',
        description: 'Accept, but plan it: use the weekly check-in with his boss and stop work at 7 PM.',
        tone: 'rest',
        effects: { stress: +5, promotion: +15 },
        consequenceTitle: 'André uses the 15-minute check-in and 7 PM disconnect; his analysis is ahead of schedule.',
        consequenceText:
          'André accepts, using two tools from the Wellbeing Initiative email. He asks his boss for a weekly 15-minute check-in to agree on priorities, and he turns off work notifications at 7 PM. The days are busy, but he sleeps well. At the end of the first week, his analysis is ahead of schedule.',
        insightLabel: 'Lesson',
        insightText: 'Hard work is fine when it has clear priorities and a clear end to the day.',
        nextNodeId: 'vote_3c',
      },
      {
        id: 'option2',
        keyHint: '2',
        shortLabel: "Say no for now. He has only just started to feel better and doesn't want to risk it.",
        description: "Say no for now. He has only just started to feel better and doesn't want to risk it.",
        tone: 'overwork',
        effects: { stress: -10, promotion: -15 },
        consequenceTitle: 'André steps back, skips meetings, and delivers two reports late.',
        consequenceText:
          'André says no, and his boss gives the analysis to his colleague. André is relieved. Over the next two weeks, he leaves at 5 PM every day, skips the team meetings he thinks are optional, and stops answering messages after lunch on Fridays. He feels calm. But two of his reports arrive late, and his boss notices.',
        insightLabel: 'Lesson',
        insightText: 'Protecting your energy is important, but avoiding all work is not the same as recovering.',
        nextNodeId: 'vote_3d',
      },
    ],
  },

  // VOTE 3A
  vote_3a: {
    id: 'vote_3a',
    type: 'scene',
    speakerNumber: 3,
    actLabel: 'Vote 3A',
    dayTime: 'Wednesday, 11 PM · Week of the decision',
    title: 'The final report (André is at his limit)',
    location: 'André’s desk',
    image: SCENE_IMAGES.burnoutCrash,
    imageAlt: 'André at his desk at 11 PM on Wednesday unable to make sense of the numbers',
    atmosphere: 'rain_burnout',
    narrative:
      "Two weeks later, it's the week of the decision. André is leading the project, and his boss loved his weekend proposal. There is one last task: the final report for the client, due Friday. It's 11 PM on Wednesday and André is still at his desk. He hasn't slept properly since that weekend. Today he forgot an important meeting. He looks at the report, and the numbers don't make sense to him anymore.",
    promptQuestion: 'What should André do?',
    shots: [
      {
        id: 'v3a-1',
        durationMs: 6000,
        speaker: 'Narrator',
        subtitle: 'Wednesday, 11 PM · The week of the decision',
        cameraLabel: 'Late Night Drift',
        from: { scale: 1.05, x: 2, y: 0 },
        to: { scale: 1.15, x: -1.5, y: 1 },
        handheld: true,
      },
      {
        id: 'v3a-2',
        durationMs: 6000,
        speaker: 'André',
        subtitle: "He looks at the report, and the numbers don't make sense to him anymore.",
        cameraLabel: 'Close-Up',
        from: { scale: 1.15, x: -1.5, y: 1 },
        to: { scale: 1.26, x: -4, y: 2.5 },
        handheld: true,
      },
    ],
    choices: [
      {
        id: 'option1',
        keyHint: '1',
        shortLabel: 'Keep going. Two more late nights and the promotion is his.',
        description: 'Keep going. Two more late nights and the promotion is his.',
        tone: 'overwork',
        effects: { stress: +10, promotion: -70 },
        consequenceTitle: 'André works till 3 AM, sends confidential prices to the wrong client, and is let go.',
        consequenceText:
          "André works until 3 AM on Wednesday and Thursday. On Friday morning, he sends the final report to the client. But he attaches the wrong file: a document with confidential prices from another client. The client calls his boss, very angry. It's a serious breach, and the company has to let André go.",
        insightLabel: 'Outcome',
        insightText: 'Stress reaches 100% and Promotion drops to 0%: exhaustion caused a serious breach.',
        nextNodeId: 'ending_fired',
      },
      {
        id: 'option2',
        keyHint: '2',
        shortLabel: "Stop. Tell his boss he isn't well, book a session with the company psychologist, and ask his colleague to finish the report.",
        description: "Stop. Tell his boss he isn't well, book a session with the company psychologist, and ask his colleague to finish the report.",
        tone: 'rest',
        effects: { stress: -40, promotion: -25 },
        consequenceTitle: 'André stops before making a mistake, takes a recovery day, and sees the company psychologist.',
        consequenceText:
          "André closes the laptop and writes to his boss: 'I need to be honest. I'm not well, and I'm afraid I'll make a mistake.' His boss calls him the next morning, tells him to take a recovery day, and asks his colleague to finish the report. André books his first session with the company psychologist.",
        insightLabel: 'Outcome',
        insightText: 'Honesty and company support saved André from a major crash.',
        nextNodeId: 'ending_recovered',
      },
    ],
  },

  // VOTE 3B
  vote_3b: {
    id: 'vote_3b',
    type: 'scene',
    speakerNumber: 3,
    actLabel: 'Vote 3B',
    dayTime: 'Monday · Week of the decision',
    title: 'One more chance (André is recovering)',
    location: 'Boss’s office',
    image: SCENE_IMAGES.workplacePressure,
    imageAlt: 'André speaking with his boss in the hallway on Monday of the decision week',
    atmosphere: 'office_tension',
    narrative:
      "Two weeks have passed. Since he told his boss the truth, André is sleeping again and the headaches are gone. But his colleague is ahead: she is leading the project, and it's going well. On the Monday of the decision week, his boss offers André one last chance: 'The client wants someone to present the final results to their board on Thursday. Do you want to do it?' It would mean a busy week, just when André has started to feel normal again.",
    promptQuestion: 'What should André do?',
    shots: [
      {
        id: 'v3b-1',
        durationMs: 6000,
        speaker: 'Narrator',
        subtitle: 'Monday · The week of the decision',
        cameraLabel: 'Hallway Tracking',
        from: { scale: 1.05, x: -2, y: 0 },
        to: { scale: 1.13, x: 1.5, y: 0.5 },
      },
      {
        id: 'v3b-2',
        durationMs: 6000,
        speaker: 'Boss',
        subtitle: "'The client wants someone to present the final results to their board on Thursday. Do you want to do it?'",
        cameraLabel: 'Close-Up',
        from: { scale: 1.13, x: 1.5, y: 0.5 },
        to: { scale: 1.22, x: 3.5, y: 1.5 },
      },
    ],
    choices: [
      {
        id: 'option1',
        keyHint: '1',
        shortLabel: 'Accept, and prepare the presentation during work hours only.',
        description: 'Accept, and prepare the presentation during work hours only.',
        tone: 'rest',
        effects: { stress: +5, promotion: +30 },
        consequenceTitle: 'André uses a 15-minute check-in, stops at 7 PM, and impresses the client’s board.',
        consequenceText:
          "André accepts. He asks his boss for a 15-minute check-in, one of the Wellbeing Initiative tools, to agree on what the board needs to hear. He prepares during the day and stops at 7 PM. On Thursday he is calm and clear, and the client's board asks to work with him on the next project. His boss tells him: 'This is the André I wanted to see.'",
        insightLabel: 'Outcome',
        insightText: 'Clear priorities and stopping at 7 PM let André shine when it mattered.',
        nextNodeId: 'ending_promoted',
      },
      {
        id: 'option2',
        keyHint: '2',
        shortLabel: "Let his colleague present. He's still recovering, and a big presentation could bring the stress back.",
        description: "Let his colleague present. He's still recovering, and a big presentation could bring the stress back.",
        tone: 'overwork',
        effects: { stress: -15, promotion: -5 },
        consequenceTitle: 'His colleague presents well; André finishes healthy, but without a reason to be chosen.',
        consequenceText:
          "André says his colleague should present. She does a great job. André finishes the week feeling healthy and rested, but he knows he didn't give his boss a reason to choose him.",
        insightLabel: 'Outcome',
        insightText: 'André protected his recovery, while his colleague earned the promotion.',
        nextNodeId: 'ending_recovered',
      },
    ],
  },

  // VOTE 3C
  vote_3c: {
    id: 'vote_3c',
    type: 'scene',
    speakerNumber: 3,
    actLabel: 'Vote 3C',
    dayTime: 'Thursday, 6:30 PM · Week of the decision',
    title: 'The last-minute change (André is on track)',
    location: 'Consulting office',
    image: SCENE_IMAGES.balancedThriving,
    imageAlt: 'André at his desk at 6:30 PM on Thursday when the client calls',
    atmosphere: 'golden_hour',
    narrative:
      "Two weeks into the project, it's the week of the decision, and André is on track. His analysis is the strongest part of the project, and stopping at 7 PM has kept him rested. On Thursday at 6:30 PM, the client calls: they need an important change before their 10 AM meeting tomorrow. It's about three hours of work, and it means breaking the 7 PM rule that has helped him so much.",
    promptQuestion: 'What should André do?',
    shots: [
      {
        id: 'v3c-1',
        durationMs: 6000,
        speaker: 'Narrator',
        subtitle: 'Thursday, 6:30 PM · The week of the decision',
        cameraLabel: 'Golden Hour Shot',
        from: { scale: 1.04, x: -2, y: 0 },
        to: { scale: 1.13, x: 1.5, y: 0.5 },
      },
      {
        id: 'v3c-2',
        durationMs: 6000,
        speaker: 'Narrator',
        subtitle: 'The client needs an important change before 10 AM tomorrow—about three hours of work.',
        cameraLabel: 'Close-Up',
        from: { scale: 1.13, x: 1.5, y: 0.5 },
        to: { scale: 1.22, x: 0, y: 2 },
      },
    ],
    choices: [
      {
        id: 'option1',
        keyHint: '1',
        shortLabel: 'Stay tonight, just this once, to finish it, and take Friday afternoon off to recover.',
        description: 'Stay tonight, just this once, to finish it, and take Friday afternoon off to recover.',
        tone: 'rest',
        effects: { stress: +5, promotion: +20 },
        consequenceTitle: 'André stays until 10 PM once, nails the meeting, and takes Friday afternoon off by the sea.',
        consequenceText:
          "André tells his boss: 'This one is important. I'll stay tonight and take tomorrow afternoon off.' His boss agrees. He finishes at 10 PM, the client's meeting goes perfectly, and on Friday afternoon he goes for a long walk by the sea. One late night, chosen on purpose, with rest planned afterwards.",
        insightLabel: 'Outcome',
        insightText: 'One late night chosen on purpose—with planned recovery afterwards—won the promotion.',
        nextNodeId: 'ending_promoted',
      },
      {
        id: 'option2',
        keyHint: '2',
        shortLabel: 'Keep his 7 PM rule and tell the client the change will be ready on Monday.',
        description: 'Keep his 7 PM rule and tell the client the change will be ready on Monday.',
        tone: 'overwork',
        effects: { stress: -10, promotion: -20 },
        consequenceTitle: 'André keeps his 7 PM rule, but the disappointed client complains the week of the decision.',
        consequenceText:
          "André keeps his rule and tells the client the change will come on Monday. The client is disappointed and goes into their meeting without the new numbers. His boss isn't angry, but says: 'Rules are good, but some moments need flexibility.' André stays healthy, but the client's complaint arrives the same week as the decision.",
        insightLabel: 'Outcome',
        insightText: 'Rules protect health, but key moments also require planned flexibility.',
        nextNodeId: 'ending_recovered',
      },
    ],
  },

  // VOTE 3D
  vote_3d: {
    id: 'vote_3d',
    type: 'scene',
    speakerNumber: 3,
    actLabel: 'Vote 3D',
    dayTime: 'Monday · Week of the decision',
    title: 'The check-in (André has stepped back)',
    location: 'Boss’s office',
    image: SCENE_IMAGES.workplacePressure,
    imageAlt: 'André in a serious Monday conversation with his boss',
    atmosphere: 'office_tension',
    narrative:
      "Two weeks later, it's the week of the decision. André feels calm and healthy, while his colleague leads the analysis. But on Monday, his boss asks to see him, and is serious: 'Two of your reports were late, and you've missed several team meetings. This is the most important week of the project, and the team needs everyone.' André feels pressure in his chest, the same feeling he had three weeks ago.",
    promptQuestion: 'What should André do?',
    shots: [
      {
        id: 'v3d-1',
        durationMs: 6000,
        speaker: 'Narrator',
        subtitle: 'Monday · The week of the decision',
        cameraLabel: 'Office Shot',
        from: { scale: 1.06, x: 2, y: 0 },
        to: { scale: 1.15, x: -2, y: 1 },
      },
      {
        id: 'v3d-2',
        durationMs: 6000,
        speaker: 'Boss',
        subtitle: "'Two of your reports were late, and you've missed several team meetings. The team needs everyone.'",
        cameraLabel: 'Close-Up',
        from: { scale: 1.15, x: -2, y: 1 },
        to: { scale: 1.24, x: 3, y: 2 },
      },
    ],
    choices: [
      {
        id: 'option1',
        keyHint: '1',
        shortLabel: 'Go back to normal work: full days, help the team this week.',
        description: 'Go back to normal work: full days, help the team this week.',
        tone: 'rest',
        effects: { stress: +5, promotion: +10 },
        consequenceTitle: 'André steps up to help the team finish strong, though his colleague has led for three weeks.',
        consequenceText:
          'André apologises and works full days to help the team finish the project. The work is good and the team thanks him. But it comes too late for the promotion: his boss has already seen three weeks of his colleague leading.',
        insightLabel: 'Outcome',
        insightText: 'André recovered his standing with the team, though too late for the promotion.',
        nextNodeId: 'ending_recovered',
      },
      {
        id: 'option2',
        keyHint: '2',
        shortLabel: 'Tell his boss he needs to protect his mental health and keep his reduced pace.',
        description: 'Tell his boss he needs to protect his mental health and keep his reduced pace.',
        tone: 'overwork',
        effects: { stress: -10, promotion: -25 },
        consequenceTitle: 'André refuses to do more while the team covers for him; on Friday he receives a formal warning.',
        consequenceText:
          "André tells his boss he can't do more. His boss answers calmly: 'Your health matters to me, and if you need support you can talk to the company psychologist or take a recovery day. But avoiding your work isn't recovery, and the team is covering for you.' On Friday, André receives a formal warning.",
        insightLabel: 'Outcome',
        insightText: 'Avoiding work without using real support tools led to a formal warning.',
        nextNodeId: 'ending_warning',
      },
    ],
  },

  // ENDING 1: FIRED
  ending_fired: {
    id: 'ending_fired',
    type: 'ending',
    speakerNumber: 4,
    outcomeKey: 'fired',
    verdictTitle: 'Ending · Fired',
    readinessLabel: 'Promotion: No (Lost his job) · Burnout: Worse',
    dayTime: 'Final Outcome',
    image: SCENE_IMAGES.burnoutCrash,
    imageAlt: 'André exhausted after a serious mistake cost him his job',
    atmosphere: 'rain_burnout',
    summary:
      'Exhaustion caused a serious mistake with confidential client prices, and the company had to let André go.',
    narratorRead:
      "André wanted the promotion more than anything. He worked harder than anyone. But for weeks he ignored the signs: no sleep, headaches, forgetting things. In the end, it wasn't laziness that cost him his job. It was exhaustion. A tired brain makes mistakes, and one mistake was enough.",
    takeaway:
      "More hours don't mean better work. Past a certain point, stress makes your work worse.",
    classQuestion: 'At which moment could André have stopped this?',
    shots: [
      {
        id: 'ef-1',
        durationMs: 6000,
        speaker: 'Narrator',
        subtitle: 'Ending · Fired',
        cameraLabel: 'Slow Pull-Back',
        from: { scale: 1.2, x: -3, y: 2 },
        to: { scale: 1.05, x: 0, y: 0 },
      },
    ],
  },

  // ENDING 2: RECOVERED, NO PROMOTION
  ending_recovered: {
    id: 'ending_recovered',
    type: 'ending',
    speakerNumber: 4,
    outcomeKey: 'recovered',
    verdictTitle: 'Ending · Recovered, no promotion',
    readinessLabel: 'Promotion: No · Burnout: Recovered',
    dayTime: 'Final Outcome',
    image: SCENE_IMAGES.restMorning,
    imageAlt: 'André healthy and rested by a sunlit window',
    atmosphere: 'morning_sun',
    summary:
      'André is healthy and sleeping well again, though the promotion went to his colleague.',
    narratorRead:
      "André is healthy again. He sleeps well, the headaches are gone, and he enjoys his work. But the promotion went to his colleague. André isn't happy about it, but he knows something important: there will be other chances to get promoted, and he still has his health to take them.",
    takeaway:
      'Recovering is the first step. But to grow at work, you also need to show up when it matters.',
    classQuestion: 'What could André have done differently to get both?',
    shots: [
      {
        id: 'erec-1',
        durationMs: 6000,
        speaker: 'Narrator',
        subtitle: 'Ending · Recovered, no promotion',
        cameraLabel: 'Morning Pull-Back',
        from: { scale: 1.18, x: -1, y: 1.5 },
        to: { scale: 1.04, x: 0, y: 0 },
      },
    ],
  },

  // ENDING 3: PROMOTED
  ending_promoted: {
    id: 'ending_promoted',
    type: 'ending',
    speakerNumber: 4,
    outcomeKey: 'promoted',
    verdictTitle: 'Ending · Promoted',
    readinessLabel: 'Promotion: Yes · Burnout: Recovered',
    dayTime: 'Final Outcome',
    image: SCENE_IMAGES.balancedThriving,
    imageAlt: 'André calm, focused, and promoted in a sunlit office',
    atmosphere: 'golden_hour',
    summary:
      'André won the promotion by resting when he needed to, using the Wellbeing Initiative tools, and pushing when it mattered.',
    narratorRead:
      "André got the promotion. And he didn't get it by working the most hours. He got it by resting when he needed to, speaking honestly with his boss, and working hard when it really mattered. His stress is under control, and his work has never been better.",
    takeaway:
      "Balance isn't always choosing rest. It's knowing when to rest and when to push.",
    classQuestion: 'Which decision made the biggest difference?',
    shots: [
      {
        id: 'ep-1',
        durationMs: 6000,
        speaker: 'Narrator',
        subtitle: 'Ending · Promoted',
        cameraLabel: 'Golden Hour Shot',
        from: { scale: 1.18, x: 0, y: 1.5 },
        to: { scale: 1.04, x: 0, y: 0 },
      },
    ],
  },

  // ENDING 4: WARNING
  ending_warning: {
    id: 'ending_warning',
    type: 'ending',
    speakerNumber: 4,
    outcomeKey: 'warning',
    verdictTitle: 'Ending · Warning',
    readinessLabel: 'Promotion: No (Formal warning) · Burnout: Recovered',
    dayTime: 'Final Outcome',
    image: SCENE_IMAGES.workplacePressure,
    imageAlt: 'André receiving a formal warning in his office',
    atmosphere: 'office_tension',
    summary:
      'André avoided burnout by stepping back from his responsibilities, leaving his team to cover for him and resulting in a formal warning.',
    narratorRead:
      "André's burnout is gone. He feels calm. But he went from one extreme to the other: from working all the time to avoiding work. His boss supports his health, but the team had to cover for him, and now he has a formal warning. Protecting yourself means using the right tools, like talking to your manager or a psychologist. It doesn't mean disappearing.",
    takeaway:
      "Rest is there to help you come back. It doesn't replace your responsibilities.",
    classQuestion: 'What tool could André have used instead of stepping back?',
    shots: [
      {
        id: 'ew-1',
        durationMs: 6000,
        speaker: 'Narrator',
        subtitle: 'Ending · Warning',
        cameraLabel: 'Slow Drift',
        from: { scale: 1.18, x: 2, y: 1.5 },
        to: { scale: 1.05, x: 0, y: 0 },
      },
    ],
  },
};

export function clampStat(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function getStressStatus(val: number): { label: string; colorClass: string; barClass: string } {
  if (val <= 45) return { label: 'Manageable', colorClass: 'text-emerald-400', barClass: 'bg-emerald-400' };
  if (val <= 75) return { label: 'High', colorClass: 'text-amber-400', barClass: 'bg-amber-400' };
  return { label: 'Critical', colorClass: 'text-rose-400', barClass: 'bg-rose-400' };
}

export function getPromotionStatus(val: number): { label: string; colorClass: string; barClass: string } {
  if (val >= 70) return { label: 'Strong', colorClass: 'text-emerald-400', barClass: 'bg-emerald-400' };
  if (val >= 45) return { label: 'In Contention', colorClass: 'text-amber-400', barClass: 'bg-amber-400' };
  return { label: 'Low', colorClass: 'text-rose-400', barClass: 'bg-rose-400' };
}
