// Content pack: "ROOTS • Programming Fundamentals — Complete Admin Node Content Pack".
// Text formatting follows the app's lesson renderer: "## " = heading, **bold**, *italic*.
// Note: avoid two "*" characters on one line (the renderer would treat them as italics).

export type SeedNode = {
  key: string
  parentKey: string | null
  kind: 'root' | 'topic' | 'subtopic' | 'lesson'
  title: string
  description: string
  explanation: string
  code?: string
  output?: string
  notes: string
  takeaways: string
  minutes?: number
}

const bullets = (...items: string[]) => items.map(i => `• ${i}`).join('\n')
const section = (title: string, ...body: string[]) => [`## ${title}`, ...body].join('\n')
const diagram = (flow: string) => section('Concept Diagram', flow)

export const programmingFundamentals: SeedNode[] = [
  // ───────────────────────── Structural nodes ─────────────────────────
  {
    key: 'root',
    parentKey: null,
    kind: 'root',
    title: 'Programming Language Tutorial System',
    description:
      'Welcome to ROOTS: Programming Language Tutorial System. This learning environment introduces students to programming fundamentals, problem-solving techniques, algorithms, and the C programming language. Students can explore organized learning materials, complete exercises, take quizzes and examinations, and monitor their learning progress.',
    explanation: [
      section(
        'About the Learning System',
        'The Programming Language Tutorial System is designed for first-year college students and beginners who want to develop their programming knowledge and skills. The system organizes learning materials into a tree structure, allowing students to follow a learning path from basic programming concepts to more advanced programming topics.',
      ),
      section(
        'Learning Objectives',
        bullets(
          'Understand fundamental programming concepts.',
          'Develop logical and analytical thinking.',
          'Understand algorithms and flowcharts.',
          'Write and understand basic C programs.',
          'Solve programming problems through exercises.',
          'Evaluate knowledge through quizzes and examinations.',
        ),
      ),
      section(
        'How the Learning Tree Works',
        bullets(
          'Root – the main learning system.',
          'Topic – a major subject area.',
          'Subtopic – a specific category under a topic.',
          'Lesson – an individual learning material.',
          'Exercise – an activity for practicing concepts.',
          'Quiz – a short assessment.',
          'Exam – an assessment covering multiple lessons.',
        ),
      ),
    ].join('\n'),
    notes: bullets(
      'This is the main root of the learning tree.',
      'All topics must be connected to this root.',
      'Students can access published learning materials.',
      'Learning progress is organized through individual content nodes.',
    ),
    takeaways:
      'Students use ROOTS to learn programming step by step, practice their skills, and monitor progress through an organized learning pathway.',
  },
  {
    key: 'topic',
    parentKey: 'root',
    kind: 'topic',
    title: 'Programming Fundamentals',
    description:
      'Explore the fundamental concepts of computer programming and develop the basic knowledge needed to write computer programs. This topic introduces programming principles, problem-solving methods, algorithms, and the foundations of the C programming language.',
    explanation: [
      section(
        'What are Programming Fundamentals?',
        'Programming fundamentals are the basic concepts and techniques used to create computer programs. They help beginners understand how computers process instructions and how programmers develop solutions to different problems.',
      ),
      section(
        'What Will You Learn?',
        bullets(
          '**Programming Concepts:** introduction to programming, understanding algorithms, flowcharts, and pseudocode.',
          '**C Programming Basics:** introduction to C, program structure, variables and data types, input and output statements, and basic operators.',
        ),
      ),
      section(
        'Learning Objectives',
        bullets(
          'Explain the meaning and importance of programming.',
          'Identify the basic steps involved in problem-solving.',
          'Understand algorithms and flowcharts.',
          'Recognize the basic structure of a C program.',
          'Identify variables and common data types.',
          'Understand basic input, output, and arithmetic operations.',
        ),
      ),
    ].join('\n'),
    notes: bullets(
      'This is the main topic under the root.',
      'It contains two subtopics.',
      'Students should study Programming Concepts before proceeding to C Programming Basics.',
      'Each lesson should have its own individual progress tracking.',
    ),
    takeaways:
      'Programming Fundamentals provides the foundation for understanding how computer programs work. Main concept: understand the problem first, develop a solution, and then translate that solution into programming instructions.',
  },
  {
    key: 'concepts',
    parentKey: 'topic',
    kind: 'subtopic',
    title: 'Programming Concepts',
    description:
      'Learn the essential concepts behind computer programming, including what programming is, how computers follow instructions, and how problems can be solved using algorithms, flowcharts, and pseudocode. This subtopic develops logical thinking and problem-solving skills before students write actual code.',
    explanation: [
      section(
        'What are Programming Concepts?',
        'Programming concepts are the basic ideas and principles that explain how computer programs are created and how they solve problems. Before writing code, programmers must understand the problem and determine the steps needed to solve it.',
      ),
      section(
        'Why Are Programming Concepts Important?',
        bullets(
          'Develop logical thinking.',
          'Break complicated problems into smaller steps.',
          'Organize instructions.',
          'Understand how computers process information.',
          'Prepare solutions before writing code.',
          'Avoid unnecessary programming errors.',
        ),
      ),
      section(
        'Lessons Under This Subtopic',
        bullets('Lesson 1: Introduction to Programming.', 'Lesson 2: Understanding Algorithms.', 'Lesson 3: Flowcharts and Pseudocode.'),
      ),
      section(
        'Learning Objectives',
        bullets(
          'Define programming and explain its purpose.',
          'Identify the Input-Process-Output process.',
          'Explain the meaning of an algorithm.',
          'Arrange instructions in the correct sequence.',
          'Recognize common flowchart symbols.',
          'Write simple pseudocode.',
          'Develop basic solutions to programming problems.',
        ),
      ),
      diagram(
        'Problem → Algorithm → Flowchart/Pseudocode → Program → Test. This is the general problem-solving pathway taught in this subtopic.',
      ),
    ].join('\n'),
    notes: bullets(
      'Programming concepts should be understood before advanced programming.',
      'Algorithms describe step-by-step solutions.',
      'Flowcharts visually represent algorithm steps.',
      'Pseudocode describes program logic using simple structured statements.',
      'Problem-solving is an important part of programming.',
    ),
    takeaways:
      'Students learn how programmers analyze problems, create solutions, and organize instructions before writing code.',
  },
  {
    key: 'cbasics',
    parentKey: 'topic',
    kind: 'subtopic',
    title: 'C Programming Basics',
    description:
      'Develop a foundation in the C programming language by learning its history, structure, syntax, variables, data types, and basic operations. This subtopic introduces students to writing and executing simple C programs.',
    explanation: [
      section(
        'What is C Programming Basics?',
        'C Programming Basics introduces students to the fundamental elements of the C programming language. C is a general-purpose procedural programming language developed by Dennis Ritchie in the early 1970s.',
      ),
      section(
        'Why Learn C Programming?',
        bullets(
          'Understand how computer programs are structured.',
          'Develop logical and problem-solving skills.',
          'Learn how information is stored and processed.',
          'Understand input and output operations.',
          'Perform mathematical and logical operations.',
          'Prepare for studying data structures and algorithms.',
        ),
      ),
      section(
        'Lessons Under This Subtopic',
        bullets(
          'Lesson 4: Introduction to C Language.',
          'Lesson 5: Structure of a C Program.',
          'Lesson 6: Variables and Data Types.',
          'Lesson 7: Input and Output Statements.',
          'Lesson 8: Basic Operators in C.',
        ),
      ),
      section(
        'Learning Objectives',
        bullets(
          'Explain the purpose and characteristics of C.',
          'Identify the different components of a C program.',
          'Declare and initialize variables.',
          'Identify appropriate data types.',
          'Receive and display user input.',
          'Perform basic mathematical operations.',
          'Write and execute simple C programs.',
        ),
      ),
      diagram('Introduction to C → Program Structure → Variables and Data Types → Input and Output → Basic Operators.'),
    ].join('\n'),
    notes: bullets(
      'C is a procedural programming language.',
      'C programs commonly use the .c file extension.',
      'The main() function is the starting point of execution in a hosted C program.',
      'printf() displays information.',
      'scanf() receives formatted input.',
      'Variables store information.',
      'Data types determine what kind of information can be stored.',
      'Operators perform mathematical and logical operations.',
    ),
    takeaways:
      'Students develop a basic understanding of how to create, organize, and execute C programs, including syntax, variables, data types, input/output, and operators.',
  },

  // ───────────────────────── Lessons 1–3: Programming Concepts ─────────────────────────
  {
    key: 'l1',
    parentKey: 'concepts',
    kind: 'lesson',
    title: 'Introduction to Programming',
    minutes: 10,
    description:
      'Learn the fundamentals of programming, understand how computers process instructions, and explore the basic concepts of writing a computer program. This lesson introduces programming languages, algorithms, programs, and the Input-Process-Output model.',
    explanation: [
      section(
        'What is Programming?',
        'Programming is the process of creating instructions that tell a computer what to do. These instructions are written using programming languages such as C, C++, Java, and Python. Programmers use programming languages to communicate instructions that computers can execute.',
      ),
      section(
        'Why is Programming Important?',
        bullets(
          'Create websites and mobile applications.',
          'Develop computer games.',
          'Automate repetitive tasks.',
          'Solve mathematical and logical problems.',
          'Build software and computer systems.',
        ),
      ),
      section(
        'How Does Programming Work?',
        bullets(
          '**Input** – the computer receives information from the user.',
          '**Process** – the computer performs operations using the given information.',
          '**Output** – the computer displays or produces the result.',
          'Example: input 5 and 10; process 5 + 10; output 15.',
        ),
      ),
      section(
        'What is a Programming Language?',
        'A programming language is a formal language used to write instructions for a computer.',
        bullets(
          'C is commonly used for learning programming fundamentals.',
          'C++ is used in software and game development.',
          'Java is used in many enterprise applications and Android development.',
          'Python is known for readable syntax and uses in automation, data science, and artificial intelligence.',
        ),
      ),
      section(
        'Introduction to C Language',
        'C is a general-purpose programming language developed by Dennis Ritchie in the early 1970s. It teaches students how to work with variables, data types, operators, conditions, loops, and functions.',
      ),
      section(
        'What is an Algorithm?',
        'An algorithm is a step-by-step procedure used to solve a particular problem. Example: Start; enter the first number; enter the second number; add the numbers; display the result; end.',
      ),
      section(
        'What is a Program?',
        'A program is a set of instructions written in a programming language that tells a computer how to perform a specific task. An algorithm describes the solution, while a program implements that solution using code.',
      ),
      diagram('Input → Process → Output (IPO). Example: receive two numbers, add them, and display the sum.'),
    ].join('\n'),
    code: String.raw`#include <stdio.h>

int main() {
    printf("Hello, World!\n");
    printf("Welcome to Programming!");
    return 0;
}`,
    output: `Hello, World!
Welcome to Programming!`,
    notes: bullets(
      'Programming gives instructions to a computer.',
      'A programming language allows programmers to write instructions.',
      'An algorithm is a step-by-step solution to a problem.',
      'A program implements instructions using a programming language.',
      'In a hosted C program, execution begins at main().',
      'printf() displays output.',
      '#include <stdio.h> provides declarations for standard input/output functions.',
      'return 0; conventionally indicates successful program termination from main().',
    ),
    takeaways:
      'Students should understand that programming creates instructions for computers; algorithms provide step-by-step solutions; and IPO is a fundamental model for understanding how programs process information.',
  },
  {
    key: 'l2',
    parentKey: 'concepts',
    kind: 'lesson',
    title: 'Understanding Algorithms',
    minutes: 12,
    description:
      'Learn what algorithms are, why they are important, and how to create step-by-step instructions for solving problems. This lesson introduces the characteristics of a good algorithm and guides students through simple problem-solving examples before writing code.',
    explanation: [
      section(
        'What is an Algorithm?',
        'An algorithm is a finite, ordered set of clear instructions used to solve a problem or complete a task. It describes the logic of a solution without depending on a specific programming language.',
      ),
      section(
        'Why Are Algorithms Important?',
        bullets(
          'They help programmers understand a problem before coding.',
          'They organize a solution into manageable steps.',
          'They make program logic easier to explain and review.',
          'They help identify missing or unnecessary steps.',
          'They can be translated into flowcharts, pseudocode, or actual code.',
        ),
      ),
      section(
        'Characteristics of a Good Algorithm',
        bullets(
          '**Input:** accepts zero or more clearly defined inputs.',
          '**Output:** produces at least one result.',
          '**Definiteness:** each step is clear and unambiguous.',
          '**Finiteness:** it eventually stops after a finite number of steps.',
          '**Effectiveness:** each step is simple enough to be carried out.',
        ),
      ),
      section(
        'Example: Adding Two Numbers',
        bullets(
          'Start.',
          'Input the first number.',
          'Input the second number.',
          'Calculate the sum of the two numbers.',
          'Display the sum.',
          'End.',
        ),
      ),
      section(
        'Algorithm vs. Program',
        'An algorithm describes the logical steps for solving a problem. A program is the implementation of those steps in a programming language such as C.',
      ),
      diagram('Problem → Input → Ordered steps → Output. Example: two input numbers → add them → display their sum.'),
    ].join('\n'),
    code: String.raw`#include <stdio.h>

int main() {
    int firstNumber = 5;
    int secondNumber = 10;
    int sum;

    sum = firstNumber + secondNumber;

    printf("Sum = %d\n", sum);
    return 0;
}`,
    output: 'Sum = 15',
    notes: bullets(
      'An algorithm is a plan for solving a problem.',
      'Steps should be clear and arranged in the correct order.',
      'A good algorithm must finish.',
      'An algorithm is not tied to one programming language.',
      'The same algorithm can be implemented in different languages.',
    ),
    takeaways:
      'Students should be able to describe an algorithm, identify its characteristics, and write simple ordered steps for solving a problem. Remember: plan the solution before writing the program.',
  },
  {
    key: 'l3',
    parentKey: 'concepts',
    kind: 'lesson',
    title: 'Flowcharts and Pseudocode',
    minutes: 15,
    description:
      "Learn how to represent algorithms using flowcharts and pseudocode. This lesson introduces common flowchart symbols, basic pseudocode conventions, and examples that show how a problem's solution can be organized before coding.",
    explanation: [
      section(
        'What is a Flowchart?',
        'A flowchart is a visual representation of a process or algorithm. It uses standard shapes connected by arrows to show the sequence and direction of steps.',
      ),
      section(
        'Common Flowchart Symbols',
        bullets(
          '**Oval:** Start or End.',
          '**Rectangle:** Process or instruction, such as a calculation.',
          '**Parallelogram:** Input or Output.',
          '**Diamond:** Decision, usually with Yes/No or True/False branches.',
          '**Arrow:** Direction of program flow.',
        ),
      ),
      section(
        'What is Pseudocode?',
        'Pseudocode is an informal, structured way of describing an algorithm using plain language and programming-like statements. It is not a programming language and does not follow the exact syntax of C.',
      ),
      section(
        'Example: Determine Whether a Number Is Even or Odd',
        bullets(
          'Start.',
          'Input a number.',
          'Check whether the number modulo 2 equals 0.',
          'If true, display Even.',
          'Otherwise, display Odd.',
          'End.',
        ),
      ),
      section(
        'Flowchart vs. Pseudocode',
        'A flowchart shows the logic visually using symbols and arrows. Pseudocode explains the same logic through written steps. Both help programmers plan a solution before coding.',
      ),
      diagram(
        'Flowchart sequence: Start (oval) → Input number (parallelogram) → Is number % 2 == 0? (diamond) → Yes: display Even / No: display Odd → End (oval).',
      ),
    ].join('\n'),
    code: String.raw`#include <stdio.h>

int main() {
    int number;

    printf("Enter a number: ");
    scanf("%d", &number);

    if (number % 2 == 0) {
        printf("Even\n");
    } else {
        printf("Odd\n");
    }

    return 0;
}`,
    output: `Example input: 8
Example output:
Enter a number: 8
Even`,
    notes: bullets(
      'Flowcharts represent processes visually.',
      'Arrows show the direction of flow.',
      'A diamond represents a decision.',
      'A parallelogram represents input or output.',
      'Pseudocode describes logic in structured plain language.',
      'Flowcharts and pseudocode help plan a program before coding.',
    ),
    takeaways:
      'Students should be able to recognize basic flowchart symbols and write simple pseudocode. Remember: flowcharts show the solution visually, while pseudocode describes it using written steps.',
  },

  // ───────────────────────── Lessons 4–8: C Programming Basics ─────────────────────────
  {
    key: 'l4',
    parentKey: 'cbasics',
    kind: 'lesson',
    title: 'Introduction to C Language',
    minutes: 12,
    description:
      'Learn about the C programming language, its history, characteristics, and importance in software development. Explore how C programs are written, compiled, and executed, and create a simple program using basic C syntax.',
    explanation: [
      section(
        'What is C Language?',
        'C is a general-purpose, procedural programming language developed by Dennis Ritchie at Bell Laboratories during the early 1970s. It is widely used for learning programming fundamentals and developing different kinds of software.',
      ),
      section(
        'Why Learn C Language?',
        bullets(
          'Understand programming fundamentals.',
          'Develop logical and problem-solving skills.',
          'Learn how variables and data types work.',
          'Build a foundation for studying data structures and algorithms.',
          'Prepare for learning other programming languages.',
        ),
      ),
      section(
        'Characteristics of C',
        bullets(
          '**Procedural:** programs can be organized into functions.',
          '**Structured:** programs can be divided into manageable parts.',
          '**Portable:** source code can be adapted to different platforms with suitable changes.',
          '**Efficient:** C can be compiled into efficient machine code.',
          '**Rich operators:** C provides operators for arithmetic, comparison, and logic.',
        ),
      ),
      section(
        'What Do We Need to Write a C Program?',
        bullets(
          '**Code editor:** used to write source code.',
          '**C compiler:** translates source code into executable or object code as part of the build process.',
          '**Computer or device:** used to compile and run the program.',
        ),
      ),
      section(
        'How Does a C Program Execute?',
        bullets(
          'Write the source code.',
          'Save it in a .c file.',
          'Compile the source code.',
          'Correct compilation errors if any appear.',
          'Run the program.',
          'Check the output.',
        ),
      ),
      section(
        'What is a Compiler?',
        'A compiler is a software tool that translates source code into another form, such as machine code or object code, so that it can be executed as part of a program.',
      ),
      diagram('Write source code → Compile → Fix errors if needed → Execute → View output.'),
    ].join('\n'),
    code: String.raw`#include <stdio.h>

int main() {
    printf("Hello, C Programming!\n");
    printf("I am learning the C language.");
    return 0;
}`,
    output: `Hello, C Programming!
I am learning the C language.`,
    notes: bullets(
      'C was developed by Dennis Ritchie during the early 1970s.',
      'C is a general-purpose procedural programming language.',
      'C source files commonly use the .c extension.',
      'A compiler translates source code.',
      'C is case-sensitive.',
      'main() is the starting point of execution in a hosted C program.',
    ),
    takeaways:
      'C is a procedural programming language that provides a foundation for learning variables, data types, operators, conditions, loops, functions, and data structures. A typical workflow is write, compile, execute, and check.',
  },
  {
    key: 'l5',
    parentKey: 'cbasics',
    kind: 'lesson',
    title: 'Structure of a C Program',
    minutes: 15,
    description:
      'Understand the basic structure of a C program and learn the purpose of important program components, including header files, the main function, statements, braces, comments, and return statements.',
    explanation: [
      section(
        'What is the Structure of a C Program?',
        'A C program follows an organized structure that groups its declarations and instructions. Understanding the structure helps programmers write readable code and avoid common syntax errors.',
      ),
      section(
        'Common Parts of a C Program',
        bullets(
          '**Comments:** notes that explain the code.',
          '**Preprocessor directives:** instructions beginning with #, such as #include <stdio.h>.',
          '**Global declarations:** declarations outside functions, when needed.',
          '**main() function:** the starting point of execution in a hosted C program.',
          '**Local declarations:** variables declared inside a function or block.',
          '**Executable statements:** instructions that perform tasks.',
          '**Return statement:** ends a function and may return a value.',
        ),
      ),
      section(
        'Comments',
        'Single-line comments begin with // and continue to the end of the line.',
        'Multi-line comments begin with /*',
        'and end with */',
        'Comments are ignored by the compiler.',
      ),
      section(
        'Header Files',
        '#include <stdio.h> includes declarations for standard input/output functions such as printf() and scanf().',
      ),
      section(
        'Braces and Semicolons',
        'Curly braces { } mark the beginning and end of a block. Most C statements end with a semicolon (;).',
      ),
      section(
        'The main() Function and Return',
        'In a hosted C program, execution begins in main(). The statement return 0; conventionally indicates successful termination.',
      ),
      diagram(
        'Header file → main() function → declarations and statements inside braces → return statement. Comments may be added to explain the code.',
      ),
    ].join('\n'),
    code: String.raw`#include <stdio.h>

int main() {
    // Declare a variable
    int age = 18;

    // Display the value
    printf("My age is %d years old.\n", age);

    return 0;
}`,
    output: 'My age is 18 years old.',
    notes: bullets(
      '#include <stdio.h> provides declarations for standard input/output functions.',
      'main() is the starting point of execution in a hosted C program.',
      'Curly braces define a block of code.',
      'Most C statements end with a semicolon.',
      'Comments explain code and are ignored by the compiler.',
      'printf() displays information.',
      'return 0; conventionally indicates successful program termination.',
    ),
    takeaways:
      'A C program is made of organized components. Students should recognize header files, main(), braces, statements, comments, and return statements. Remember: each component has a specific purpose in the program.',
  },
  {
    key: 'l6',
    parentKey: 'cbasics',
    kind: 'lesson',
    title: 'Variables and Data Types',
    minutes: 15,
    description:
      'Learn how variables store information in a C program and understand common data types used to represent whole numbers, decimal values, and characters. Explore declaration, initialization, naming rules, and format specifiers.',
    explanation: [
      section(
        'What is a Variable?',
        'A variable is a named storage location used by a program to hold a value that can be accessed and changed during execution. Example: int age = 18; Here, int is the data type, age is the variable name, and 18 is the stored value.',
      ),
      section(
        'Why Are Variables Important?',
        bullets(
          'Store information.',
          'Perform calculations.',
          'Receive input from users.',
          'Update values during program execution.',
          'Reuse information throughout a program.',
        ),
      ),
      section(
        'What is a Data Type?',
        'A data type specifies the kind of value a variable can store and influences the operations that can be performed on it.',
      ),
      section(
        'Common C Data Types',
        bullets(
          '**int:** whole numbers, such as 25.',
          '**float:** floating-point numbers, such as 3.14f.',
          '**double:** floating-point numbers with greater precision than float in typical implementations.',
          "**char:** a single character, such as 'A'.",
        ),
      ),
      section(
        'Declaring and Initializing Variables',
        'Declaration specifies a variable\'s type and name, such as int age;. Initialization gives it an initial value, such as int age = 18;.',
      ),
      section(
        'Variable Naming Rules',
        bullets(
          'A name must begin with a letter or underscore.',
          'It cannot begin with a number.',
          'Spaces are not allowed.',
          'Reserved C keywords cannot be used as names.',
          'Names are case-sensitive.',
          'Use meaningful names such as studentAge or totalScore.',
        ),
      ),
      section(
        'Displaying Variables',
        'printf() uses format specifiers to display values. Common examples include %d for int, %f for floating-point output, and %c for char. %.2f displays two digits after the decimal point.',
      ),
      diagram(
        "Variable name → stored value, with a declared type. Examples: int age = 18; float grade = 95.5f; char section = 'A'; double pi = 3.14159.",
      ),
    ].join('\n'),
    code: String.raw`#include <stdio.h>

int main() {
    int age = 18;
    float grade = 95.5f;
    char section = 'A';
    double pi = 3.14159;

    printf("Student Information\n");
    printf("Age: %d\n", age);
    printf("Grade: %.2f\n", grade);
    printf("Section: %c\n", section);
    printf("Value of Pi: %.5f\n", pi);

    return 0;
}`,
    output: `Student Information
Age: 18
Grade: 95.50
Section: A
Value of Pi: 3.14159`,
    notes: bullets(
      'A variable stores information that a program can use.',
      'A data type determines the kind of value a variable can hold.',
      'int stores integer values.',
      'float and double store floating-point values.',
      'char stores a character.',
      "Declaration specifies a variable's type and name.",
      'Initialization assigns an initial value.',
      'Variable names must follow C naming rules.',
      'Format specifiers display values in the appropriate format.',
    ),
    takeaways:
      'Variables store information, while data types determine what kind of information can be stored. Students should be able to declare, initialize, and display basic C variables.',
  },
  {
    key: 'l7',
    parentKey: 'cbasics',
    kind: 'lesson',
    title: 'Input and Output Statements',
    minutes: 15,
    description:
      'Learn how C programs receive information from users and display results. This lesson introduces the printf() and scanf() functions, format specifiers, and simple input-processing-output programs.',
    explanation: [
      section(
        'What are Input and Output?',
        'Input is information provided to a program, often by a user. Output is the information a program displays or produces after processing.',
      ),
      section(
        'The printf() Function',
        'printf() is used to display formatted text and values on the screen. It is declared in the standard input/output header file stdio.h. Example: printf("Hello!");',
      ),
      section(
        'The scanf() Function',
        'scanf() reads formatted input from standard input. For many basic variables, the address operator & is used so scanf() can store the entered value in the variable. Example: scanf("%d", &age);',
      ),
      section(
        'Common Format Specifiers',
        bullets(
          '**%d:** int.',
          '**%f:** float input; for printf(), it displays a floating-point value.',
          '**%lf:** double input with scanf().',
          '**%c:** char.',
          '**%s:** character string (a word or sequence of non-whitespace characters).',
        ),
      ),
      section(
        'Example: Adding Two User-Entered Numbers',
        bullets(
          'Display a prompt.',
          'Read the first number.',
          'Read the second number.',
          'Add the two values.',
          'Display the sum.',
        ),
      ),
      diagram('Input (scanf) → Process (calculation) → Output (printf).'),
    ].join('\n'),
    code: String.raw`#include <stdio.h>

int main() {
    int firstNumber;
    int secondNumber;
    int sum;

    printf("Enter first number: ");
    scanf("%d", &firstNumber);

    printf("Enter second number: ");
    scanf("%d", &secondNumber);

    sum = firstNumber + secondNumber;

    printf("Sum = %d\n", sum);
    return 0;
}`,
    output: `Example interaction:
Enter first number: 5
Enter second number: 10
Sum = 15`,
    notes: bullets(
      'printf() displays formatted output.',
      'scanf() reads formatted input.',
      'Include <stdio.h> to use standard input/output functions.',
      'Use the correct format specifier for the variable type.',
      "For common scalar variables, scanf() usually needs the variable's address using &.",
      'Check that input values match the expected type.',
    ),
    takeaways:
      'Students should understand how to receive user input and display program output. Remember: scanf() reads information, the program processes it, and printf() displays the result.',
  },
  {
    key: 'l8',
    parentKey: 'cbasics',
    kind: 'lesson',
    title: 'Basic Operators in C',
    minutes: 15,
    description:
      'Learn how operators perform calculations, comparisons, and logical operations in C. This lesson introduces arithmetic, relational, logical, assignment, increment, and decrement operators, along with basic operator precedence.',
    explanation: [
      section(
        'What is an Operator?',
        'An operator is a symbol that tells C to perform an operation on one or more values or variables. The values used by an operator are called operands.',
      ),
      section(
        'Arithmetic Operators',
        bullets(
          '+ addition.',
          '- subtraction.',
          '* multiplication.',
          '/ division.',
          '% remainder (modulus) for integer operands.',
        ),
      ),
      section(
        'Relational Operators',
        bullets(
          '== equal to.',
          '!= not equal to.',
          '> greater than.',
          '< less than.',
          '>= greater than or equal to.',
          '<= less than or equal to.',
        ),
      ),
      section(
        'Logical Operators',
        bullets(
          '&& logical AND: true when both conditions are true.',
          '|| logical OR: true when at least one condition is true.',
          "! logical NOT: reverses a condition's truth value.",
        ),
      ),
      section(
        'Assignment Operators',
        bullets(
          '= assigns a value.',
          '+= adds and assigns.',
          '-= subtracts and assigns.',
          '*= multiplies and assigns.',
          '/= divides and assigns.',
          '%= calculates remainder and assigns.',
        ),
      ),
      section(
        'Increment and Decrement',
        bullets(
          '++ increases a variable by one.',
          '-- decreases a variable by one.',
          'Prefix and postfix forms can differ in the value of the expression, even though both update the variable.',
        ),
      ),
      section(
        'Operator Precedence',
        'Operator precedence determines which operations are grouped first in an expression. Parentheses can be used to make the intended order clear. For example, (2 + 3) * 4 evaluates to 20.',
      ),
      diagram(
        'Operators take values or variables as operands and produce a result. Example: 5 + 3 → 8; 5 > 3 → true; (5 > 3) && (2 < 4) → true.',
      ),
    ].join('\n'),
    code: String.raw`#include <stdio.h>

int main() {
    int firstNumber = 10;
    int secondNumber = 3;

    printf("Addition: %d\n", firstNumber + secondNumber);
    printf("Subtraction: %d\n", firstNumber - secondNumber);
    printf("Multiplication: %d\n", firstNumber * secondNumber);
    printf("Division: %d\n", firstNumber / secondNumber);
    printf("Remainder: %d\n", firstNumber % secondNumber);

    return 0;
}`,
    output: `Addition: 13
Subtraction: 7
Multiplication: 30
Division: 3
Remainder: 1`,
    notes: bullets(
      'Operators perform actions on operands.',
      'Arithmetic operators perform calculations.',
      'Relational operators compare values and produce a truth value.',
      'Logical operators combine or reverse conditions.',
      'Assignment operators store or update values.',
      'Increment and decrement change a variable by one.',
      'Integer division discards the fractional part.',
      'Use parentheses to make expression order clear.',
    ),
    takeaways:
      'Students should identify common C operators and use them in simple expressions. Remember: arithmetic operators calculate, relational operators compare, logical operators combine conditions, and assignment operators update variables.',
  },
]
