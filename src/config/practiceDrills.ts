export type PracticeDrillGroup = 'row' | 'hand' | 'real-typing';

export type PracticeDrillDifficulty = 'beginner' | 'intermediate';

export interface PracticeDrill {
  id: string;
  title: string;
  description: string;
  group: PracticeDrillGroup;
  difficulty: PracticeDrillDifficulty;
  targetKeys: readonly string[];
  estimatedMinutes: number;
  prompts: readonly string[];
}

export const practiceDrills = [
  {
    id: 'home-row',
    title: 'Home Row',
    description: 'Build finger control using the home-row keys.',
    group: 'row',
    difficulty: 'beginner',
    targetKeys: ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
    estimatedMinutes: 3,
    prompts: [
      'asdf jkl;',
      'asdf fdsa jkl; ;lkj',
      'sad dad ask flask',
      'all fall salad flask',
      'had a salad',
    ],
  },
  {
    id: 'top-row',
    title: 'Top Row',
    description: 'Practice reaching the top letter row accurately.',
    group: 'row',
    difficulty: 'beginner',
    targetKeys: ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
    estimatedMinutes: 3,
    prompts: [
      'qwer uiop',
      'wert tyui',
      'were quite quiet',
      'write your report',
      'power tower query',
    ],
  },
  {
    id: 'bottom-row',
    title: 'Bottom Row',
    description: 'Improve accuracy when reaching the bottom letter row.',
    group: 'row',
    difficulty: 'beginner',
    targetKeys: ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
    estimatedMinutes: 3,
    prompts: [
      'zxcv bnm',
      'zxcvbnm mnbvcxz',
      'cab man box van',
      'mix six boxes',
      'vivid blue waves',
    ],
  },
  {
    id: 'number-row',
    title: 'Number Row',
    description: 'Practice typing numbers and maintaining a steady rhythm.',
    group: 'row',
    difficulty: 'beginner',
    targetKeys: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
    estimatedMinutes: 3,
    prompts: [
      '12345 67890',
      '09876 54321',
      '11223 44556',
      '2026 2027 2028',
      '123 456 789 0',
    ],
  },
  {
    id: 'left-hand',
    title: 'Left Hand',
    description: 'Strengthen typing control using only left-hand letter keys.',
    group: 'hand',
    difficulty: 'intermediate',
    targetKeys: [
      'q',
      'w',
      'e',
      'r',
      't',
      'a',
      's',
      'd',
      'f',
      'g',
      'z',
      'x',
      'c',
      'v',
      'b',
    ],
    estimatedMinutes: 4,
    prompts: [
      'we were',
      'great trees',
      'fast red cars',
      'brave readers',
      'we drove across a vast desert',
    ],
  },
  {
    id: 'right-hand',
    title: 'Right Hand',
    description: 'Strengthen typing control using only right-hand letter keys.',
    group: 'hand',
    difficulty: 'intermediate',
    targetKeys: ['y', 'u', 'i', 'o', 'p', 'h', 'j', 'k', 'l', 'n', 'm'],
    estimatedMinutes: 4,
    prompts: [
      'you join him',
      'moon hill',
      'jump high',
      'upon your hill',
      'you may enjoy your morning',
    ],
  },
  {
    id: 'common-words',
    title: 'Common Words',
    description: 'Build speed and accuracy with frequently used English words.',
    group: 'real-typing',
    difficulty: 'beginner',
    targetKeys: [],
    estimatedMinutes: 5,
    prompts: [
      'the and you that was for are with',
      'this have from they will what your',
      'about would there their which when',
      'people time good some very make',
      'know take into year most over',
    ],
  },
  {
    id: 'full-sentences',
    title: 'Full Sentences',
    description: 'Practice natural typing rhythm with complete sentences.',
    group: 'real-typing',
    difficulty: 'intermediate',
    targetKeys: [],
    estimatedMinutes: 5,
    prompts: [
      'Practice makes progress when you stay consistent.',
      'Typing accurately is more important than typing quickly.',
      'Small improvements every day create lasting results.',
      'Focus on your rhythm and let your fingers find the keys.',
      'The best way to improve is to practice a little every day.',
    ],
  },
] as const satisfies readonly PracticeDrill[];
