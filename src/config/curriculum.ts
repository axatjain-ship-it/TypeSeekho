export type LessonPassingCriteria =
  | {
      type: 'unscored';
    }
  | {
      type: 'accuracy';
      minimumAccuracy: number;
    };

export interface LessonDefinition {
  id: number;
  slug: string;
  title: string;
  description: string;
  instructions: string[];
  targetKeys: string[];
  drillPrompts: string[];
  passingCriteria: LessonPassingCriteria;
}

const PASSING_CRITERIA: LessonPassingCriteria = {
  type: 'accuracy',
  minimumAccuracy: 85,
};

export const curriculum: LessonDefinition[] = [
  {
    id: 1,
    slug: 'meet-the-keyboard',
    title: 'Meet the keyboard',
    description:
      'Explore the keyboard and become familiar with the home-row keys.',
    instructions: [
      'Take a moment to locate the letter keys on your keyboard.',
      'Find A, S, D, and F with your left hand.',
      'Find J, K, L, and semicolon with your right hand.',
      'Explore the keys at your own pace. This introductory lesson is not scored.',
    ],
    targetKeys: ['A', 'S', 'D', 'F', 'J', 'K', 'L', ';'],
    drillPrompts: [
      'asdf jkl;',
      'a s d f j k l ;',
      'asdf jkl; asdf jkl;',
      'fj dk sl a;',
    ],
    passingCriteria: {
      type: 'unscored',
    },
  },
  {
    id: 2,
    slug: 'home-row',
    title: 'Home row',
    description:
      'Build muscle memory for the home row and learn to return your fingers to their resting positions.',
    instructions: [
      'Place your left fingers on A, S, D, and F.',
      'Place your right fingers on J, K, L, and semicolon.',
      'Keep your fingers relaxed and your wrists neutral.',
      'After reaching for another key, return your fingers to the home row.',
      'Focus on accuracy before increasing your speed.',
    ],
    targetKeys: ['A', 'S', 'D', 'F', 'J', 'K', 'L', ';'],
    drillPrompts: [
      'asdf jkl; asdf jkl;',
      'asdf fdsa jkl; ;lkj',
      'dad sad lad ask fall',
      'all salad flask falls',
    ],
    passingCriteria: { ...PASSING_CRITERIA },
  },
  {
    id: 3,
    slug: 'left-hand',
    title: 'Left hand',
    description:
      'Learn to reach the top, home, and bottom rows using your left hand.',
    instructions: [
      'Keep your right hand resting on the home row.',
      'Use your left little finger for Q and Z.',
      'Use your left ring finger for W and X.',
      'Use your left middle finger for E and C.',
      'Use your left index finger for R, T, F, G, V, and B.',
      'Return to the home row after every reach.',
    ],
    targetKeys: [
      'Q',
      'W',
      'E',
      'R',
      'T',
      'A',
      'S',
      'D',
      'F',
      'G',
      'Z',
      'X',
      'C',
      'V',
      'B',
    ],
    drillPrompts: [
      'qwer asdf zxcv',
      'qaz wsx edc rfv',
      'the red car was fast',
      'great effort creates better results',
    ],
    passingCriteria: { ...PASSING_CRITERIA },
  },
  {
    id: 4,
    slug: 'right-hand',
    title: 'Right hand',
    description:
      'Learn to reach the top, home, and bottom rows using your right hand.',
    instructions: [
      'Keep your left hand resting on the home row.',
      'Use your right index finger for Y, U, H, J, N, and M.',
      'Use your right middle finger for I and K.',
      'Use your right ring finger for O and L.',
      'Use your right little finger for P and semicolon.',
      'Return to the home row after every reach.',
    ],
    targetKeys: ['Y', 'U', 'I', 'O', 'P', 'H', 'J', 'K', 'L', ';', 'N', 'M'],
    drillPrompts: [
      'yuiop hjkl nm',
      'ujm ik, ol. p;',
      'you jump high',
      'my pony runs in the park',
    ],
    passingCriteria: { ...PASSING_CRITERIA },
  },
  {
    id: 5,
    slug: 'top-row',
    title: 'Top row',
    description:
      'Practice reaching the number-row-adjacent letter keys while maintaining proper finger placement.',
    instructions: [
      'Start with your fingers on the home row.',
      'Reach upward to type Q, W, E, R, and T with your left hand.',
      'Reach upward to type Y, U, I, O, and P with your right hand.',
      'Return each finger to its home-row position.',
      'Avoid looking at your keyboard while practicing.',
    ],
    targetKeys: ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    drillPrompts: [
      'qwert yuiop',
      'type write quite power',
      'we were quiet yesterday',
      'your power grows with practice',
    ],
    passingCriteria: { ...PASSING_CRITERIA },
  },
  {
    id: 6,
    slug: 'bottom-row',
    title: 'Bottom row',
    description:
      'Practice reaching downward to the bottom-row letters with both hands.',
    instructions: [
      'Begin with your fingers on the home row.',
      'Reach down to Z, X, C, V, and B with your left hand.',
      'Reach down to N and M with your right hand.',
      'Return your fingers to the home row after each reach.',
      'Keep your movements controlled and accurate.',
    ],
    targetKeys: ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
    drillPrompts: [
      'zxcv bnm',
      'zebra boxes move',
      'many brave men can win',
      'move beyond your comfort zone',
    ],
    passingCriteria: { ...PASSING_CRITERIA },
  },
  {
    id: 7,
    slug: 'whole-alphabet',
    title: 'Whole alphabet',
    description:
      'Combine all letter keys and develop consistent typing across the keyboard.',
    instructions: [
      'Use the correct finger for every letter.',
      'Keep returning to the home row after reaching other rows.',
      'Use both hands instead of relying on your strongest fingers.',
      'Focus on consistent rhythm and accuracy.',
      'Try to type without looking at the keyboard.',
    ],
    targetKeys: [
      'A',
      'B',
      'C',
      'D',
      'E',
      'F',
      'G',
      'H',
      'I',
      'J',
      'K',
      'L',
      'M',
      'N',
      'O',
      'P',
      'Q',
      'R',
      'S',
      'T',
      'U',
      'V',
      'W',
      'X',
      'Y',
      'Z',
    ],
    drillPrompts: [
      'abcdefghijklmnopqrstuvwxyz',
      'the quick brown fox jumps over the lazy dog',
      'practice makes progress every day',
      'learn to type with both hands',
    ],
    passingCriteria: { ...PASSING_CRITERIA },
  },
  {
    id: 8,
    slug: 'numbers',
    title: 'Numbers',
    description: 'Learn to reach the number row and type numbers accurately.',
    instructions: [
      'Keep your fingers near their home-row positions.',
      'Reach upward to the number row using the appropriate fingers.',
      'Practice the numbers from 1 through 0.',
      'Return your fingers to the home row after each reach.',
      'Focus on accuracy when typing number sequences.',
    ],
    targetKeys: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
    drillPrompts: [
      '12345 67890',
      '09876 54321',
      '2026 123 456 7890',
      'room 204 has 15 desks and 30 chairs',
    ],
    passingCriteria: { ...PASSING_CRITERIA },
  },
  {
    id: 9,
    slug: 'capitals-and-shift',
    title: 'Capitals and Shift',
    description:
      'Learn capitalization and use the opposite hand Shift key for uppercase letters.',
    instructions: [
      'Use the left Shift key when typing a capital letter with your right hand.',
      'Use the right Shift key when typing a capital letter with your left hand.',
      'Keep the finger responsible for the letter free to type it.',
      'Release Shift after typing the capital letter.',
      'Practice capital letters at the beginning of sentences and in names.',
    ],
    targetKeys: [
      'Shift',
      'A',
      'B',
      'C',
      'D',
      'E',
      'F',
      'G',
      'H',
      'I',
      'J',
      'K',
      'L',
      'M',
      'N',
      'O',
      'P',
      'Q',
      'R',
      'S',
      'T',
      'U',
      'V',
      'W',
      'X',
      'Y',
      'Z',
    ],
    drillPrompts: [
      'The Quick Brown Fox',
      'My Name Is Alex',
      'Practice Every Day To Improve',
      'India Is A Diverse Country',
    ],
    passingCriteria: { ...PASSING_CRITERIA },
  },
  {
    id: 10,
    slug: 'real-sentences',
    title: 'Real sentences',
    description:
      'Bring everything together with complete sentences, capitalization, and punctuation.',
    instructions: [
      'Use correct touch-typing finger positions for every key.',
      'Start each sentence with a capital letter.',
      'Use punctuation marks such as commas and full stops correctly.',
      'Remember to use the opposite hand Shift technique.',
      'Maintain a steady rhythm and prioritize accuracy over speed.',
    ],
    targetKeys: [
      'A',
      'B',
      'C',
      'D',
      'E',
      'F',
      'G',
      'H',
      'I',
      'J',
      'K',
      'L',
      'M',
      'N',
      'O',
      'P',
      'Q',
      'R',
      'S',
      'T',
      'U',
      'V',
      'W',
      'X',
      'Y',
      'Z',
      'Shift',
      'Space',
      '.',
      ',',
    ],
    drillPrompts: [
      'The best way to improve is to practice every day.',
      'Typing becomes easier when you use the correct fingers.',
      'Stay focused, maintain your rhythm, and keep improving.',
      'Small steps every day lead to great results!',
    ],
    passingCriteria: { ...PASSING_CRITERIA },
  },
];

export default curriculum;
