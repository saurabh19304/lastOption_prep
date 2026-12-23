export type StudyTab = 'questions' | 'pyq' | 'syllabus' | 'revision'

export type BranchId = 'first-year' | 'cse' | 'it' | 'ec' | 'me'

export type SemesterId =
  | 'group-a'
  | 'group-b'
  | 'sem-3'
  | 'sem-4'
  | 'sem-5'
  | 'sem-6'
  | 'sem-7'
  | 'sem-8'

export interface Branch {
  id: BranchId
  label: string
  shortLabel: string
  semesters: SemesterId[]
}

export interface Semester {
  id: SemesterId
  label: string
  shortLabel: string
}

export interface StudyUnit {
  order: number
  title: string
  topics: string[]
  repeatPercentage: number
  estMinutes: number
}

export interface StudyQuestion {
  id: string
  unit: number
  question: string
  repeatCount: number
  marks: 7 | 14
  estMinutes: number
  appearances: string[]
  answerEnglish: string
  answerHinglish: string
  examTip: string
  youtubeRef?: string
}

export interface StudyPaper {
  session: string
  year: number
  pdfUrl?: string
}

export interface RevisionBlock {
  title: string
  bullets: string[]
  formula?: string
}

export interface StudySubject {
  code: string
  slug: string
  title: string
  branchId: BranchId
  semId: SemesterId
  paperCount: number
  repeatRate: number
  units: StudyUnit[]
  questions: StudyQuestion[]
  papers: StudyPaper[]
  revisionBlocks: RevisionBlock[]
}

export const BRANCHES: readonly Branch[] = [
  {
    id: 'first-year',
    label: '1st Year (Common)',
    shortLabel: '1st Yr',
    semesters: ['group-a', 'group-b'],
  },
  {
    id: 'cse',
    label: 'Computer Science (CSE)',
    shortLabel: 'CSE',
    semesters: ['sem-3', 'sem-4', 'sem-5', 'sem-6', 'sem-7', 'sem-8'],
  },
  {
    id: 'it',
    label: 'Information Tech (IT)',
    shortLabel: 'IT',
    semesters: ['sem-3', 'sem-4', 'sem-5', 'sem-6', 'sem-7', 'sem-8'],
  },
  {
    id: 'ec',
    label: 'Electronics (EC)',
    shortLabel: 'EC',
    semesters: ['sem-3', 'sem-4', 'sem-5', 'sem-6', 'sem-7', 'sem-8'],
  },
  {
    id: 'me',
    label: 'Mechanical (ME)',
    shortLabel: 'ME',
    semesters: ['sem-3', 'sem-4', 'sem-5', 'sem-6', 'sem-7', 'sem-8'],
  },
]

export const SEMESTERS: Record<SemesterId, Semester> = {
  'group-a': { id: 'group-a', label: 'Group A (Physics Cycle)', shortLabel: 'Grp A' },
  'group-b': { id: 'group-b', label: 'Group B (Chemistry Cycle)', shortLabel: 'Grp B' },
  'sem-3': { id: 'sem-3', label: 'Semester 3', shortLabel: 'Sem 3' },
  'sem-4': { id: 'sem-4', label: 'Semester 4', shortLabel: 'Sem 4' },
  'sem-5': { id: 'sem-5', label: 'Semester 5', shortLabel: 'Sem 5' },
  'sem-6': { id: 'sem-6', label: 'Semester 6', shortLabel: 'Sem 6' },
  'sem-7': { id: 'sem-7', label: 'Semester 7', shortLabel: 'Sem 7' },
  'sem-8': { id: 'sem-8', label: 'Semester 8', shortLabel: 'Sem 8' },
}

const STANDARD_PAPERS: StudyPaper[] = [
  { session: 'Dec', year: 2024 },
  { session: 'Jun', year: 2024 },
  { session: 'Dec', year: 2023 },
  { session: 'Jun', year: 2023 },
  { session: 'Dec', year: 2022 },
  { session: 'Jun', year: 2022 },
]

function makeStubSubject(
  code: string,
  title: string,
  branchId: BranchId,
  semId: SemesterId,
  paperCount = 8,
  repeatRate = 74,
): StudySubject {
  const slug = code.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  return {
    code,
    slug,
    title,
    branchId,
    semId,
    paperCount,
    repeatRate,
    units: [
      { order: 1, title: 'Foundations & Core Models', topics: ['Definitions', 'Architecture', 'Key properties'], repeatPercentage: 88, estMinutes: 45 },
      { order: 2, title: 'Primary Algorithms & Analysis', topics: ['Step-by-step derivations', 'Comparisons', 'Examples'], repeatPercentage: 80, estMinutes: 55 },
      { order: 3, title: 'Design Techniques', topics: ['Trade-offs', 'Case studies', 'Numerical problems'], repeatPercentage: 72, estMinutes: 50 },
      { order: 4, title: 'System Applications', topics: ['Protocols', 'Implementation notes', 'Edge cases'], repeatPercentage: 64, estMinutes: 40 },
      { order: 5, title: 'Advanced Topics & Trends', topics: ['Optimization', 'Security', 'Short notes'], repeatPercentage: 55, estMinutes: 35 },
    ],
    questions: [
      {
        id: `${slug}-q1`,
        unit: 1,
        question: `Explain the core architecture and principles of ${title} with a neat diagram.`,
        repeatCount: 6,
        marks: 14,
        estMinutes: 18,
        appearances: ['Dec 2024', 'Jun 2024', 'Dec 2023', 'Dec 2022'],
        answerEnglish: `Break ${title} into its core layers, state the responsibility of each component clearly, draw a labeled block diagram, and list 3–4 practical advantages.`,
        answerHinglish: `${title} ko layers mein tod kar likho, har block ka kaam ek line mein batao, clean diagram banao aur last mein 3–4 real-life benefits add karo.`,
        examTip: 'Always draw the labeled block diagram first — RGPV awards 4–5 marks straight for clarity.',
      },
      {
        id: `${slug}-q2`,
        unit: 2,
        question: `Compare the primary techniques studied in Unit 2 of ${title}.`,
        repeatCount: 5,
        marks: 7,
        estMinutes: 12,
        appearances: ['Jun 2024', 'Jun 2023', 'Dec 2022'],
        answerEnglish: 'Present a clean 5-row comparison table covering working principle, complexity/cost, pros, cons, and ideal use-case.',
        answerHinglish: 'Seedha 5-row comparison table bana do: principle, cost/complexity, pros, cons aur kab use karte hain.',
        examTip: 'Tabular answers score higher and take half the time to write in 3 hours.',
      },
    ],
    papers: STANDARD_PAPERS,
    revisionBlocks: [
      {
        title: `${code} Quick Sheet`,
        bullets: [
          'Revise Unit 1 & Unit 2 diagrams first (highest repeat probability).',
          'Practice at least one previous-year numerical per unit.',
          'Keep comparison tables ready for 7-mark questions.',
        ],
      },
    ],
  }
}

export const FULL_CSE_SUBJECTS: StudySubject[] = [
  {
    code: 'CS-701',
    slug: 'cs-701',
    title: 'Compiler Design',
    branchId: 'cse',
    semId: 'sem-7',
    paperCount: 10,
    repeatRate: 90,
    units: [
      { order: 1, title: 'Introduction & Lexical Analysis', topics: ['Phases of compiler', 'Tokens & lexemes', 'Regular expressions', 'DFA minimization'], repeatPercentage: 94, estMinutes: 45 },
      { order: 2, title: 'Syntax Analysis (Top-Down)', topics: ['CFG', 'Left recursion removal', 'FIRST & FOLLOW', 'LL(1) parsing table'], repeatPercentage: 88, estMinutes: 60 },
      { order: 3, title: 'Bottom-Up Parsing', topics: ['Shift-reduce parser', 'SLR(1)', 'CLR(1)', 'LALR(1) comparison'], repeatPercentage: 82, estMinutes: 65 },
      { order: 4, title: 'Syntax-Directed Translation', topics: ['S-attributed & L-attributed', 'Three-address code', 'Symbol table', 'Type checking'], repeatPercentage: 76, estMinutes: 50 },
      { order: 5, title: 'Code Generation & Optimization', topics: ['Basic blocks & DAG', 'Peephole optimization', 'Register allocation', 'Loop optimization'], repeatPercentage: 70, estMinutes: 45 },
    ],
    questions: [
      {
        id: 'cs701-q1',
        unit: 1,
        question: 'Explain the phases of a compiler with a neat diagram and show the output of each phase for position = initial + rate * 60.',
        repeatCount: 9,
        marks: 14,
        estMinutes: 20,
        appearances: ['Dec 2024', 'Jun 2024', 'Dec 2023', 'Jun 2023', 'Dec 2022', 'Jun 2022'],
        answerEnglish: 'A compiler transforms source code to target code in 6 sequential phases: Lexical Analysis, Syntax Analysis, Semantic Analysis, Intermediate Code Generation, Code Optimization, and Code Generation — all interacting with the Symbol Table and Error Handler.',
        answerHinglish: 'Compiler 6 step mein code convert karta hai: Lexical → Syntax → Semantic → Intermediate Code → Optimization → Target Code. Har step ke saath example `position = initial + rate * 60` trace karke dikhao.',
        examTip: 'Tracing the exact expression across every phase is guaranteed full marks on this 14-mark staple.',
      },
      {
        id: 'cs701-q2',
        unit: 2,
        question: 'Remove left recursion, compute FIRST and FOLLOW, and construct the LL(1) parsing table for the given grammar.',
        repeatCount: 8,
        marks: 14,
        estMinutes: 22,
        appearances: ['Dec 2024', 'Dec 2023', 'Jun 2023', 'Dec 2022'],
        answerEnglish: 'Eliminate immediate left recursion using A → αA′ / ε rules. Compute FIRST sets bottom-up, FOLLOW sets starting with $ in S, then fill M[A, a] entries. Conflict-free cells confirm LL(1).',
        answerHinglish: 'Pehle left recursion hatao, fir FIRST aur FOLLOW nikaalo, aur table M[A, a] bhar do. Agar ek cell mein 2 entries aa jayein to grammar LL(1) nahi hai.',
        examTip: 'Always double-check ε transitions in FIRST/FOLLOW before filling the table.',
      },
      {
        id: 'cs701-q3',
        unit: 3,
        question: 'Differentiate between SLR(1), CLR(1), and LALR(1) parsers in terms of power, states, and conflict handling.',
        repeatCount: 7,
        marks: 7,
        estMinutes: 12,
        appearances: ['Jun 2024', 'Dec 2023', 'Jun 2022'],
        answerEnglish: 'Power hierarchy: SLR(1) < LALR(1) < CLR(1). SLR uses FOLLOW sets, CLR uses per-item lookaheads (most states), and LALR merges CLR cores with identical LR(0) items to save table space.',
        answerHinglish: 'Simple rule: SLR < LALR < CLR. CLR sabse powerful hai par table badi hoti hai; LALR similar states merge karke space bachata hai.',
        examTip: 'Write the table with 5 clear criteria: Item type, Number of states, Conflicts, Cost, Power.',
      },
      {
        id: 'cs701-q4',
        unit: 5,
        question: 'Describe peephole optimization techniques with suitable examples.',
        repeatCount: 6,
        marks: 7,
        estMinutes: 10,
        appearances: ['Dec 2024', 'Jun 2023', 'Dec 2022'],
        answerEnglish: 'Peephole optimization inspects a small sliding window of target instructions to apply redundant load/store elimination, unreachable code removal, flow-of-control jumps, algebraic simplification, and strength reduction.',
        answerHinglish: 'Chhote window mein target code dekh kar redundant instructions, dead code, unnecessary jumps aur heavy ops (x*2 → x+x) hata dete hain.',
        examTip: 'Show 1 before/after assembly snippet for each technique.',
      },
    ],
    papers: STANDARD_PAPERS,
    revisionBlocks: [
      {
        title: 'LL(1) & Left Recursion Rules',
        bullets: [
          'A → Aα | β becomes A → βA′ and A′ → αA′ | ε.',
          'Check every M[A, t] cell for duplicate entries.',
        ],
        formula: 'Power: LR(0) < SLR(1) < LALR(1) < CLR(1)',
      },
      {
        title: 'Optimization Cheat Sheet',
        bullets: [
          'Strength reduction: replace x * 2 with x << 1 or x + x.',
          'Constant folding: evaluate 3 * 4 at compile time.',
          'DAG removes common subexpressions inside basic blocks.',
        ],
      },
    ],
  },
  {
    code: 'CS-702',
    slug: 'cs-702',
    title: 'Distributed Systems',
    branchId: 'cse',
    semId: 'sem-7',
    paperCount: 9,
    repeatRate: 89,
    units: [
      { order: 1, title: 'Foundations & Models', topics: ['Goals of DS', 'Transparency types', 'Architectural models', 'Middleware'], repeatPercentage: 86, estMinutes: 40 },
      { order: 2, title: 'Communication & RPC', topics: ['RPC architecture', 'Message-oriented comm', 'Multicasting', 'Streams'], repeatPercentage: 84, estMinutes: 45 },
      { order: 3, title: 'Synchronization & Clocks', topics: ['Cristian & Berkeley', 'Lamport logical clocks', 'Vector clocks', 'Election algorithms'], repeatPercentage: 92, estMinutes: 55 },
      { order: 4, title: 'Consistency & Replication', topics: ['Data-centric models', 'CAP theorem', 'Two-phase commit', 'Paxos overview'], repeatPercentage: 78, estMinutes: 50 },
      { order: 5, title: 'Fault Tolerance & Security', topics: ['Failure models', 'Checkpointing', 'Byzantine agreement', 'DFS security'], repeatPercentage: 72, estMinutes: 45 },
    ],
    questions: [
      {
        id: 'cs702-q1',
        unit: 3,
        question: 'Explain Lamport logical clocks and vector timestamps with a neat space-time diagram.',
        repeatCount: 8,
        marks: 14,
        estMinutes: 18,
        appearances: ['Dec 2024', 'Jun 2024', 'Dec 2023', 'Jun 2023', 'Dec 2022'],
        answerEnglish: 'Lamport clocks order events using the happened-before relation (a → b ⇒ C(a) < C(b)). Vector clocks extend this to a vector of size N so concurrent events can be accurately distinguished.',
        answerHinglish: 'Physical clock drift hoti hai, isliye Lamport logical clock happened-before (a → b) use karta hai. Vector clock mein har process ka array hota hai jo exact concurrency pakad leta hai.',
        examTip: 'Draw 3 horizontal process timelines (P1, P2, P3) with diagonal message arrows and clock values.',
      },
      {
        id: 'cs702-q2',
        unit: 3,
        question: 'Compare Bully and Ring coordinator election algorithms.',
        repeatCount: 7,
        marks: 7,
        estMinutes: 12,
        appearances: ['Dec 2024', 'Dec 2023', 'Jun 2022'],
        answerEnglish: 'Bully elects the highest-ID live process via broadcast ELECTION/OK messages (O(n²) worst case). Ring passes an active list around a logical ring in O(n) messages.',
        answerHinglish: 'Bully mein sabse bada ID jeetta hai (messages zyada). Ring mein ek logical circle mein active ID list ghoomti hai aur max ID coordinator ban jaata hai.',
        examTip: 'Mention message complexity explicitly for full marks.',
      },
      {
        id: 'cs702-q3',
        unit: 4,
        question: 'Explain the Two-Phase Commit (2PC) protocol and its blocking problem.',
        repeatCount: 6,
        marks: 7,
        estMinutes: 11,
        appearances: ['Jun 2024', 'Jun 2023', 'Dec 2022'],
        answerEnglish: 'Phase 1 (Voting): coordinator sends VOTE_REQUEST, cohorts reply VOTE_COMMIT/ABORT. Phase 2 (Decision): coordinator sends GLOBAL_COMMIT/ABORT. If the coordinator crashes after voting, cohorts block holding locks.',
        answerHinglish: '2PC mein 2 step hote hain: Vote maango, fir Commit/Abort bhejo. Problem ye hai ki coordinator crash hua to baaki nodes wait karte hue block ho jaate hain.',
        examTip: 'Draw the coordinator ↔ cohort state flow to score effortlessly.',
      },
    ],
    papers: STANDARD_PAPERS,
    revisionBlocks: [
      {
        title: 'Clock Synchronization Formulas',
        bullets: [
          'Cristian: C_new = T_server + RTT / 2.',
          'Lamport rule: C(b) = max(C_local, C_msg) + 1.',
        ],
        formula: 'a → b ⇒ C(a) < C(b)',
      },
    ],
  },
  {
    code: 'CS-703',
    slug: 'cs-703',
    title: 'Software Engineering',
    branchId: 'cse',
    semId: 'sem-7',
    paperCount: 10,
    repeatRate: 78,
    units: [
      { order: 1, title: 'Process Models & Agile', topics: ['Waterfall', 'Spiral', 'Scrum', 'XP'], repeatPercentage: 86, estMinutes: 40 },
      { order: 2, title: 'Requirements & SRS', topics: ['Functional vs Non-functional', 'SRS template', 'DFD & ER', 'Elicitation'], repeatPercentage: 80, estMinutes: 45 },
      { order: 3, title: 'Software Design & Architecture', topics: ['Cohesion & Coupling', 'MVC', 'UML diagrams', 'Modularity'], repeatPercentage: 84, estMinutes: 50 },
      { order: 4, title: 'Testing & QA', topics: ['Black-box vs White-box', 'Cyclomatic complexity', 'Unit/Integration testing', 'Regression'], repeatPercentage: 90, estMinutes: 50 },
      { order: 5, title: 'Project Management & Maintenance', topics: ['COCOMO model', 'Risk management', 'Maintenance types', 'SCM'], repeatPercentage: 76, estMinutes: 45 },
    ],
    questions: [
      {
        id: 'cs703-q1',
        unit: 4,
        question: 'Differentiate between Black-Box and White-Box testing and explain Cyclomatic Complexity with an example.',
        repeatCount: 7,
        marks: 14,
        estMinutes: 18,
        appearances: ['Dec 2024', 'Jun 2024', 'Dec 2023', 'Dec 2022'],
        answerEnglish: 'Black-box tests behavior against specs without viewing code (boundary value, equivalence partitioning). White-box inspects control flow paths. Cyclomatic complexity V(G) = E − N + 2P counts independent paths.',
        answerHinglish: 'Black-box mein sirf input/output dekhte hain; White-box mein code ke paths. Cyclomatic Complexity V(G) = E − N + 2P batata hai kitne minimum test cases chahiye.',
        examTip: 'Always solve a tiny 5-node CFG right after defining V(G).',
      },
      {
        id: 'cs703-q2',
        unit: 3,
        question: 'Explain Cohesion and Coupling. Why is high cohesion and low coupling preferred?',
        repeatCount: 6,
        marks: 7,
        estMinutes: 10,
        appearances: ['Jun 2024', 'Jun 2023', 'Jun 2022'],
        answerEnglish: 'Cohesion measures how focused a single module is; coupling measures inter-module dependency. High cohesion + low coupling improves maintainability, reuse, and defect isolation.',
        answerHinglish: 'Cohesion matlab ek module apne kaam pe kitna focused hai; Coupling matlab modules ek dusre pe kitna dependent hain. Best design = High Cohesion, Low Coupling.',
        examTip: 'List types from worst to best (Coincidental → Functional).',
      },
    ],
    papers: STANDARD_PAPERS,
    revisionBlocks: [
      {
        title: 'Must-Know SE Formulas',
        bullets: [
          'Cyclomatic Complexity: V(G) = E − N + 2P = Predicate nodes + 1.',
          'COCOMO Basic Effort: E = a × (KLOC)^b.',
        ],
        formula: 'V(G) = E − N + 2P',
      },
    ],
  },
  {
    code: 'CS-704',
    slug: 'cs-704',
    title: 'Operating Systems',
    branchId: 'cse',
    semId: 'sem-7',
    paperCount: 9,
    repeatRate: 89,
    units: [
      { order: 1, title: 'OS Structure & Processes', topics: ['Kernel modes', 'System calls', 'PCB', 'Threads'], repeatPercentage: 84, estMinutes: 40 },
      { order: 2, title: 'CPU Scheduling', topics: ['FCFS', 'SJF/SRTF', 'Round Robin', 'Multilevel queues'], repeatPercentage: 92, estMinutes: 55 },
      { order: 3, title: 'Process Synchronization & Deadlocks', topics: ['Semaphores', 'Producer-Consumer', 'Banker’s algorithm', 'Coffman conditions'], repeatPercentage: 94, estMinutes: 60 },
      { order: 4, title: 'Memory Management', topics: ['Paging', 'Segmentation', 'Page replacement (LRU/FIFO/Optimal)', 'Thrashing'], repeatPercentage: 88, estMinutes: 55 },
      { order: 5, title: 'File Systems & Disk Scheduling', topics: ['Inodes', 'Allocation methods', 'SCAN/C-SCAN/LOOK', 'RAID'], repeatPercentage: 76, estMinutes: 45 },
    ],
    questions: [
      {
        id: 'cs704-q1',
        unit: 3,
        question: 'Explain Banker’s Algorithm for deadlock avoidance and solve a safe-sequence numerical.',
        repeatCount: 8,
        marks: 14,
        estMinutes: 20,
        appearances: ['Dec 2024', 'Jun 2024', 'Dec 2023', 'Jun 2023', 'Dec 2022'],
        answerEnglish: 'Banker’s Algorithm checks whether granting a resource request leaves the system in a safe state by computing Need = Max − Allocation and finding a sequence where every process completes.',
        answerHinglish: 'Pehle Need = Max − Allocation matrix nikaalo. Fir ek-ek process check karo jiski Need ≤ Available ho — uske khatam hone pe Available += Allocation karte jao.',
        examTip: 'Always write the Need matrix cleanly before checking processes.',
      },
      {
        id: 'cs704-q2',
        unit: 4,
        question: 'Compare FIFO, LRU, and Optimal page replacement algorithms with a reference string.',
        repeatCount: 7,
        marks: 7,
        estMinutes: 14,
        appearances: ['Dec 2024', 'Dec 2023', 'Jun 2022'],
        answerEnglish: 'FIFO evicts the oldest page (suffers Belady’s anomaly). LRU evicts the least recently used page (good practical approximation). Optimal evicts the page used farthest in the future (theoretical benchmark).',
        answerHinglish: 'FIFO mein sabse purana page nikalo (Belady’s anomaly ho sakti hai). LRU mein sabse der se use nahi hua woh nikalo. Optimal best hai par future chahiye.',
        examTip: 'Count page hits and page faults clearly at the bottom of each frame grid.',
      },
    ],
    papers: STANDARD_PAPERS,
    revisionBlocks: [
      {
        title: 'OS Quick Formulas',
        bullets: [
          'Need[i] = Max[i] − Allocation[i].',
          'Turnaround Time = Completion Time − Arrival Time.',
          'Waiting Time = Turnaround Time − Burst Time.',
        ],
        formula: 'TAT = CT − AT  |  WT = TAT − BT',
      },
    ],
  },
]

const STUB_SUBJECTS: StudySubject[] = [
  makeStubSubject('BT-101', 'Engineering Chemistry', 'first-year', 'group-b'),
  makeStubSubject('BT-102', 'Mathematics I', 'first-year', 'group-a'),
  makeStubSubject('BT-103', 'English for Communication', 'first-year', 'group-b'),
  makeStubSubject('BT-201', 'Engineering Physics', 'first-year', 'group-a'),
  makeStubSubject('BT-205', 'Basic Computer Engineering', 'first-year', 'group-a'),
  makeStubSubject('CS-302', 'Discrete Structure', 'cse', 'sem-3'),
  makeStubSubject('CS-303', 'Data Structure', 'cse', 'sem-3', 10, 91),
  makeStubSubject('CS-402', 'Analysis & Design of Algorithm', 'cse', 'sem-4', 10, 88),
  makeStubSubject('CS-405', 'Operating Systems', 'cse', 'sem-4', 9, 86),
  makeStubSubject('CS-501', 'Theory of Computation', 'cse', 'sem-5', 10, 87),
  makeStubSubject('CS-502', 'Database Management Systems', 'cse', 'sem-5', 10, 90),
  makeStubSubject('CS-601', 'Machine Learning', 'cse', 'sem-6', 8, 82),
  makeStubSubject('CS-602', 'Computer Networks', 'cse', 'sem-6', 10, 85),
  makeStubSubject('CS-801', 'Internet of Things', 'cse', 'sem-8', 6, 72),
  makeStubSubject('IT-302', 'Discrete Structure', 'it', 'sem-3'),
  makeStubSubject('IT-403', 'Software Engineering', 'it', 'sem-4'),
  makeStubSubject('IT-502', 'Database Management Systems', 'it', 'sem-5'),
  makeStubSubject('IT-602', 'Computer Networks', 'it', 'sem-6'),
  makeStubSubject('IT-701', 'Data Mining', 'it', 'sem-7'),
  makeStubSubject('IT-801', 'Information Security', 'it', 'sem-8'),
  makeStubSubject('EC-302', 'Electronic Measurements', 'ec', 'sem-3'),
  makeStubSubject('EC-402', 'Signals & Systems', 'ec', 'sem-4'),
  makeStubSubject('EC-501', 'Microprocessor & Microcontrollers', 'ec', 'sem-5'),
  makeStubSubject('EC-601', 'Digital Signal Processing', 'ec', 'sem-6'),
  makeStubSubject('EC-701', 'VLSI Designs', 'ec', 'sem-7'),
  makeStubSubject('EC-801', 'Optical Communication', 'ec', 'sem-8'),
  makeStubSubject('ME-302', 'Thermodynamics', 'me', 'sem-3'),
  makeStubSubject('ME-403', 'Theory of Machines', 'me', 'sem-4'),
  makeStubSubject('ME-501', 'Internal Combustion Engines', 'me', 'sem-5'),
  makeStubSubject('ME-601', 'Thermal Engineering', 'me', 'sem-6'),
  makeStubSubject('ME-701', 'Mechanical Vibration', 'me', 'sem-7'),
  makeStubSubject('ME-801', 'Automobile Engineering', 'me', 'sem-8'),
]

export const STUDY_SUBJECTS: readonly StudySubject[] = [
  ...FULL_CSE_SUBJECTS,
  ...STUB_SUBJECTS,
]

export function getSubjectsFor(branchId: BranchId, semId: SemesterId): StudySubject[] {
  return STUDY_SUBJECTS.filter((s) => s.branchId === branchId && s.semId === semId)
}

export function getSubjectBySlug(slug: string): StudySubject | undefined {
  const normalized = slug.trim().toLowerCase()
  return STUDY_SUBJECTS.find(
    (s) => s.slug === normalized || s.code.toLowerCase() === normalized,
  )
}
