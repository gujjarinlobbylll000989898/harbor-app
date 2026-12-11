export interface HelplineInfo {
  id: string;
  name: string;
  number: string;
  dialHref: string;
  availability: string;
  languages: string;
  description: string;
  priority: 'primary' | 'urgent';
}

export const INDIAN_HELPLINES: HelplineInfo[] = [
  {
    id: 'tele-manas',
    name: 'Tele MANAS',
    number: '14416',
    dialHref: 'tel:14416',
    availability: '24 × 7 · Free & Confidential',
    languages: 'English, Hindi & 20+ regional languages',
    description:
      'National Tele Mental Health Programme by the Ministry of Health & Family Welfare. Also reachable toll-free at 1-800-891-4416.',
    priority: 'primary',
  },
  {
    id: 'kiran',
    name: 'KIRAN Mental Health Helpline',
    number: '1800-599-0019',
    dialHref: 'tel:18005990019',
    availability: '24 × 7 · Toll-Free',
    languages: 'English, Hindi & 13 Indian languages',
    description:
      'Government of India mental health support line for emotional distress, exam anxiety, and immediate crisis counseling.',
    priority: 'primary',
  },
  {
    id: 'emergency-112',
    name: 'National Emergency Response',
    number: '112',
    dialHref: 'tel:112',
    availability: '24 × 7 · Immediate Dispatch',
    languages: 'Pan-India Emergency Support',
    description:
      'Call 112 immediately if you or someone near you is in physical danger or needs urgent emergency assistance right now.',
    priority: 'urgent',
  },
];

export interface CopingGuide {
  id: string;
  title: string;
  duration: string;
  category: string;
  summary: string;
  steps: string[];
}

export const COPING_GUIDES: CopingGuide[] = [
  {
    id: 'grounding-54321',
    title: '5-4-3-2-1 Sensory Reset',
    duration: '2 min',
    category: 'Overwhelm',
    summary: 'Pulls your mind gently out of spiraling thoughts and back into the room around you.',
    steps: [
      'Name 5 things you can see right now—notice light, edges, or colors.',
      'Touch 4 physical surfaces near you (your desk, sleeves, chair, floor under your feet).',
      'Listen for 3 distinct sounds, even quiet ones like a fan or distant traffic.',
      'Notice 2 scents nearby, or take two slow breaths through your nose.',
      'Name 1 small steady fact about this moment (for example: "I am safe in my chair right now").',
    ],
  },
  {
    id: 'exam-pressure',
    title: 'Breaking the Exam Freeze',
    duration: '5 min',
    category: 'Academic Stress',
    summary: 'When the syllabus feels impossible, shrink the horizon to one single 15-minute block.',
    steps: [
      'Close all extra tabs and pick just ONE chapter heading or one practice question.',
      'Set Harbor Focus Timer for 15 or 25 minutes—commit only to starting, not finishing everything.',
      'Write a two-line "parking lot" list for distracting worries so your brain stops holding them.',
      'After the timer chimes, stand up, drink water, and step away from your desk for 5 full minutes.',
    ],
  },
  {
    id: 'sleep-winddown',
    title: 'Late-Night Thought Quieting',
    duration: '4 min',
    category: 'Sleep & Rest',
    summary: 'Helps settle racing thoughts after late study sessions when you cannot fall asleep.',
    steps: [
      'Put your phone face-down after starting Ocean or Rain sounds on low volume.',
      'Run 4 cycles of 4-4-6 breathing: longer exhales signal your nervous system to slow your heart rate.',
      'If a worry keeps repeating, jot one bullet in your Private Journal and tell yourself you will look at it tomorrow morning.',
      'Unclench your jaw, drop your shoulders away from your ears, and rest your hands open.',
    ],
  },
  {
    id: 'talking-to-adult',
    title: 'How to Open Up to a Mentor or Parent',
    duration: '3 min',
    category: 'Support',
    summary: 'You do not need a polished speech to ask for help—one honest sentence is enough.',
    steps: [
      'Start with a simple opening: "I have been carrying a lot lately and I just need someone to listen first."',
      'Let them know whether you want advice or simply a calm space to talk.',
      'If speaking face-to-face feels too hard, use Harbor Mentor Handoff to share your Anonymous ID and a short general note.',
      'Remember that asking for support early is a practical skill, not a weakness.',
    ],
  },
];

export interface CuratedAmbientVideo {
  id: string;
  videoId: string;
  title: string;
  subtitle: string;
}

export const CURATED_YOUTUBE_STREAMS: CuratedAmbientVideo[] = [
  {
    id: 'lofi-study',
    videoId: 'n61ULEU7CO0',
    title: 'Lofi Study Beats',
    subtitle: 'Relaxing instrumental lofi beats for focused revision',
  },
  {
    id: 'night-rain',
    videoId: 'q76bMs-NwRk',
    title: 'Gentle Night Rain',
    subtitle: '3 hours of steady rain sounds for grounding and sleep',
  },
  {
    id: 'peaceful-piano',
    videoId: '1ZYbU82GVz4',
    title: 'Peaceful Instrumental',
    subtitle: 'Soft ambient melody for journaling and unwinding',
  },
  {
    id: 'calm-rainstorm',
    videoId: 'yIQd2Ya0Ziw',
    title: 'Calm Rainstorm',
    subtitle: 'Deep rainfall nature noise for quiet study blocks',
  },
];
