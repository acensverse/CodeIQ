export interface QuizOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface AIAnalysis {
  correctAnswer: string;
  keyTrick: string;
  explanation: string;
  trickToRemember: string;
  weakPointAnalysis?: string; // Generated based on user's wrong answer
}

export interface QuizQuestion {
  id: string;
  title: string;
  codeSnippet: string;
  language: string;
  options: QuizOption[];
  analysis: AIAnalysis;
}

export const mockQuestions: QuizQuestion[] = [
  {
    id: 'q1',
    title: 'What is the output of the following JavaScript code?',
    codeSnippet: 'console.log(typeof null);',
    language: 'javascript',
    options: [
      { id: 'opt1', text: '"null"', isCorrect: false },
      { id: 'opt2', text: '"object"', isCorrect: true },
      { id: 'opt3', text: '"undefined"', isCorrect: false },
      { id: 'opt4', text: 'Throws an error', isCorrect: false },
    ],
    analysis: {
      correctAnswer: '"object"',
      keyTrick: 'typeof null is a famous historical bug in JavaScript.',
      explanation: 'In the first implementation of JavaScript, values were represented as a type tag and a value. The type tag for objects was 0. null was represented as the NULL pointer (0x00 in most platforms). Consequently, null had 0 as type tag, hence the "object" typeof return value.',
      trickToRemember: 'Remember that "null is an empty object pointer", so typeof thinks it is an object.',
    }
  },
  {
    id: 'q2',
    title: 'How does variable hoisting work with let and const?',
    codeSnippet: 'console.log(a);\nlet a = 5;',
    language: 'javascript',
    options: [
      { id: 'opt1', text: 'Outputs: undefined', isCorrect: false },
      { id: 'opt2', text: 'Outputs: 5', isCorrect: false },
      { id: 'opt3', text: 'ReferenceError: Cannot access \'a\' before initialization', isCorrect: true },
      { id: 'opt4', text: 'Outputs: null', isCorrect: false },
    ],
    analysis: {
      correctAnswer: 'ReferenceError',
      keyTrick: 'let and const are hoisted but stay in the Temporal Dead Zone (TDZ).',
      explanation: 'Unlike var, variables declared with let and const are hoisted to the top of their block scope but are not initialized. They remain in a "Temporal Dead Zone" from the start of the block until the declaration is executed. Accessing them before initialization throws a ReferenceError.',
      trickToRemember: '"var" floats like a ghost (undefined), but "let" and "const" are trapped in the Dead Zone until they are officially declared.',
    }
  }
];

export function getAIWeakPointAnalysis(wrongOptionId: string, questionId: string): string {
  if (questionId === 'q1') {
    if (wrongOptionId === 'opt1') return "You assumed the type of null is its name. While logical, JavaScript has a specific quirk here.";
    if (wrongOptionId === 'opt3') return "You confused null with undefined. Remember, undefined means 'not yet assigned', while null means 'intentionally empty'.";
    return "You guessed it might throw an error. typeof operators are safe and generally don't throw errors for primitive types.";
  }
  if (questionId === 'q2') {
    if (wrongOptionId === 'opt1') return "You confused let/const hoisting with var hoisting. Only var initializes with undefined during hoisting.";
    return "You missed the concept of the Temporal Dead Zone (TDZ). Variables must be initialized before use when using let/const.";
  }
  return "Review the core concepts behind this language feature.";
}
