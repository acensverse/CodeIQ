import { QuizQuestion, AIAnalysis } from './mockQuizData';

export const pythonMockQuestions: QuizQuestion[] = [
  {
    id: 'py1',
    title: 'What does this print?',
    codeSnippet: 'x = [1, 2, 3]\ny = x\ny[0] = 99\nprint(x[0])',
    language: 'python',
    options: [
      { id: 'opt1', text: '1', isCorrect: false },
      { id: 'opt2', text: '99', isCorrect: true },
      { id: 'opt3', text: 'Error', isCorrect: false },
      { id: 'opt4', text: 'None', isCorrect: false },
    ],
    analysis: {
      correctAnswer: '99',
      keyTrick: 'Lists are mutable and variables hold references to them, not copies.',
      explanation: 'When you assign `y = x`, both variables point to the exact same list in memory. Changing an element through `y` also changes it for `x`.',
      trickToRemember: 'Variables are like nametags. Two nametags can point to the same box.',
    }
  },
  {
    id: 'py2',
    title: 'Which of the following is immutable?',
    codeSnippet: '',
    language: 'python',
    options: [
      { id: 'opt1', text: 'List', isCorrect: false },
      { id: 'opt2', text: 'Set', isCorrect: false },
      { id: 'opt3', text: 'Tuple', isCorrect: true },
      { id: 'opt4', text: 'Dictionary', isCorrect: false },
    ],
    analysis: {
      correctAnswer: 'Tuple',
      keyTrick: 'Tuples use parentheses `()` and cannot be changed after creation.',
      explanation: 'Lists, sets, and dictionaries are mutable, meaning their contents can be modified. Tuples are immutable; once created, their elements cannot be changed, added, or removed.',
      trickToRemember: 'Tuple sounds like "Tough-ple" - it\'s tough and won\'t change.',
    }
  },
  {
    id: 'py3',
    title: 'What is the output?',
    codeSnippet: 'print(bool("False"))',
    language: 'python',
    options: [
      { id: 'opt1', text: 'True', isCorrect: true },
      { id: 'opt2', text: 'False', isCorrect: false },
      { id: 'opt3', text: 'None', isCorrect: false },
      { id: 'opt4', text: 'Error', isCorrect: false },
    ],
    analysis: {
      correctAnswer: 'True',
      keyTrick: 'Any non-empty string in Python evaluates to True.',
      explanation: 'Even though the string spells the word "False", it is a non-empty string. In Python, only empty strings `""` evaluate to boolean `False`.',
      trickToRemember: 'If there are characters inside the quotes, it\'s True!',
    }
  },
  {
    id: 'py4',
    title: 'What is the result of 3 ** 2?',
    codeSnippet: 'result = 3 ** 2\nprint(result)',
    language: 'python',
    options: [
      { id: 'opt1', text: '6', isCorrect: false },
      { id: 'opt2', text: '9', isCorrect: true },
      { id: 'opt3', text: '1', isCorrect: false },
      { id: 'opt4', text: 'Error', isCorrect: false },
    ],
    analysis: {
      correctAnswer: '9',
      keyTrick: 'The ** operator is for exponentiation (power).',
      explanation: 'In Python, `**` is used to raise the left operand to the power of the right operand. So, 3 to the power of 2 is 9.',
      trickToRemember: 'Two stars means "power up", not just multiply.',
    }
  },
  {
    id: 'py5',
    title: 'What does len() do for a dictionary?',
    codeSnippet: 'd = {"a": 1, "b": 2}\nprint(len(d))',
    language: 'python',
    options: [
      { id: 'opt1', text: 'Counts values only', isCorrect: false },
      { id: 'opt2', text: 'Counts total items (keys and values)', isCorrect: false },
      { id: 'opt3', text: 'Counts key-value pairs', isCorrect: true },
      { id: 'opt4', text: 'Throws TypeError', isCorrect: false },
    ],
    analysis: {
      correctAnswer: 'Counts key-value pairs',
      keyTrick: 'A dictionary\'s length is the number of keys it contains.',
      explanation: 'The `len()` function returns the number of items in an object. For a dictionary, one item is considered one key-value pair.',
      trickToRemember: 'One key-value pair counts as one single entry.',
    }
  },
  {
    id: 'py6',
    title: 'What does this list slicing do?',
    codeSnippet: 'nums = [0, 1, 2, 3, 4]\nprint(nums[::-1])',
    language: 'python',
    options: [
      { id: 'opt1', text: '[4, 3, 2, 1, 0]', isCorrect: true },
      { id: 'opt2', text: '[0, 1, 2, 3, 4]', isCorrect: false },
      { id: 'opt3', text: '[1, 2, 3, 4]', isCorrect: false },
      { id: 'opt4', text: 'Error', isCorrect: false },
    ],
    analysis: {
      correctAnswer: '[4, 3, 2, 1, 0]',
      keyTrick: 'A step of -1 reverses the sequence.',
      explanation: 'The syntax for slicing is `[start:stop:step]`. Leaving start and stop empty while using a step of `-1` tells Python to iterate through the entire list backwards.',
      trickToRemember: 'Negative step means walking backwards.',
    }
  },
  {
    id: 'py7',
    title: 'How do you insert an element at a specific index?',
    codeSnippet: '',
    language: 'python',
    options: [
      { id: 'opt1', text: 'list.add(index, obj)', isCorrect: false },
      { id: 'opt2', text: 'list.append(index, obj)', isCorrect: false },
      { id: 'opt3', text: 'list.insert(index, obj)', isCorrect: true },
      { id: 'opt4', text: 'list.put(index, obj)', isCorrect: false },
    ],
    analysis: {
      correctAnswer: 'list.insert(index, obj)',
      keyTrick: '.insert() is the specific method for index-based addition.',
      explanation: 'While `.append()` adds an item to the end of the list, `.insert(i, x)` inserts an item at a given position `i`.',
      trickToRemember: 'You "insert" something into a specific slot.',
    }
  },
  {
    id: 'py8',
    title: 'What is the keyword to define a function?',
    codeSnippet: '',
    language: 'python',
    options: [
      { id: 'opt1', text: 'func', isCorrect: false },
      { id: 'opt2', text: 'define', isCorrect: false },
      { id: 'opt3', text: 'def', isCorrect: true },
      { id: 'opt4', text: 'function', isCorrect: false },
    ],
    analysis: {
      correctAnswer: 'def',
      keyTrick: 'Python uses the abbreviation "def" for define.',
      explanation: 'Functions in Python are defined using the `def` keyword, followed by the function name and parentheses.',
      trickToRemember: 'def is definitely for functions.',
    }
  },
  {
    id: 'py9',
    title: 'What does the break statement do in a loop?',
    codeSnippet: '',
    language: 'python',
    options: [
      { id: 'opt1', text: 'Skips the current iteration', isCorrect: false },
      { id: 'opt2', text: 'Exits the loop entirely', isCorrect: true },
      { id: 'opt3', text: 'Pauses the loop', isCorrect: false },
      { id: 'opt4', text: 'Restarts the loop', isCorrect: false },
    ],
    analysis: {
      correctAnswer: 'Exits the loop entirely',
      keyTrick: 'break breaks out of the loop; continue skips an iteration.',
      explanation: 'The `break` statement immediately terminates the loop it is enclosed in. Execution resumes at the first statement immediately following the loop.',
      trickToRemember: 'Break breaks the loop, destroying it.',
    }
  },
  {
    id: 'py10',
    title: 'Which operator is used for floor division?',
    codeSnippet: 'print(5 // 2)',
    language: 'python',
    options: [
      { id: 'opt1', text: '/', isCorrect: false },
      { id: 'opt2', text: '%', isCorrect: false },
      { id: 'opt3', text: '//', isCorrect: true },
      { id: 'opt4', text: '**', isCorrect: false },
    ],
    analysis: {
      correctAnswer: '//',
      keyTrick: 'Double slash // discards the decimal remainder.',
      explanation: 'The `//` operator performs division and rounds the result down to the nearest integer. Normal `/` yields a float.',
      trickToRemember: 'Two slashes cut the decimal part off.',
    }
  }
];

export function getLocalPythonWeakPointAnalysis(wrongOptionId: string, questionId: string): string {
  // A generic generator for the mock data based on wrong options
  return "You seem to have mixed up basic syntax or core language behaviors here. Remember to review the specific mechanics of this Python feature!";
}
