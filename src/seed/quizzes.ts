// Practice quizzes for the Programming Fundamentals pack.
// Answers are graded by exact text match (case and surrounding spaces ignored),
// so for choice questions `answer` must equal one of the `choices` exactly.

export type SeedQuestion = {
  question: string
  type: 'multiple-choice' | 'true-false' | 'identification' | 'code-output'
  choices?: string[]
  answer: string
  explanation: string
  points?: number
}

export type SeedQuiz = {
  key: string
  parentKey: string
  title: string
  description: string
  minutes: number
  passingScore: number
  duration: number
  attemptLimit: number
  questions: SeedQuestion[]
}

const TF = ['True', 'False']

export const quizzes: SeedQuiz[] = [
  {
    key: 'quiz-concepts',
    parentKey: 'concepts',
    title: 'Programming Concepts Quiz',
    description:
      'Check your understanding of programming, the Input-Process-Output model, algorithms, flowcharts, and pseudocode. Passing score is 70%.',
    minutes: 10,
    passingScore: 70,
    duration: 10,
    attemptLimit: 3,
    questions: [
      {
        question: 'What does IPO stand for in programming?',
        type: 'multiple-choice',
        choices: ['Input-Process-Output', 'Instruction-Program-Output', 'Input-Program-Operation', 'Internal-Process-Order'],
        answer: 'Input-Process-Output',
        explanation: 'IPO means the computer receives Input, performs a Process on it, and produces Output.',
      },
      {
        question: 'An algorithm must be written in a specific programming language to be valid.',
        type: 'true-false',
        choices: TF,
        answer: 'False',
        explanation: 'An algorithm describes the logic of a solution and is not tied to any one programming language.',
      },
      {
        question: 'Which of these is NOT a characteristic of a good algorithm?',
        type: 'multiple-choice',
        choices: ['Each step is clear', 'It eventually stops', 'It runs forever', 'It produces at least one result'],
        answer: 'It runs forever',
        explanation: 'A good algorithm has finiteness: it must finish after a finite number of steps.',
      },
      {
        question: 'Which flowchart symbol represents a decision (Yes/No or True/False)?',
        type: 'multiple-choice',
        choices: ['Oval', 'Rectangle', 'Parallelogram', 'Diamond'],
        answer: 'Diamond',
        explanation: 'The diamond is the decision symbol. The oval is Start/End, the rectangle is a process, and the parallelogram is input/output.',
      },
      {
        question: 'Pseudocode is a programming language that the compiler can run.',
        type: 'true-false',
        choices: TF,
        answer: 'False',
        explanation: 'Pseudocode is an informal way to describe an algorithm in plain language. It does not follow exact C syntax.',
      },
      {
        question: 'What does this code print?  int a = 5; int b = 10; printf("%d", a + b);',
        type: 'code-output',
        answer: '15',
        explanation: 'The program adds 5 and 10 and prints the sum, 15.',
      },
    ],
  },
  {
    key: 'quiz-cbasics',
    parentKey: 'cbasics',
    title: 'C Programming Basics Quiz',
    description:
      'Practice the basics of C: its history, program structure, variables and data types, input and output, and operators. Passing score is 70%.',
    minutes: 15,
    passingScore: 70,
    duration: 15,
    attemptLimit: 3,
    questions: [
      {
        question: 'Who developed the C programming language?',
        type: 'multiple-choice',
        choices: ['Dennis Ritchie', 'Bjarne Stroustrup', 'James Gosling', 'Guido van Rossum'],
        answer: 'Dennis Ritchie',
        explanation: 'Dennis Ritchie developed C at Bell Laboratories in the early 1970s.',
      },
      {
        question: 'In a hosted C program, execution begins at the main() function.',
        type: 'true-false',
        choices: TF,
        answer: 'True',
        explanation: 'main() is the starting point of execution in a hosted C program.',
      },
      {
        question: 'Which format specifier does printf() use to display an int value?',
        type: 'multiple-choice',
        choices: ['%d', '%f', '%c', '%s'],
        answer: '%d',
        explanation: '%d is for int, %f for floating-point values, %c for a single char, and %s for strings.',
      },
      {
        question: 'Which of these is a valid C variable name?',
        type: 'multiple-choice',
        choices: ['2score', 'total score', 'totalScore', 'int'],
        answer: 'totalScore',
        explanation: 'A name cannot start with a number, cannot contain spaces, and cannot be a reserved keyword such as int.',
      },
      {
        question: 'Which symbol is placed before a variable name in scanf() so the entered value can be stored in it?',
        type: 'identification',
        answer: '&',
        explanation: 'The address operator & lets scanf() store the entered value in the variable, as in scanf("%d", &age);',
      },
      {
        question: 'What does this code print?  int x = 10; int y = 3; printf("%d", x / y);',
        type: 'code-output',
        answer: '3',
        explanation: 'Integer division discards the fractional part, so 10 / 3 is 3.',
      },
      {
        question: 'What does this code print?  int x = 10; int y = 3; printf("%d", x % y);',
        type: 'code-output',
        answer: '1',
        explanation: 'The % operator gives the remainder of the division. 10 divided by 3 leaves a remainder of 1.',
      },
      {
        question: 'Comments in a C program are ignored by the compiler.',
        type: 'true-false',
        choices: TF,
        answer: 'True',
        explanation: 'Comments only explain the code to readers. The compiler ignores them.',
      },
    ],
  },
]
