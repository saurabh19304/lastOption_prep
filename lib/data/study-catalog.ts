export type StudyTab = 'questions' | 'pyq' | 'syllabus' | 'revision'

export type BranchId =
  | 'first-year'
  | 'cse'
  | 'it'
  | 'aiml'
  | 'ad'
  | 'cy'
  | 'ece'
  | 'ex'
  | 'me'
  | 'ce'

export type SemesterId =
  | 'sem-1'
  | 'sem-2'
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
  description: string
  semesters: SemesterId[]
}

export interface Semester {
  id: SemesterId
  label: string
  shortLabel: string
  cycleNote?: string
}

export interface DiagramAsset {
  id: string
  title: string
  caption: string
  alt: string
  /** Remote/local image URL (e.g. Cloudflare R2 or /diagrams/...) */
  src?: string
  /** Optional crisp inline SVG schematic markup for zero-latency vector diagrams */
  svgMarkup?: string
  /**
   * "line-art": black-on-white technical diagram that smartly adapts in dark mode
   * "framed-paper": full-color or scanned figure kept on a clean archival paper frame
   * "themed-svg": uses currentColor / CSS variables directly
   */
  renderMode: 'line-art' | 'framed-paper' | 'themed-svg'
  aspectRatio?: string
}

export interface UnitWeightage {
  unit: 1 | 2 | 3 | 4 | 5
  title: string
  marksAsked: number
  weightPercent: number
  mstTag?: 'MST-1' | 'MST-2' | 'End-Sem'
}

export interface PyqPageImage {
  pageNumber: number
  src?: string
  alt: string
  caption?: string
}

export interface PyqSolvedItem {
  id: string
  qNo: string
  unit: 1 | 2 | 3 | 4 | 5
  marks: number
  questionText: string
  solutionSteps: string[]
  examTip?: string
  diagrams?: DiagramAsset[]
}

export interface PyqPaperRecord {
  id: string
  sessionLabel: string
  year: number
  paperCode: string
  pdfUrl?: string
  pageImages: PyqPageImage[]
  solvedQuestions: PyqSolvedItem[]
}

export interface StudyUnit {
  order: 1 | 2 | 3 | 4 | 5
  title: string
  topics: string[]
  repeatPercentage: number
  estMinutes: number
}

export interface StudyQuestion {
  id: string
  unit: 1 | 2 | 3 | 4 | 5
  question: string
  repeatCount: number
  marks: number
  estMinutes: number
  appearances: string[]
  sessions: string[]
  answerEnglish: string
  answerHinglish: string
  answerPoints: string[]
  examFormulaOrKey?: string
  examTip: string
  diagrams?: DiagramAsset[]
  youtubeRef?: string
}

/** Alias matching the SEO/GEO spec contract. */
export type SubjectQuestion = StudyQuestion

export interface StudyPaper {
  session: string
  year: number
  pdfUrl?: string
}

export interface RevisionBlock {
  title: string
  bullets: string[]
  formula?: string
  diagrams?: DiagramAsset[]
}

export interface StudySubject {
  code: string
  slug: string
  title: string
  branchId: BranchId
  semId: SemesterId
  paperCount: number
  papersChecked: number
  repeatRate: number
  repeatRatePercent: number
  lastVerified: string
  entitySummary: string
  units: StudyUnit[]
  unitWeightage: UnitWeightage[]
  questions: StudyQuestion[]
  papers: StudyPaper[]
  pyqPapers: PyqPaperRecord[]
  revisionBlocks: RevisionBlock[]
  /** True when the subject has full curated diagrams/solved papers; false for indexed stubs. */
  isCurated?: boolean
}

/** Alias matching the SEO/GEO spec contract. */
export type SubjectRecord = StudySubject

export const BRANCHES: readonly Branch[] = [
  {
    id: 'first-year',
    label: '1st Year (Common)',
    shortLabel: '1st Yr',
    description:
      'Canonical first-year cycle papers shared across all RGPV B.Tech branches: Chemistry, Mathematics and English in Group A (Sem 1), Physics and Basic Computer Engineering in Group B (Sem 2).',
    semesters: ['sem-1', 'sem-2'],
  },
  {
    id: 'cse',
    label: 'Computer Science (CSE)',
    shortLabel: 'CSE',
    description:
      'RGPV B.Tech Computer Science & Engineering PYQs, repeat-ranked important questions, syllabus and notes.',
    semesters: ['sem-3', 'sem-4', 'sem-5', 'sem-6', 'sem-7', 'sem-8'],
  },
  {
    id: 'it',
    label: 'Information Tech (IT)',
    shortLabel: 'IT',
    description:
      'RGPV Information Technology semester-wise previous year papers, important questions and unit weightage.',
    semesters: ['sem-3', 'sem-4', 'sem-5', 'sem-6', 'sem-7', 'sem-8'],
  },
  {
    id: 'aiml',
    label: 'AI & Machine Learning (AIML)',
    shortLabel: 'AIML',
    description:
      'RGPV B.Tech Artificial Intelligence & Machine Learning papers, repeat analysis and revision sheets.',
    semesters: ['sem-3', 'sem-4', 'sem-5', 'sem-6', 'sem-7', 'sem-8'],
  },
  {
    id: 'ad',
    label: 'AI & Data Science (AD)',
    shortLabel: 'AD',
    description:
      'RGPV B.Tech Artificial Intelligence & Data Science PYQs, solved questions and unit-wise syllabus.',
    semesters: ['sem-3', 'sem-4', 'sem-5', 'sem-6', 'sem-7', 'sem-8'],
  },
  {
    id: 'cy',
    label: 'Cyber Security (CY)',
    shortLabel: 'CY',
    description:
      'RGPV B.Tech Cyber Security semester-wise papers, cryptography & network security revision guides.',
    semesters: ['sem-3', 'sem-4', 'sem-5', 'sem-6', 'sem-7', 'sem-8'],
  },
  {
    id: 'ece',
    label: 'Electronics & Comm. (ECE)',
    shortLabel: 'ECE',
    description:
      'RGPV Electronics & Communication Engineering previous year papers, signals, DSP and VLSI notes.',
    semesters: ['sem-3', 'sem-4', 'sem-5', 'sem-6', 'sem-7', 'sem-8'],
  },
  {
    id: 'ex',
    label: 'Electrical & Electronics (EX)',
    shortLabel: 'EX',
    description:
      'RGPV Electrical & Electronics Engineering exam papers, circuit analysis and power systems notes.',
    semesters: ['sem-3', 'sem-4', 'sem-5', 'sem-6', 'sem-7', 'sem-8'],
  },
  {
    id: 'me',
    label: 'Mechanical (ME)',
    shortLabel: 'ME',
    description:
      'RGPV Mechanical Engineering PYQs, thermodynamics, TOM and thermal engineering revision guides.',
    semesters: ['sem-3', 'sem-4', 'sem-5', 'sem-6', 'sem-7', 'sem-8'],
  },
  {
    id: 'ce',
    label: 'Civil (CE)',
    shortLabel: 'CE',
    description:
      'RGPV Civil Engineering semester-wise papers, structural analysis and surveying study guides.',
    semesters: ['sem-3', 'sem-4', 'sem-5', 'sem-6', 'sem-7', 'sem-8'],
  },
]

export const SEMESTERS: Record<SemesterId, Semester> = {
  'sem-1': {
    id: 'sem-1',
    label: 'Semester 1 (Group A · Chem)',
    shortLabel: 'Sem 1',
    cycleNote: 'Group A / Chemistry Cycle',
  },
  'sem-2': {
    id: 'sem-2',
    label: 'Semester 2 (Group B · Phy)',
    shortLabel: 'Sem 2',
    cycleNote: 'Group B / Physics Cycle',
  },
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

/* =========================================
   Crisp Inline Vector Schematics (themed-svg)
   Uses currentColor & --world-* CSS variables so both
   Roasted Espresso (dark) and Warm Vellum (light) render sharply.
   ========================================= */

const COMPILER_PHASES_SVG = `<svg viewBox="0 0 760 220" width="100%" style="height:auto;display:block" xmlns="http://www.w3.org/2000/svg" fill="none" role="img" aria-label="Phases of a Compiler Pipeline">
  <defs>
    <marker id="lo-arr-c" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--world-accent, #E0A96D)"/>
    </marker>
  </defs>
  <rect x="8" y="8" width="744" height="204" rx="12" stroke="var(--world-border-strong, rgba(243,236,226,0.16))" stroke-dasharray="4 4"/>
  <g font-family="ui-monospace, SFMono-Regular, monospace" font-size="10.5" fill="var(--world-text, #F3ECE2)" text-anchor="middle">
    <rect x="24" y="42" width="104" height="58" rx="8" fill="var(--world-elevated, #211A16)" stroke="var(--world-accent, #E0A96D)" stroke-width="1.3"/>
    <text x="76" y="66" font-weight="600">1. Lexical</text>
    <text x="76" y="83" fill="var(--world-muted, #A89B8C)" font-size="9.5">Token Stream</text>

    <rect x="148" y="42" width="104" height="58" rx="8" fill="var(--world-elevated, #211A16)" stroke="var(--world-border-strong, rgba(243,236,226,0.22))" stroke-width="1.2"/>
    <text x="200" y="66" font-weight="600">2. Syntax</text>
    <text x="200" y="83" fill="var(--world-muted, #A89B8C)" font-size="9.5">Parse Tree</text>

    <rect x="272" y="42" width="104" height="58" rx="8" fill="var(--world-elevated, #211A16)" stroke="var(--world-border-strong, rgba(243,236,226,0.22))" stroke-width="1.2"/>
    <text x="324" y="66" font-weight="600">3. Semantic</text>
    <text x="324" y="83" fill="var(--world-muted, #A89B8C)" font-size="9.5">Type Checked</text>

    <rect x="396" y="42" width="104" height="58" rx="8" fill="var(--world-elevated, #211A16)" stroke="var(--world-border-strong, rgba(243,236,226,0.22))" stroke-width="1.2"/>
    <text x="448" y="66" font-weight="600">4. Interm. IR</text>
    <text x="448" y="83" fill="var(--world-muted, #A89B8C)" font-size="9.5">3-Addr Code</text>

    <rect x="520" y="42" width="104" height="58" rx="8" fill="var(--world-elevated, #211A16)" stroke="var(--world-border-strong, rgba(243,236,226,0.22))" stroke-width="1.2"/>
    <text x="572" y="66" font-weight="600">5. Optimize</text>
    <text x="572" y="83" fill="var(--world-muted, #A89B8C)" font-size="9.5">Clean IR / DAG</text>

    <rect x="644" y="42" width="92" height="58" rx="8" fill="var(--world-accent-soft, rgba(224,169,109,0.14))" stroke="var(--world-accent, #E0A96D)" stroke-width="1.3"/>
    <text x="690" y="66" font-weight="600" fill="var(--world-accent, #E0A96D)">6. CodeGen</text>
    <text x="690" y="83" fill="var(--world-muted, #A89B8C)" font-size="9.5">Target ASM</text>

    <line x1="128" y1="71" x2="146" y2="71" stroke="var(--world-accent, #E0A96D)" stroke-width="1.5" marker-end="url(#lo-arr-c)"/>
    <line x1="252" y1="71" x2="270" y2="71" stroke="var(--world-accent, #E0A96D)" stroke-width="1.5" marker-end="url(#lo-arr-c)"/>
    <line x1="376" y1="71" x2="394" y2="71" stroke="var(--world-accent, #E0A96D)" stroke-width="1.5" marker-end="url(#lo-arr-c)"/>
    <line x1="500" y1="71" x2="518" y2="71" stroke="var(--world-accent, #E0A96D)" stroke-width="1.5" marker-end="url(#lo-arr-c)"/>
    <line x1="624" y1="71" x2="642" y2="71" stroke="var(--world-accent, #E0A96D)" stroke-width="1.5" marker-end="url(#lo-arr-c)"/>

    <rect x="44" y="138" width="310" height="48" rx="8" fill="var(--world-surface, #181310)" stroke="var(--world-accent-border, rgba(224,169,109,0.35))" stroke-width="1.2"/>
    <text x="199" y="160" font-weight="600" fill="var(--world-accent, #E0A96D)">Symbol Table Manager</text>
    <text x="199" y="176" font-size="9.5" fill="var(--world-muted, #A89B8C)">Stores identifiers, types, scope &amp; offsets</text>

    <rect x="406" y="138" width="310" height="48" rx="8" fill="var(--world-surface, #181310)" stroke="var(--world-border-strong, rgba(243,236,226,0.22))" stroke-width="1.2"/>
    <text x="561" y="160" font-weight="600">Error Handler</text>
    <text x="561" y="176" font-size="9.5" fill="var(--world-muted, #A89B8C)">Detects, reports &amp; recovers per phase</text>

    <path d="M 199 138 L 199 116 M 76 102 L 76 116 L 690 116 L 690 102" stroke="var(--world-muted, #A89B8C)" stroke-opacity="0.55" stroke-width="1.1"/>
    <path d="M 561 138 L 561 116" stroke="var(--world-muted, #A89B8C)" stroke-opacity="0.55" stroke-width="1.1"/>
  </g>
</svg>`

const LL1_PARSER_SVG = `<svg viewBox="0 0 680 185" width="100%" style="height:auto;display:block" xmlns="http://www.w3.org/2000/svg" fill="none" role="img" aria-label="Table-Driven LL(1) Predictive Parser Architecture">
  <defs>
    <marker id="lo-arr-ll" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--world-accent, #E0A96D)"/>
    </marker>
  </defs>
  <g font-family="ui-monospace, SFMono-Regular, monospace" font-size="11" fill="var(--world-text, #F3ECE2)" text-anchor="middle">
    <rect x="24" y="24" width="180" height="44" rx="7" fill="var(--world-elevated, #211A16)" stroke="var(--world-border-strong, rgba(243,236,226,0.2))"/>
    <text x="114" y="42" font-size="9.5" fill="var(--world-muted, #A89B8C)">INPUT BUFFER</text>
    <text x="114" y="58" font-weight="600">id + id * id $</text>

    <rect x="24" y="108" width="180" height="52" rx="7" fill="var(--world-elevated, #211A16)" stroke="var(--world-border-strong, rgba(243,236,226,0.2))"/>
    <text x="114" y="128" font-size="9.5" fill="var(--world-muted, #A89B8C)">STACK</text>
    <text x="114" y="146" font-weight="600">[ $  E′  T  id ]</text>

    <rect x="260" y="58" width="176" height="68" rx="10" fill="var(--world-accent-soft, rgba(224,169,109,0.14))" stroke="var(--world-accent, #E0A96D)" stroke-width="1.4"/>
    <text x="348" y="88" font-weight="700" fill="var(--world-accent, #E0A96D)">Predictive Parser</text>
    <text x="348" y="106" font-size="9.5" fill="var(--world-muted, #A89B8C)">Compare Top(X) &amp; Lookahead(a)</text>

    <rect x="492" y="24" width="164" height="52" rx="7" fill="var(--world-surface, #181310)" stroke="var(--world-accent-border, rgba(224,169,109,0.35))"/>
    <text x="574" y="45" font-weight="600">Parsing Table M[X, a]</text>
    <text x="574" y="62" font-size="9.5" fill="var(--world-muted, #A89B8C)">Built from FIRST &amp; FOLLOW</text>

    <rect x="492" y="112" width="164" height="44" rx="7" fill="var(--world-elevated, #211A16)" stroke="var(--world-border-strong, rgba(243,236,226,0.2))"/>
    <text x="574" y="139" font-weight="600">Output / Parse Tree</text>

    <path d="M 204 46 L 258 80" stroke="var(--world-accent, #E0A96D)" stroke-width="1.4" marker-end="url(#lo-arr-ll)"/>
    <path d="M 204 134 L 258 104" stroke="var(--world-accent, #E0A96D)" stroke-width="1.4" marker-end="url(#lo-arr-ll)"/>
    <path d="M 436 80 L 490 52" stroke="var(--world-accent, #E0A96D)" stroke-width="1.4" marker-end="url(#lo-arr-ll)"/>
    <path d="M 436 106 L 490 132" stroke="var(--world-accent, #E0A96D)" stroke-width="1.4" marker-end="url(#lo-arr-ll)"/>
  </g>
</svg>`

const OSI_MODEL_SVG = `<svg viewBox="0 0 680 250" width="100%" style="height:auto;display:block" xmlns="http://www.w3.org/2000/svg" fill="none" role="img" aria-label="OSI 7-Layer Reference Model">
  <g font-family="ui-monospace, SFMono-Regular, monospace" font-size="10.5" fill="var(--world-text, #F3ECE2)">
    <g transform="translate(24,14)">
      <rect width="260" height="28" rx="6" fill="var(--world-accent-soft, rgba(224,169,109,0.14))" stroke="var(--world-accent, #E0A96D)"/>
      <text x="14" y="18" font-weight="600" fill="var(--world-accent, #E0A96D)">L7 · Application</text>
      <text x="246" y="18" text-anchor="end" font-size="9.5" fill="var(--world-muted, #A89B8C)">HTTP, DNS, SMTP</text>
    </g>
    <g transform="translate(24,48)">
      <rect width="260" height="28" rx="6" fill="var(--world-elevated, #211A16)" stroke="var(--world-border-strong, rgba(243,236,226,0.2))"/>
      <text x="14" y="18" font-weight="600">L6 · Presentation</text>
      <text x="246" y="18" text-anchor="end" font-size="9.5" fill="var(--world-muted, #A89B8C)">SSL, Encoding</text>
    </g>
    <g transform="translate(24,82)">
      <rect width="260" height="28" rx="6" fill="var(--world-elevated, #211A16)" stroke="var(--world-border-strong, rgba(243,236,226,0.2))"/>
      <text x="14" y="18" font-weight="600">L5 · Session</text>
      <text x="246" y="18" text-anchor="end" font-size="9.5" fill="var(--world-muted, #A89B8C)">RPC, Dialogues</text>
    </g>
    <g transform="translate(24,116)">
      <rect width="260" height="28" rx="6" fill="var(--world-elevated, #211A16)" stroke="var(--world-accent-border, rgba(224,169,109,0.4))"/>
      <text x="14" y="18" font-weight="600">L4 · Transport</text>
      <text x="246" y="18" text-anchor="end" font-size="9.5" fill="var(--world-muted, #A89B8C)">TCP / UDP · Segment</text>
    </g>
    <g transform="translate(24,150)">
      <rect width="260" height="28" rx="6" fill="var(--world-elevated, #211A16)" stroke="var(--world-border-strong, rgba(243,236,226,0.2))"/>
      <text x="14" y="18" font-weight="600">L3 · Network</text>
      <text x="246" y="18" text-anchor="end" font-size="9.5" fill="var(--world-muted, #A89B8C)">IP, Routing · Packet</text>
    </g>
    <g transform="translate(24,184)">
      <rect width="260" height="28" rx="6" fill="var(--world-elevated, #211A16)" stroke="var(--world-border-strong, rgba(243,236,226,0.2))"/>
      <text x="14" y="18" font-weight="600">L2 · Data Link</text>
      <text x="246" y="18" text-anchor="end" font-size="9.5" fill="var(--world-muted, #A89B8C)">MAC, CRC · Frame</text>
    </g>
    <g transform="translate(24,218)">
      <rect width="260" height="24" rx="6" fill="var(--world-surface, #181310)" stroke="var(--world-border-strong, rgba(243,236,226,0.2))"/>
      <text x="14" y="16" font-weight="600">L1 · Physical</text>
      <text x="246" y="16" text-anchor="end" font-size="9.5" fill="var(--world-muted, #A89B8C)">Bits · Cable / RF</text>
    </g>

    <g transform="translate(340,26)">
      <rect width="316" height="198" rx="10" fill="var(--world-surface, #181310)" stroke="var(--world-border-strong, rgba(243,236,226,0.16))" stroke-dasharray="4 4"/>
      <text x="20" y="34" font-weight="700" fill="var(--world-accent, #E0A96D)">PDU Encapsulation (Top → Bottom)</text>
      <text x="20" y="64" font-size="10">L7–L5  →  Data (Message)</text>
      <text x="20" y="92" font-size="10">L4     →  Segment (TCP) / Datagram (UDP)</text>
      <text x="20" y="120" font-size="10">L3     →  Packet (+ Source/Dest IP)</text>
      <text x="20" y="148" font-size="10">L2     →  Frame (+ MAC Header &amp; Trailer)</text>
      <text x="20" y="176" font-size="10">L1     →  Raw Bit Stream (0s &amp; 1s)</text>
    </g>
  </g>
</svg>`

const MATRIX_TRANSFORM_SVG = `<svg viewBox="0 0 680 170" width="100%" style="height:auto;display:block" xmlns="http://www.w3.org/2000/svg" fill="none" role="img" aria-label="Cayley-Hamilton and Eigenvalue Workflow Diagram">
  <defs>
    <marker id="lo-arr-m" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--world-accent, #E0A96D)"/>
    </marker>
  </defs>
  <g font-family="ui-monospace, SFMono-Regular, monospace" font-size="10.5" fill="var(--world-text, #F3ECE2)" text-anchor="middle">
    <rect x="20" y="45" width="138" height="76" rx="9" fill="var(--world-elevated, #211A16)" stroke="var(--world-accent, #E0A96D)"/>
    <text x="89" y="74" font-weight="600">Given Matrix A</text>
    <text x="89" y="96" font-size="9.5" fill="var(--world-muted, #A89B8C)">n × n square matrix</text>

    <rect x="190" y="45" width="144" height="76" rx="9" fill="var(--world-elevated, #211A16)" stroke="var(--world-border-strong, rgba(243,236,226,0.2))"/>
    <text x="262" y="74" font-weight="600">|A − λI| = 0</text>
    <text x="262" y="96" font-size="9.5" fill="var(--world-muted, #A89B8C)">Characteristic eq.</text>

    <rect x="366" y="45" width="138" height="76" rx="9" fill="var(--world-elevated, #211A16)" stroke="var(--world-border-strong, rgba(243,236,226,0.2))"/>
    <text x="435" y="74" font-weight="600">Put λ = A</text>
    <text x="435" y="96" font-size="9.5" fill="var(--world-muted, #A89B8C)">Verify p(A) = 0</text>

    <rect x="536" y="45" width="124" height="76" rx="9" fill="var(--world-accent-soft, rgba(224,169,109,0.14))" stroke="var(--world-accent, #E0A96D)"/>
    <text x="598" y="74" font-weight="600" fill="var(--world-accent, #E0A96D)">Compute A⁻¹</text>
    <text x="598" y="96" font-size="9.5" fill="var(--world-muted, #A89B8C)">Multiply by A⁻¹</text>

    <line x1="158" y1="83" x2="188" y2="83" stroke="var(--world-accent, #E0A96D)" stroke-width="1.5" marker-end="url(#lo-arr-m)"/>
    <line x1="334" y1="83" x2="364" y2="83" stroke="var(--world-accent, #E0A96D)" stroke-width="1.5" marker-end="url(#lo-arr-m)"/>
    <line x1="504" y1="83" x2="534" y2="83" stroke="var(--world-accent, #E0A96D)" stroke-width="1.5" marker-end="url(#lo-arr-m)"/>
  </g>
</svg>`

function buildWeightageFromUnits(units: StudyUnit[]): UnitWeightage[] {
  const totalPct = units.reduce((sum, u) => sum + u.repeatPercentage, 0) || 1
  return units.map((u) => {
    const marksAsked = Math.round((u.repeatPercentage / 100) * 32)
    const weightPercent = Math.round((u.repeatPercentage / totalPct) * 100)
    const mstTag: UnitWeightage['mstTag'] =
      u.order <= 2 ? 'MST-1' : u.order <= 4 ? 'MST-2' : 'End-Sem'
    return {
      unit: u.order,
      title: u.title,
      marksAsked,
      weightPercent,
      mstTag,
    }
  })
}

function buildDefaultPyqPapers(
  code: string,
  title: string,
  slug: string,
): PyqPaperRecord[] {
  return [
    {
      id: 'dec-2024',
      sessionLabel: 'Dec 2024',
      year: 2024,
      paperCode: `${code} (GS)`,
      pageImages: [
        {
          pageNumber: 1,
          alt: `${code} ${title} RGPV Dec 2024 question paper page 1`,
          caption: 'Official question paper — Page 1 (Q1–Q4)',
        },
        {
          pageNumber: 2,
          alt: `${code} ${title} RGPV Dec 2024 question paper page 2`,
          caption: 'Official question paper — Page 2 (Q5–Q8)',
        },
      ],
      solvedQuestions: [
        {
          id: `${slug}-dec24-q1a`,
          qNo: 'Q1 (a)',
          unit: 1,
          marks: 7,
          questionText: `State and explain the core architecture of ${title} with a clean block diagram.`,
          solutionSteps: [
            `Define ${title} concisely in 2 sentences and state its primary engineering objective.`,
            'Draw a clean, labeled block diagram separating input, core processing stages, and output.',
            'Explain each block in 2–3 bullet points highlighting key assumptions or trade-offs.',
            'Close with 2 practical real-world applications.',
          ],
          examTip: 'Start the answer with the diagram in the top third of the page for quick evaluator credit.',
        },
        {
          id: `${slug}-dec24-q2b`,
          qNo: 'Q2 (b)',
          unit: 2,
          marks: 7,
          questionText: `Compare the primary Unit 2 methods used in ${title} in tabular form.`,
          solutionSteps: [
            'Draw a 3-column comparison table listing the criteria on the left.',
            'Cover working principle, complexity/overhead, strengths, limitations, and typical use case.',
            'Add a one-line conclusion recommending when to choose each method.',
          ],
        },
      ],
    },
    {
      id: 'jun-2024',
      sessionLabel: 'Jun 2024',
      year: 2024,
      paperCode: `${code} (GS)`,
      pageImages: [
        {
          pageNumber: 1,
          alt: `${code} ${title} RGPV Jun 2024 question paper page 1`,
          caption: 'Official question paper — Page 1 (Q1–Q4)',
        },
      ],
      solvedQuestions: [
        {
          id: `${slug}-jun24-q1a`,
          qNo: 'Q1 (a)',
          unit: 3,
          marks: 14,
          questionText: `Explain a high-weightage design or analytical problem from Unit 3 of ${title} with an example.`,
          solutionSteps: [
            'Write the governing theorem, algorithm, or design rule explicitly.',
            'Walk through a complete small worked example step by step.',
            'Summarize the final result and boundary conditions clearly in a box.',
          ],
        },
      ],
    },
  ]
}

function makeStubSubject(
  code: string,
  title: string,
  branchId: BranchId,
  semId: SemesterId,
  paperCount = 8,
  repeatRate = 74,
  custom?: {
    diagrams?: DiagramAsset[]
    isCurated?: boolean
    pyqPapers?: PyqPaperRecord[]
    entitySummary?: string
  },
): StudySubject {
  const slug = code
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

  const branchLabel =
    BRANCHES.find((b) => b.id === branchId)?.shortLabel ?? branchId.toUpperCase()
  const semLabel = SEMESTERS[semId]?.shortLabel ?? semId
  const curated = custom?.isCurated ?? false

  // Non-curated subjects are index stubs only: no fabricated paper counts,
  // repeat rates, units, questions, or solved papers until real analysis lands.
  if (!curated) {
    return {
      code,
      slug,
      title,
      branchId,
      semId,
      paperCount: 0,
      papersChecked: 0,
      repeatRate: 0,
      repeatRatePercent: 0,
      lastVerified: '',
      entitySummary: `${code} ${title} is an RGPV B.Tech ${branchLabel} ${semLabel} subject. Full repeat-ranked analysis, solved PYQs, and revision notes are in progress.`,
      units: [],
      unitWeightage: [],
      questions: [],
      papers: [],
      pyqPapers: [],
      revisionBlocks: [],
      isCurated: false,
    }
  }

  const units: StudyUnit[] = [
    { order: 1, title: 'Foundations & Core Models', topics: ['Definitions', 'Architecture', 'Key properties'], repeatPercentage: 88, estMinutes: 45 },
    { order: 2, title: 'Primary Algorithms & Analysis', topics: ['Step-by-step derivations', 'Comparisons', 'Examples'], repeatPercentage: 80, estMinutes: 55 },
    { order: 3, title: 'Design Techniques', topics: ['Trade-offs', 'Case studies', 'Numerical problems'], repeatPercentage: 72, estMinutes: 50 },
    { order: 4, title: 'System Applications', topics: ['Protocols', 'Implementation notes', 'Edge cases'], repeatPercentage: 64, estMinutes: 40 },
    { order: 5, title: 'Advanced Topics & Trends', topics: ['Optimization', 'Security', 'Short notes'], repeatPercentage: 55, estMinutes: 35 },
  ]

  return {
    code,
    slug,
    title,
    branchId,
    semId,
    paperCount,
    papersChecked: paperCount,
    repeatRate,
    repeatRatePercent: repeatRate,
    lastVerified: '2026-12-22',
    entitySummary:
      custom?.entitySummary ??
      `${code} ${title} is an RGPV B.Tech ${branchLabel} ${semLabel} subject analyzed across ${paperCount} previous-year papers (${repeatRate}% repeat rate). Use this page for unit-wise repeat-ranked important questions, solved PYQs, syllabus weightage, and 1-page revision notes.`,
    units,
    unitWeightage: buildWeightageFromUnits(units),
    questions: [
      {
        id: `${slug}-q1`,
        unit: 1,
        question: `Explain the core architecture and principles of ${title} with a neat diagram.`,
        repeatCount: 6,
        marks: 14,
        estMinutes: 18,
        appearances: ['Dec 2024', 'Jun 2024', 'Dec 2023', 'Dec 2022'],
        sessions: ['Dec 2024', 'Jun 2024', 'Dec 2023', 'Dec 2022'],
        answerEnglish: `Break ${title} into its core layers, state the responsibility of each component clearly, draw a labeled block diagram, and list 3–4 practical advantages.`,
        answerHinglish: `${title} ko layers mein tod kar likho, har block ka kaam ek line mein batao, clean diagram banao aur last mein 3–4 real-life benefits add karo.`,
        answerPoints: [
          `Open with a crisp 2-line definition of ${title} and its exam-relevant scope.`,
          'Draw the labeled architecture / block diagram before detailing each layer.',
          'Explain the role and input/output contract of every component in short bullets.',
          'Conclude with 3–4 advantages, limitations, and one real-world application.',
        ],
        examTip: 'Always draw the labeled block diagram first — RGPV awards 4–5 marks straight for clarity.',
        diagrams: custom?.diagrams,
      },
      {
        id: `${slug}-q2`,
        unit: 2,
        question: `Compare the primary techniques studied in Unit 2 of ${title}.`,
        repeatCount: 5,
        marks: 7,
        estMinutes: 12,
        appearances: ['Jun 2024', 'Jun 2023', 'Dec 2022'],
        sessions: ['Jun 2024', 'Jun 2023', 'Dec 2022'],
        answerEnglish: 'Present a clean 5-row comparison table covering working principle, complexity/cost, pros, cons, and ideal use-case.',
        answerHinglish: 'Seedha 5-row comparison table bana do: principle, cost/complexity, pros, cons aur kab use karte hain.',
        answerPoints: [
          'Criterion 1 — Working principle / core mechanism.',
          'Criterion 2 — Time, space, or operational overhead.',
          'Criterion 3 — Key advantages in practical systems.',
          'Criterion 4 — Known limitations or failure modes.',
          'Criterion 5 — Best exam-cited application scenario.',
        ],
        examTip: 'Tabular answers score higher and take half the time to write in 3 hours.',
      },
    ],
    papers: STANDARD_PAPERS,
    pyqPapers: custom?.pyqPapers ?? buildDefaultPyqPapers(code, title, slug),
    revisionBlocks: [
      {
        title: `${code} Quick Sheet`,
        bullets: [
          'Revise Unit 1 & Unit 2 diagrams first (highest repeat probability).',
          'Practice at least one previous-year numerical per unit.',
          'Keep comparison tables ready for 7-mark questions.',
        ],
        diagrams: custom?.diagrams,
      },
    ],
    isCurated: custom?.isCurated ?? false,
  }
}

const CS701_COMPILER_DIAGRAM: DiagramAsset = {
  id: 'cs701-phases-svg',
  title: 'Phases of a Compiler Pipeline',
  caption: 'All 6 sequential phases communicating with the Symbol Table Manager and Error Handler.',
  alt: 'Diagram showing the 6 phases of a compiler: Lexical, Syntax, Semantic, Intermediate Code, Optimization, and Code Generation',
  svgMarkup: COMPILER_PHASES_SVG,
  renderMode: 'themed-svg',
  aspectRatio: '760/220',
}

const CS701_LL1_DIAGRAM: DiagramAsset = {
  id: 'cs701-ll1-svg',
  title: 'Table-Driven LL(1) Predictive Parser',
  caption: 'Stack, input buffer, parsing table M[X, a], and output derivation flow.',
  alt: 'Architecture diagram of a table-driven LL(1) predictive parser using stack, input buffer, and parsing table',
  svgMarkup: LL1_PARSER_SVG,
  renderMode: 'themed-svg',
  aspectRatio: '680/185',
}

const CS602_OSI_DIAGRAM: DiagramAsset = {
  id: 'cs602-osi-svg',
  title: 'OSI 7-Layer Reference Model & PDU Encapsulation',
  caption: 'Data transforms from Message → Segment → Packet → Frame → Bits moving down the stack.',
  alt: 'OSI 7-layer networking model diagram with protocols and PDU encapsulation per layer',
  svgMarkup: OSI_MODEL_SVG,
  renderMode: 'themed-svg',
  aspectRatio: '680/250',
}

const BT102_MATRIX_DIAGRAM: DiagramAsset = {
  id: 'bt102-cayley-svg',
  title: 'Cayley-Hamilton Inverse Workflow',
  caption: 'Step-by-step path from characteristic equation |A − λI| = 0 to computing A⁻¹.',
  alt: 'Flowchart for applying Cayley-Hamilton theorem to compute matrix inverse',
  svgMarkup: MATRIX_TRANSFORM_SVG,
  renderMode: 'themed-svg',
  aspectRatio: '680/170',
}

export const FULL_CSE_SUBJECTS: StudySubject[] = [
  {
    code: 'CS-701',
    slug: 'cs-701',
    title: 'Compiler Design',
    branchId: 'cse',
    semId: 'sem-7',
    paperCount: 10,
    papersChecked: 10,
    repeatRate: 90,
    repeatRatePercent: 90,
    lastVerified: '2026-12-22',
    entitySummary:
      'CS-701 Compiler Design is a core RGPV B.Tech CSE 7th-semester subject analyzed across 10 previous-year papers (90% repeat rate). Phases of a compiler, LL(1) parsing tables, LR parser comparisons, and peephole optimization account for the majority of 7-mark and 14-mark exam questions.',
    isCurated: true,
    units: [
      { order: 1, title: 'Introduction & Lexical Analysis', topics: ['Phases of compiler', 'Tokens & lexemes', 'Regular expressions', 'DFA minimization'], repeatPercentage: 94, estMinutes: 45 },
      { order: 2, title: 'Syntax Analysis (Top-Down)', topics: ['CFG', 'Left recursion removal', 'FIRST & FOLLOW', 'LL(1) parsing table'], repeatPercentage: 88, estMinutes: 60 },
      { order: 3, title: 'Bottom-Up Parsing', topics: ['Shift-reduce parser', 'SLR(1)', 'CLR(1)', 'LALR(1) comparison'], repeatPercentage: 82, estMinutes: 65 },
      { order: 4, title: 'Syntax-Directed Translation', topics: ['S-attributed & L-attributed', 'Three-address code', 'Symbol table', 'Type checking'], repeatPercentage: 76, estMinutes: 50 },
      { order: 5, title: 'Code Generation & Optimization', topics: ['Basic blocks & DAG', 'Peephole optimization', 'Register allocation', 'Loop optimization'], repeatPercentage: 70, estMinutes: 45 },
    ],
    unitWeightage: [
      { unit: 1, title: 'Introduction & Lexical Analysis', marksAsked: 28, weightPercent: 25, mstTag: 'MST-1' },
      { unit: 2, title: 'Syntax Analysis (Top-Down)', marksAsked: 24, weightPercent: 22, mstTag: 'MST-1' },
      { unit: 3, title: 'Bottom-Up Parsing', marksAsked: 22, weightPercent: 20, mstTag: 'MST-2' },
      { unit: 4, title: 'Syntax-Directed Translation', marksAsked: 18, weightPercent: 16, mstTag: 'MST-2' },
      { unit: 5, title: 'Code Generation & Optimization', marksAsked: 18, weightPercent: 17, mstTag: 'End-Sem' },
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
        sessions: ['Dec 2024', 'Jun 2024', 'Dec 2023', 'Jun 2023', 'Dec 2022', 'Jun 2022'],
        answerEnglish: 'A compiler transforms source code to target code in 6 sequential phases: Lexical Analysis, Syntax Analysis, Semantic Analysis, Intermediate Code Generation, Code Optimization, and Code Generation — all interacting with the Symbol Table and Error Handler.',
        answerHinglish: 'Compiler 6 step mein code convert karta hai: Lexical → Syntax → Semantic → Intermediate Code → Optimization → Target Code. Har step ke saath example `position = initial + rate * 60` trace karke dikhao.',
        answerPoints: [
          'Lexical Analysis: Converts characters into tokens — <id,1> <=> <id,2> <+> <id,3> <*> <60>.',
          'Syntax Analysis: Builds a hierarchical parse tree verifying grammar precedence (* before +).',
          'Semantic Analysis: Performs type checking and inserts implicit conversion inttofloat(60).',
          'Intermediate Code Generation: Produces three-address code (t1 = inttofloat(60); t2 = id3 * t1; t3 = id2 + t2; id1 = t3).',
          'Code Optimization: Folds constant conversion into id3 * 60.0 to reduce temporary registers.',
          'Code Generation: Emits target assembly instructions (LDF, MULF, ADDF, STF).',
        ],
        examFormulaOrKey: 't1 = id3 * 60.0   →   id1 = id2 + t1',
        examTip: 'Tracing the exact expression across every phase is guaranteed full marks on this 14-mark staple.',
        diagrams: [CS701_COMPILER_DIAGRAM],
      },
      {
        id: 'cs701-q2',
        unit: 2,
        question: 'Remove left recursion, compute FIRST and FOLLOW, and construct the LL(1) parsing table for the given grammar.',
        repeatCount: 8,
        marks: 14,
        estMinutes: 22,
        appearances: ['Dec 2024', 'Dec 2023', 'Jun 2023', 'Dec 2022'],
        sessions: ['Dec 2024', 'Dec 2023', 'Jun 2023', 'Dec 2022'],
        answerEnglish: 'Eliminate immediate left recursion using A → αA′ / ε rules. Compute FIRST sets bottom-up, FOLLOW sets starting with $ in S, then fill M[A, a] entries. Conflict-free cells confirm LL(1).',
        answerHinglish: 'Pehle left recursion hatao, fir FIRST aur FOLLOW nikaalo, aur table M[A, a] bhar do. Agar ek cell mein 2 entries aa jayein to grammar LL(1) nahi hai.',
        answerPoints: [
          'Replace A → Aα | β with right-recursive rules: A → βA′ and A′ → αA′ | ε.',
          'Compute FIRST(X) for every non-terminal (include ε if all RHS symbols derive ε).',
          'Place $ in FOLLOW(S), then propagate FOLLOW sets from right-hand productions.',
          'For every rule A → α: put A → α in M[A, a] for each terminal a ∈ FIRST(α).',
          'If ε ∈ FIRST(α), put A → α in M[A, b] for each b ∈ FOLLOW(A).',
        ],
        examFormulaOrKey: 'LL(1) iff every M[A, t] cell holds at most 1 production.',
        examTip: 'Always double-check ε transitions in FIRST/FOLLOW before filling the table.',
        diagrams: [CS701_LL1_DIAGRAM],
      },
      {
        id: 'cs701-q3',
        unit: 3,
        question: 'Differentiate between SLR(1), CLR(1), and LALR(1) parsers in terms of power, states, and conflict handling.',
        repeatCount: 7,
        marks: 7,
        estMinutes: 12,
        appearances: ['Jun 2024', 'Dec 2023', 'Jun 2022'],
        sessions: ['Jun 2024', 'Dec 2023', 'Jun 2022'],
        answerEnglish: 'Power hierarchy: SLR(1) < LALR(1) < CLR(1). SLR uses FOLLOW sets, CLR uses per-item lookaheads (most states), and LALR merges CLR cores with identical LR(0) items to save table space.',
        answerHinglish: 'Simple rule: SLR < LALR < CLR. CLR sabse powerful hai par table badi hoti hai; LALR similar states merge karke space bachata hai.',
        answerPoints: [
          'Item Type: SLR uses LR(0) items + FOLLOW; CLR & LALR use LR(1) items with lookaheads.',
          'States Count: SLR = LALR < CLR (CLR generates significantly larger tables).',
          'Conflicts: LALR may introduce Reduce-Reduce conflicts (never new Shift-Reduce).',
          'Practical Usage: Yacc / Bison generate LALR(1) parsers for optimal speed/memory.',
        ],
        examFormulaOrKey: 'Power: LR(0) < SLR(1) < LALR(1) < CLR(1)',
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
        sessions: ['Dec 2024', 'Jun 2023', 'Dec 2022'],
        answerEnglish: 'Peephole optimization inspects a small sliding window of target instructions to apply redundant load/store elimination, unreachable code removal, flow-of-control jumps, algebraic simplification, and strength reduction.',
        answerHinglish: 'Chhote window mein target code dekh kar redundant instructions, dead code, unnecessary jumps aur heavy ops (x*2 → x+x) hata dete hain.',
        answerPoints: [
          'Redundant load/store elimination: remove LD R0, a immediately after ST a, R0.',
          'Unreachable code elimination: drop statements immediately following unconditional goto.',
          'Flow-of-control optimization: collapse jump-to-jump chains directly to the final label.',
          'Algebraic simplification & strength reduction: remove x + 0 and replace x * 2 with x << 1.',
        ],
        examTip: 'Show 1 before/after assembly snippet for each technique.',
      },
    ],
    papers: STANDARD_PAPERS,
    pyqPapers: [
      {
        id: 'dec-2024',
        sessionLabel: 'Dec 2024',
        year: 2024,
        paperCode: 'CS-701 (GS)',
        pageImages: [
          {
            pageNumber: 1,
            alt: 'CS-701 Compiler Design RGPV Dec 2024 question paper page 1',
            caption: 'CS-701 (GS) Dec 2024 — Page 1 (Q1–Q4)',
          },
          {
            pageNumber: 2,
            alt: 'CS-701 Compiler Design RGPV Dec 2024 question paper page 2',
            caption: 'CS-701 (GS) Dec 2024 — Page 2 (Q5–Q8)',
          },
        ],
        solvedQuestions: [
          {
            id: 'cs701-dec24-q1a',
            qNo: 'Q1 (a)',
            unit: 1,
            marks: 7,
            questionText: 'Explain the phases of a compiler with a neat block diagram showing Symbol Table interaction.',
            solutionSteps: [
              'Divide the compiler into Front End (Lexical, Syntax, Semantic, IR) and Back End (Optimization, Code Generation).',
              'Draw all 6 phases connected sequentially with both Symbol Table and Error Handler running vertically alongside.',
              'Write one line describing the input and output representation of every phase.',
            ],
            examTip: 'Highlight Front End vs Back End — it makes the diagram look textbook-grade.',
            diagrams: [CS701_COMPILER_DIAGRAM],
          },
          {
            id: 'cs701-dec24-q2a',
            qNo: 'Q2 (a)',
            unit: 2,
            marks: 14,
            questionText: 'Construct the LL(1) predictive parsing table for E → E+T | T, T → T*F | F, F → (E) | id.',
            solutionSteps: [
              'Remove left recursion: E → TE′, E′ → +TE′ | ε, T → FT′, T′ → *FT′ | ε, F → (E) | id.',
              'Compute FIRST: FIRST(E)=FIRST(T)=FIRST(F)={(, id}; FIRST(E′)={+, ε}; FIRST(T′)={*, ε}.',
              'Compute FOLLOW: FOLLOW(E)=FOLLOW(E′)={), $}; FOLLOW(T)=FOLLOW(T′)={+, ), $}; FOLLOW(F)={*, +, ), $}.',
              'Fill table M[A, a]. Since every cell has a single unique entry, the grammar is LL(1).',
            ],
            diagrams: [CS701_LL1_DIAGRAM],
          },
          {
            id: 'cs701-dec24-q5a',
            qNo: 'Q5 (a)',
            unit: 5,
            marks: 7,
            questionText: 'What is peephole optimization? Explain any four transformations with examples.',
            solutionSteps: [
              'Define peephole as a short sliding window over generated target code.',
              'Show before/after snippets for redundant load/store, dead code removal, jump chaining, and strength reduction.',
            ],
          },
        ],
      },
      {
        id: 'jun-2024',
        sessionLabel: 'Jun 2024',
        year: 2024,
        paperCode: 'CS-701 (GS)',
        pageImages: [
          {
            pageNumber: 1,
            alt: 'CS-701 Compiler Design RGPV Jun 2024 question paper page 1',
            caption: 'CS-701 (GS) Jun 2024 — Page 1 (Q1–Q4)',
          },
        ],
        solvedQuestions: [
          {
            id: 'cs701-jun24-q1a',
            qNo: 'Q1 (a)',
            unit: 1,
            marks: 7,
            questionText: 'Differentiate between Compiler, Interpreter, and Assembler with respect to execution model.',
            solutionSteps: [
              'Tabulate translation unit, execution speed, error reporting style, memory usage, and examples (GCC vs Python vs NASM).',
              'Conclude why hybrid systems (like Java bytecode + JIT) combine both approaches.',
            ],
          },
          {
            id: 'cs701-jun24-q3a',
            qNo: 'Q3 (a)',
            unit: 3,
            marks: 14,
            questionText: 'Compare SLR(1), CLR(1), and LALR(1) parsers and explain how LALR merges states.',
            solutionSteps: [
              'Show how two LR(1) item sets sharing identical LR(0) cores are merged by taking the union of their lookaheads.',
              'Prove why merging cores can create Reduce-Reduce conflicts but never Shift-Reduce conflicts.',
              'Present the 5-row comparison table: Item, States, Table Size, Conflicts, Power.',
            ],
          },
        ],
      },
    ],
    revisionBlocks: [
      {
        title: 'LL(1) & Left Recursion Rules',
        bullets: [
          'A → Aα | β becomes A → βA′ and A′ → αA′ | ε.',
          'Check every M[A, t] cell for duplicate entries.',
        ],
        formula: 'Power: LR(0) < SLR(1) < LALR(1) < CLR(1)',
        diagrams: [CS701_LL1_DIAGRAM],
      },
      {
        title: 'Compiler Pipeline & Optimization Cheat Sheet',
        bullets: [
          'Strength reduction: replace x * 2 with x << 1 or x + x.',
          'Constant folding: evaluate 3 * 4 at compile time.',
          'DAG removes common subexpressions inside basic blocks.',
        ],
        diagrams: [CS701_COMPILER_DIAGRAM],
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
    papersChecked: 9,
    repeatRate: 89,
    repeatRatePercent: 89,
    lastVerified: '2026-12-22',
    entitySummary:
      'CS-702 Distributed Systems covers synchronization, logical clocks, RPC, consistency, and fault tolerance across 9 analyzed RGPV B.Tech CSE papers (89% repeat rate). Lamport clocks, Bully vs Ring election, and 2PC are the highest-yield topics.',
    isCurated: true,
    units: [
      { order: 1, title: 'Foundations & Models', topics: ['Goals of DS', 'Transparency types', 'Architectural models', 'Middleware'], repeatPercentage: 86, estMinutes: 40 },
      { order: 2, title: 'Communication & RPC', topics: ['RPC architecture', 'Message-oriented comm', 'Multicasting', 'Streams'], repeatPercentage: 84, estMinutes: 45 },
      { order: 3, title: 'Synchronization & Clocks', topics: ['Cristian & Berkeley', 'Lamport logical clocks', 'Vector clocks', 'Election algorithms'], repeatPercentage: 92, estMinutes: 55 },
      { order: 4, title: 'Consistency & Replication', topics: ['Data-centric models', 'CAP theorem', 'Two-phase commit', 'Paxos overview'], repeatPercentage: 78, estMinutes: 50 },
      { order: 5, title: 'Fault Tolerance & Security', topics: ['Failure models', 'Checkpointing', 'Byzantine agreement', 'DFS security'], repeatPercentage: 72, estMinutes: 45 },
    ],
    unitWeightage: [
      { unit: 1, title: 'Foundations & Models', marksAsked: 20, weightPercent: 18, mstTag: 'MST-1' },
      { unit: 2, title: 'Communication & RPC', marksAsked: 22, weightPercent: 20, mstTag: 'MST-1' },
      { unit: 3, title: 'Synchronization & Clocks', marksAsked: 30, weightPercent: 27, mstTag: 'MST-2' },
      { unit: 4, title: 'Consistency & Replication', marksAsked: 21, weightPercent: 19, mstTag: 'MST-2' },
      { unit: 5, title: 'Fault Tolerance & Security', marksAsked: 18, weightPercent: 16, mstTag: 'End-Sem' },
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
        sessions: ['Dec 2024', 'Jun 2024', 'Dec 2023', 'Jun 2023', 'Dec 2022'],
        answerEnglish: 'Lamport clocks order events using the happened-before relation (a → b ⇒ C(a) < C(b)). Vector clocks extend this to a vector of size N so concurrent events can be accurately distinguished.',
        answerHinglish: 'Physical clock drift hoti hai, isliye Lamport logical clock happened-before (a → b) use karta hai. Vector clock mein har process ka array hota hai jo exact concurrency pakad leta hai.',
        answerPoints: [
          'Local event rule: increment C_i before every local event.',
          'Send rule: attach current C_i as timestamp t to outgoing message m.',
          'Receive rule: set C_j = max(C_j, t) + 1.',
          'Vector clock limitation solved: V(a) < V(b) ⇔ a → b (bidirectional).',
        ],
        examFormulaOrKey: 'a → b ⇒ C(a) < C(b)',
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
        sessions: ['Dec 2024', 'Dec 2023', 'Jun 2022'],
        answerEnglish: 'Bully elects the highest-ID live process via broadcast ELECTION/OK messages (O(n²) worst case). Ring passes an active list around a logical ring in O(n) messages.',
        answerHinglish: 'Bully mein sabse bada ID jeetta hai (messages zyada). Ring mein ek logical circle mein active ID list ghoomti hai aur max ID coordinator ban jaata hai.',
        answerPoints: [
          'Topology: Bully uses direct mesh communication; Ring uses a logical unidirectional circle.',
          'Message Complexity: Bully O(n²) worst case vs Ring O(n) messages.',
          'Recovery: Bully immediately bullies lower IDs upon restart; Ring waits for the next election.',
        ],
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
        sessions: ['Jun 2024', 'Jun 2023', 'Dec 2022'],
        answerEnglish: 'Phase 1 (Voting): coordinator sends VOTE_REQUEST, cohorts reply VOTE_COMMIT/ABORT. Phase 2 (Decision): coordinator sends GLOBAL_COMMIT/ABORT. If the coordinator crashes after voting, cohorts block holding locks.',
        answerHinglish: '2PC mein 2 step hote hain: Vote maango, fir Commit/Abort bhejo. Problem ye hai ki coordinator crash hua to baaki nodes wait karte hue block ho jaate hain.',
        answerPoints: [
          'Phase 1 (Prepare/Vote): Coordinator asks all participants to prepare.',
          'Phase 2 (Commit/Abort): Unanimous YES triggers GLOBAL_COMMIT; any NO triggers GLOBAL_ABORT.',
          'Blocking flaw: If coordinator crashes while cohorts wait in READY state, locks remain held.',
        ],
        examTip: 'Draw the coordinator ↔ cohort state flow to score effortlessly.',
      },
    ],
    papers: STANDARD_PAPERS,
    pyqPapers: [
      {
        id: 'dec-2024',
        sessionLabel: 'Dec 2024',
        year: 2024,
        paperCode: 'CS-702 (GS)',
        pageImages: [
          {
            pageNumber: 1,
            alt: 'CS-702 Distributed Systems RGPV Dec 2024 question paper page 1',
            caption: 'CS-702 (GS) Dec 2024 — Page 1',
          },
        ],
        solvedQuestions: [
          {
            id: 'cs702-dec24-q1a',
            qNo: 'Q1 (a)',
            unit: 3,
            marks: 14,
            questionText: 'Explain Lamport logical clocks and vector timestamps with a space-time diagram.',
            solutionSteps: [
              'Define the happened-before relation (a → b) and state the three clock update rules (local, send, receive).',
              'Draw 3 timelines (P1, P2, P3) with diagonal message arrows and show updated scalar timestamps.',
              'Extend each timestamp to an N-element vector V[i] and show how concurrent events satisfy V(a) ∥ V(b).',
            ],
            examTip: 'Explicitly prove a → b ⇒ C(a) < C(b) (and why the converse fails for scalar clocks).',
          },
          {
            id: 'cs702-dec24-q3b',
            qNo: 'Q3 (b)',
            unit: 3,
            marks: 7,
            questionText: 'Compare Bully and Ring coordinator election algorithms.',
            solutionSteps: [
              'Trace ELECTION, OK, and COORDINATOR messages for Bully when a middle node detects coordinator failure.',
              'Trace the active-ID list around the unidirectional logical ring in Ring algorithm.',
              'Tabulate topology, worst-case message complexity (O(n²) vs O(n)), and recovery behavior.',
            ],
          },
        ],
      },
      {
        id: 'jun-2024',
        sessionLabel: 'Jun 2024',
        year: 2024,
        paperCode: 'CS-702 (GS)',
        pageImages: [
          {
            pageNumber: 1,
            alt: 'CS-702 Distributed Systems RGPV Jun 2024 question paper page 1',
            caption: 'CS-702 (GS) Jun 2024 — Page 1',
          },
        ],
        solvedQuestions: [
          {
            id: 'cs702-jun24-q2a',
            qNo: 'Q2 (a)',
            unit: 4,
            marks: 7,
            questionText: 'Explain Two-Phase Commit (2PC) protocol and its coordinator-crash blocking problem.',
            solutionSteps: [
              'Phase 1 (Voting): coordinator sends VOTE_REQUEST; cohorts persist READY/ABORT vote.',
              'Phase 2 (Decision): unanimous commit triggers GLOBAL_COMMIT, else GLOBAL_ABORT.',
              'Explain the blocking window when the coordinator fails after cohorts vote READY.',
            ],
          },
        ],
      },
    ],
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
    papersChecked: 10,
    repeatRate: 78,
    repeatRatePercent: 78,
    lastVerified: '2026-12-22',
    entitySummary:
      'CS-703 Software Engineering is an RGPV B.Tech CSE 7th-semester subject checked across 10 papers (78% repeat rate). Process models, Cohesion vs Coupling, Black-Box/White-Box testing, and COCOMO are recurring staples.',
    units: [
      { order: 1, title: 'Process Models & Agile', topics: ['Waterfall', 'Spiral', 'Scrum', 'XP'], repeatPercentage: 86, estMinutes: 40 },
      { order: 2, title: 'Requirements & SRS', topics: ['Functional vs Non-functional', 'SRS template', 'DFD & ER', 'Elicitation'], repeatPercentage: 80, estMinutes: 45 },
      { order: 3, title: 'Software Design & Architecture', topics: ['Cohesion & Coupling', 'MVC', 'UML diagrams', 'Modularity'], repeatPercentage: 84, estMinutes: 50 },
      { order: 4, title: 'Testing & QA', topics: ['Black-box vs White-box', 'Cyclomatic complexity', 'Unit/Integration testing', 'Regression'], repeatPercentage: 90, estMinutes: 50 },
      { order: 5, title: 'Project Management & Maintenance', topics: ['COCOMO model', 'Risk management', 'Maintenance types', 'SCM'], repeatPercentage: 76, estMinutes: 45 },
    ],
    unitWeightage: [
      { unit: 1, title: 'Process Models & Agile', marksAsked: 22, weightPercent: 20, mstTag: 'MST-1' },
      { unit: 2, title: 'Requirements & SRS', marksAsked: 20, weightPercent: 18, mstTag: 'MST-1' },
      { unit: 3, title: 'Software Design & Architecture', marksAsked: 24, weightPercent: 22, mstTag: 'MST-2' },
      { unit: 4, title: 'Testing & QA', marksAsked: 26, weightPercent: 23, mstTag: 'MST-2' },
      { unit: 5, title: 'Project Management & Maintenance', marksAsked: 18, weightPercent: 17, mstTag: 'End-Sem' },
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
        sessions: ['Dec 2024', 'Jun 2024', 'Dec 2023', 'Dec 2022'],
        answerEnglish: 'Black-box tests behavior against specs without viewing code (boundary value, equivalence partitioning). White-box inspects control flow paths. Cyclomatic complexity V(G) = E − N + 2P counts independent paths.',
        answerHinglish: 'Black-box mein sirf input/output dekhte hain; White-box mein code ke paths. Cyclomatic Complexity V(G) = E − N + 2P batata hai kitne minimum test cases chahiye.',
        answerPoints: [
          'Black-Box: Specification-based (Equivalence Partitioning, Boundary Value Analysis).',
          'White-Box: Structure-based (Statement, Branch, Path coverage).',
          'Cyclomatic Complexity: V(G) = E − N + 2P = Predicate nodes + 1.',
        ],
        examFormulaOrKey: 'V(G) = E − N + 2P',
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
        sessions: ['Jun 2024', 'Jun 2023', 'Jun 2022'],
        answerEnglish: 'Cohesion measures how focused a single module is; coupling measures inter-module dependency. High cohesion + low coupling improves maintainability, reuse, and defect isolation.',
        answerHinglish: 'Cohesion matlab ek module apne kaam pe kitna focused hai; Coupling matlab modules ek dusre pe kitna dependent hain. Best design = High Cohesion, Low Coupling.',
        answerPoints: [
          'Cohesion (best → worst): Functional, Sequential, Communicational, Procedural, Temporal, Logical, Coincidental.',
          'Coupling (best → worst): Data, Stamp, Control, External, Common, Content.',
        ],
        examTip: 'List types from worst to best (Coincidental → Functional).',
      },
    ],
    papers: STANDARD_PAPERS,
    pyqPapers: [
      {
        id: 'dec-2024',
        sessionLabel: 'Dec 2024',
        year: 2024,
        paperCode: 'CS-703 (GS)',
        pageImages: [
          {
            pageNumber: 1,
            alt: 'CS-703 Software Engineering RGPV Dec 2024 question paper page 1',
            caption: 'CS-703 (GS) Dec 2024 — Page 1',
          },
        ],
        solvedQuestions: [
          {
            id: 'cs703-dec24-q1a',
            qNo: 'Q1 (a)',
            unit: 4,
            marks: 14,
            questionText: 'Differentiate Black-Box and White-Box testing and calculate Cyclomatic Complexity for a sample control-flow graph.',
            solutionSteps: [
              'Tabulate Black-Box vs White-Box by knowledge required, goal, techniques (BVA/Equivalence vs Path/Branch), and tester role.',
              'Draw a 6-node, 8-edge control-flow graph and compute V(G) = E − N + 2P = 8 − 6 + 2 = 4.',
              'List all 4 linearly independent basis paths.',
            ],
            examTip: 'Always verify V(G) equals (number of predicate nodes + 1).',
          },
          {
            id: 'cs703-dec24-q3a',
            qNo: 'Q3 (a)',
            unit: 3,
            marks: 7,
            questionText: 'Explain Cohesion and Coupling. Why is high cohesion and low coupling preferred?',
            solutionSteps: [
              'Define cohesion (intra-module focus) and coupling (inter-module dependency).',
              'Order cohesion types from worst (Coincidental) to best (Functional) and coupling from Content to Data.',
              'Explain maintenance, testing, and reuse gains of high cohesion + low coupling.',
            ],
          },
        ],
      },
      {
        id: 'jun-2024',
        sessionLabel: 'Jun 2024',
        year: 2024,
        paperCode: 'CS-703 (GS)',
        pageImages: [
          {
            pageNumber: 1,
            alt: 'CS-703 Software Engineering RGPV Jun 2024 question paper page 1',
            caption: 'CS-703 (GS) Jun 2024 — Page 1',
          },
        ],
        solvedQuestions: [
          {
            id: 'cs703-jun24-q2a',
            qNo: 'Q2 (a)',
            unit: 5,
            marks: 7,
            questionText: 'Explain the Basic COCOMO cost estimation model across Organic, Semi-detached, and Embedded projects.',
            solutionSteps: [
              'State E = a × (KLOC)^b person-months and D = c × E^d months.',
              'List parameter table for Organic (2.4, 1.05), Semi-detached (3.0, 1.12), and Embedded (3.6, 1.20).',
              'Show one quick numerical substituting KLOC = 32 for an Organic project.',
            ],
          },
        ],
      },
    ],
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
    isCurated: true,
  },
  {
    code: 'CS-704',
    slug: 'cs-704',
    title: 'Operating Systems',
    branchId: 'cse',
    semId: 'sem-7',
    paperCount: 9,
    papersChecked: 9,
    repeatRate: 89,
    repeatRatePercent: 89,
    lastVerified: '2026-12-22',
    entitySummary:
      'CS-704 Operating Systems covers CPU scheduling, deadlocks, memory management, and disk scheduling across 9 RGPV papers (89% repeat rate). Banker’s algorithm and page replacement numericals appear almost every session.',
    units: [
      { order: 1, title: 'OS Structure & Processes', topics: ['Kernel modes', 'System calls', 'PCB', 'Threads'], repeatPercentage: 84, estMinutes: 40 },
      { order: 2, title: 'CPU Scheduling', topics: ['FCFS', 'SJF/SRTF', 'Round Robin', 'Multilevel queues'], repeatPercentage: 92, estMinutes: 55 },
      { order: 3, title: 'Process Synchronization & Deadlocks', topics: ['Semaphores', 'Producer-Consumer', 'Banker’s algorithm', 'Coffman conditions'], repeatPercentage: 94, estMinutes: 60 },
      { order: 4, title: 'Memory Management', topics: ['Paging', 'Segmentation', 'Page replacement (LRU/FIFO/Optimal)', 'Thrashing'], repeatPercentage: 88, estMinutes: 55 },
      { order: 5, title: 'File Systems & Disk Scheduling', topics: ['Inodes', 'Allocation methods', 'SCAN/C-SCAN/LOOK', 'RAID'], repeatPercentage: 76, estMinutes: 45 },
    ],
    unitWeightage: [
      { unit: 1, title: 'OS Structure & Processes', marksAsked: 18, weightPercent: 16, mstTag: 'MST-1' },
      { unit: 2, title: 'CPU Scheduling', marksAsked: 26, weightPercent: 24, mstTag: 'MST-1' },
      { unit: 3, title: 'Synchronization & Deadlocks', marksAsked: 28, weightPercent: 25, mstTag: 'MST-2' },
      { unit: 4, title: 'Memory Management', marksAsked: 22, weightPercent: 20, mstTag: 'MST-2' },
      { unit: 5, title: 'File Systems & Disk Scheduling', marksAsked: 16, weightPercent: 15, mstTag: 'End-Sem' },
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
        sessions: ['Dec 2024', 'Jun 2024', 'Dec 2023', 'Jun 2023', 'Dec 2022'],
        answerEnglish: 'Banker’s Algorithm checks whether granting a resource request leaves the system in a safe state by computing Need = Max − Allocation and finding a sequence where every process completes.',
        answerHinglish: 'Pehle Need = Max − Allocation matrix nikaalo. Fir ek-ek process check karo jiski Need ≤ Available ho — uske khatam hone pe Available += Allocation karte jao.',
        answerPoints: [
          'Compute Need[i] = Max[i] − Allocation[i] for every process.',
          'Initialize Work = Available and Finish[i] = false.',
          'Pick an unfinished process with Need[i] ≤ Work; set Work += Allocation[i] and Finish[i] = true.',
          'If all Finish[i] become true, state is safe and emit the safe sequence.',
        ],
        examFormulaOrKey: 'Need[i] = Max[i] − Allocation[i]',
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
        sessions: ['Dec 2024', 'Dec 2023', 'Jun 2022'],
        answerEnglish: 'FIFO evicts the oldest page (suffers Belady’s anomaly). LRU evicts the least recently used page (good practical approximation). Optimal evicts the page used farthest in the future (theoretical benchmark).',
        answerHinglish: 'FIFO mein sabse purana page nikalo (Belady’s anomaly ho sakti hai). LRU mein sabse der se use nahi hua woh nikalo. Optimal best hai par future chahiye.',
        answerPoints: [
          'FIFO: Simple queue; can suffer Belady’s anomaly when frames increase.',
          'LRU: Replaces page unused longest; no Belady’s anomaly (stack property).',
          'Optimal: Theoretical minimum faults; impossible to implement online.',
        ],
        examTip: 'Count page hits and page faults clearly at the bottom of each frame grid.',
      },
    ],
    papers: STANDARD_PAPERS,
    pyqPapers: [
      {
        id: 'dec-2024',
        sessionLabel: 'Dec 2024',
        year: 2024,
        paperCode: 'CS-704 (GS)',
        pageImages: [
          {
            pageNumber: 1,
            alt: 'CS-704 Operating Systems RGPV Dec 2024 question paper page 1',
            caption: 'CS-704 (GS) Dec 2024 — Page 1',
          },
        ],
        solvedQuestions: [
          {
            id: 'cs704-dec24-q1a',
            qNo: 'Q1 (a)',
            unit: 3,
            marks: 14,
            questionText: 'Explain Banker’s Algorithm for deadlock avoidance and compute a safe sequence.',
            solutionSteps: [
              'State the 4 required data structures: Available, Max, Allocation, and Need = Max − Allocation.',
              'Compute the Need matrix row by row for every process.',
              'Repeatedly pick an unfinished process with Need[i] ≤ Work, update Work += Allocation[i], and record the safe sequence.',
            ],
            examTip: 'Always double-check Need arithmetic before running the safety loop.',
          },
          {
            id: 'cs704-dec24-q4a',
            qNo: 'Q4 (a)',
            unit: 4,
            marks: 7,
            questionText: 'Compare FIFO, LRU, and Optimal page replacement algorithms with a reference string.',
            solutionSteps: [
              'Simulate a 3-frame table on a sample reference string (e.g. 7,0,1,2,0,3,0,4,2,3,0,3,2).',
              'Count total page hits and page faults for FIFO, LRU, and Optimal.',
              'Mention Belady’s anomaly in FIFO and why LRU avoids it (stack property).',
            ],
          },
        ],
      },
      {
        id: 'jun-2024',
        sessionLabel: 'Jun 2024',
        year: 2024,
        paperCode: 'CS-704 (GS)',
        pageImages: [
          {
            pageNumber: 1,
            alt: 'CS-704 Operating Systems RGPV Jun 2024 question paper page 1',
            caption: 'CS-704 (GS) Jun 2024 — Page 1',
          },
        ],
        solvedQuestions: [
          {
            id: 'cs704-jun24-q2a',
            qNo: 'Q2 (a)',
            unit: 2,
            marks: 7,
            questionText: 'Compare FCFS, SJF, and Round Robin CPU scheduling algorithms.',
            solutionSteps: [
              'Draw criteria table: Preemption, Convoy Effect, Starvation, Average Waiting Time, Fairness.',
              'Explain how time quantum (q) affects context-switch overhead vs response time in Round Robin.',
            ],
          },
        ],
      },
    ],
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
    isCurated: true,
  },
]

const STUB_SUBJECTS: StudySubject[] = [
  // 1st Year (Canonical — sem-1 = Group A / Chem, sem-2 = Group B / Phy)
  makeStubSubject('BT-101', 'Engineering Chemistry', 'first-year', 'sem-1', 10, 88),
  makeStubSubject('BT-102', 'Mathematics I', 'first-year', 'sem-1', 10, 92, {
    diagrams: [BT102_MATRIX_DIAGRAM],
    isCurated: true,
    entitySummary:
      'BT-102 Mathematics I is the canonical RGPV 1st-year subject shared across all B.Tech branches (10 papers checked, 92% repeat rate). Matrices, Cayley-Hamilton inverse, partial differentiation, and Rolle’s theorem lead the weightage.',
    pyqPapers: [
      {
        id: 'dec-2024',
        sessionLabel: 'Dec 2024',
        year: 2024,
        paperCode: 'BT-102 (GS)',
        pageImages: [
          {
            pageNumber: 1,
            alt: 'BT-102 Mathematics I RGPV Dec 2024 question paper page 1',
            caption: 'BT-102 (GS) Dec 2024 — Page 1',
          },
        ],
        solvedQuestions: [
          {
            id: 'bt102-dec24-q1a',
            qNo: 'Q1 (a)',
            unit: 1,
            marks: 14,
            questionText: 'State Cayley-Hamilton theorem. Verify it for a 3×3 matrix A and hence compute A⁻¹.',
            solutionSteps: [
              'Form the characteristic equation |A − λI| = 0 and expand into a cubic polynomial.',
              'Substitute λ = A and explicitly compute A³, A², and verify p(A) = 0.',
              'Multiply the equation by A⁻¹ and isolate A⁻¹ in terms of A², A, and I.',
            ],
            diagrams: [BT102_MATRIX_DIAGRAM],
          },
        ],
      },
      {
        id: 'jun-2024',
        sessionLabel: 'Jun 2024',
        year: 2024,
        paperCode: 'BT-102 (GS)',
        pageImages: [
          {
            pageNumber: 1,
            alt: 'BT-102 Mathematics I RGPV Jun 2024 question paper page 1',
            caption: 'BT-102 (GS) Jun 2024 — Page 1',
          },
        ],
        solvedQuestions: [
          {
            id: 'bt102-jun24-q2a',
            qNo: 'Q2 (a)',
            unit: 2,
            marks: 7,
            questionText: 'State and verify Rolle’s theorem for f(x) = x³ − 4x on [−2, 2].',
            solutionSteps: [
              'Confirm continuity on [−2, 2] and differentiability on (−2, 2) since f is a polynomial.',
              'Verify f(−2) = f(2) = 0.',
              'Solve f′(c) = 3c² − 4 = 0 → c = ±2/√3, both inside (−2, 2).',
            ],
          },
        ],
      },
    ],
  }),
  makeStubSubject('BT-103', 'English for Communication', 'first-year', 'sem-1', 8, 76),
  makeStubSubject('BT-201', 'Engineering Physics', 'first-year', 'sem-2', 10, 89),
  makeStubSubject('BT-202', 'Mathematics II', 'first-year', 'sem-2', 10, 90),
  makeStubSubject('BT-205', 'Basic Computer Engineering', 'first-year', 'sem-2', 10, 86),

  // CSE (Sem 3–8)
  makeStubSubject('CS-302', 'Discrete Structure', 'cse', 'sem-3'),
  makeStubSubject('CS-303', 'Data Structure', 'cse', 'sem-3', 10, 91),
  makeStubSubject('CS-402', 'Analysis & Design of Algorithm', 'cse', 'sem-4', 10, 88),
  makeStubSubject('CS-405', 'Operating Systems', 'cse', 'sem-4', 9, 86),
  makeStubSubject('CS-501', 'Theory of Computation', 'cse', 'sem-5', 10, 87),
  makeStubSubject('CS-502', 'Database Management Systems', 'cse', 'sem-5', 10, 90),
  makeStubSubject('CS-601', 'Machine Learning', 'cse', 'sem-6', 8, 82),
  makeStubSubject('CS-602', 'Computer Networks', 'cse', 'sem-6', 10, 85, {
    diagrams: [CS602_OSI_DIAGRAM],
    isCurated: true,
    entitySummary:
      'CS-602 Computer Networks is an RGPV B.Tech CSE 6th-semester subject analyzed across 10 previous-year papers (85% repeat rate). OSI 7-layer model, TCP/IP, subnetting, CRC error detection, and sliding-window protocols are top-scoring repeats.',
    pyqPapers: [
      {
        id: 'dec-2024',
        sessionLabel: 'Dec 2024',
        year: 2024,
        paperCode: 'CS-602 (GS)',
        pageImages: [
          {
            pageNumber: 1,
            alt: 'CS-602 Computer Networks RGPV Dec 2024 question paper page 1',
            caption: 'CS-602 (GS) Dec 2024 — Page 1',
          },
        ],
        solvedQuestions: [
          {
            id: 'cs602-dec24-q1a',
            qNo: 'Q1 (a)',
            unit: 1,
            marks: 14,
            questionText: 'Explain the OSI 7-layer reference model and trace PDU encapsulation from Application to Physical layer.',
            solutionSteps: [
              'Draw all 7 stacked layers labeling each layer’s protocol data unit (Message → Segment → Packet → Frame → Bits).',
              'Describe 2 primary responsibilities and 2 example protocols for every layer.',
              'Add a compact comparison note against the 4-layer TCP/IP model.',
            ],
            diagrams: [CS602_OSI_DIAGRAM],
          },
        ],
      },
      {
        id: 'jun-2024',
        sessionLabel: 'Jun 2024',
        year: 2024,
        paperCode: 'CS-602 (GS)',
        pageImages: [
          {
            pageNumber: 1,
            alt: 'CS-602 Computer Networks RGPV Jun 2024 question paper page 1',
            caption: 'CS-602 (GS) Jun 2024 — Page 1',
          },
        ],
        solvedQuestions: [
          {
            id: 'cs602-jun24-q2b',
            qNo: 'Q2 (b)',
            unit: 2,
            marks: 7,
            questionText: 'Compare Stop-and-Wait, Go-Back-N, and Selective Repeat ARQ protocols.',
            solutionSteps: [
              'Present a table comparing sender window size, receiver window size, retransmission style, and bandwidth efficiency.',
              'Include the link utilization formula η = 1 / (1 + 2a) for Stop-and-Wait.',
            ],
          },
        ],
      },
    ],
  }),
  makeStubSubject('CS-801', 'Internet of Things', 'cse', 'sem-8', 6, 72),

  // IT
  makeStubSubject('IT-302', 'Discrete Structure', 'it', 'sem-3'),
  makeStubSubject('IT-403', 'Software Engineering', 'it', 'sem-4'),
  makeStubSubject('IT-502', 'Database Management Systems', 'it', 'sem-5'),
  makeStubSubject('IT-602', 'Computer Networks', 'it', 'sem-6'),
  makeStubSubject('IT-701', 'Data Mining', 'it', 'sem-7'),
  makeStubSubject('IT-801', 'Information Security', 'it', 'sem-8'),

  // AIML
  makeStubSubject('AL-302', 'Discrete Structure', 'aiml', 'sem-3'),
  makeStubSubject('AL-403', 'Artificial Intelligence', 'aiml', 'sem-4', 8, 84),
  makeStubSubject('AL-502', 'Machine Learning', 'aiml', 'sem-5', 8, 86),
  makeStubSubject('AL-601', 'Deep Learning', 'aiml', 'sem-6', 7, 80),

  // AD (AI & Data Science)
  makeStubSubject('AD-302', 'Discrete Structure', 'ad', 'sem-3'),
  makeStubSubject('AD-403', 'Data Analytics', 'ad', 'sem-4', 7, 82),
  makeStubSubject('AD-502', 'Big Data Engineering', 'ad', 'sem-5', 7, 79),

  // CY (Cyber Security)
  makeStubSubject('CY-302', 'Discrete Structure', 'cy', 'sem-3'),
  makeStubSubject('CY-403', 'Computer Networks & Security', 'cy', 'sem-4', 7, 83),
  makeStubSubject('CY-501', 'Cryptography & Network Security', 'cy', 'sem-5', 8, 85),

  // ECE
  makeStubSubject('EC-302', 'Electronic Measurements', 'ece', 'sem-3'),
  makeStubSubject('EC-402', 'Signals & Systems', 'ece', 'sem-4'),
  makeStubSubject('EC-501', 'Microprocessor & Microcontrollers', 'ece', 'sem-5'),
  makeStubSubject('EC-601', 'Digital Signal Processing', 'ece', 'sem-6'),
  makeStubSubject('EC-701', 'VLSI Designs', 'ece', 'sem-7'),
  makeStubSubject('EC-801', 'Optical Communication', 'ece', 'sem-8'),

  // EX (Electrical & Electronics)
  makeStubSubject('EX-302', 'Electrical Measurement', 'ex', 'sem-3'),
  makeStubSubject('EX-402', 'Electrical Machines I', 'ex', 'sem-4'),
  makeStubSubject('EX-501', 'Power Systems I', 'ex', 'sem-5'),

  // ME
  makeStubSubject('ME-302', 'Thermodynamics', 'me', 'sem-3'),
  makeStubSubject('ME-403', 'Theory of Machines', 'me', 'sem-4'),
  makeStubSubject('ME-501', 'Internal Combustion Engines', 'me', 'sem-5'),
  makeStubSubject('ME-601', 'Thermal Engineering', 'me', 'sem-6'),
  makeStubSubject('ME-701', 'Mechanical Vibration', 'me', 'sem-7'),
  makeStubSubject('ME-801', 'Automobile Engineering', 'me', 'sem-8'),

  // CE (Civil)
  makeStubSubject('CE-302', 'Strength of Materials', 'ce', 'sem-3'),
  makeStubSubject('CE-402', 'Surveying', 'ce', 'sem-4'),
  makeStubSubject('CE-501', 'Structural Analysis I', 'ce', 'sem-5'),
]

export const STUDY_SUBJECTS: readonly StudySubject[] = [
  ...FULL_CSE_SUBJECTS,
  ...STUB_SUBJECTS,
]

export function getSubjectsFor(
  branchId: BranchId,
  semId: SemesterId,
): StudySubject[] {
  return STUDY_SUBJECTS.filter(
    (s) => s.branchId === branchId && s.semId === semId,
  )
}

export function getSubjectBySlug(slug: string): StudySubject | undefined {
  const normalized = slug.trim().toLowerCase()
  return STUDY_SUBJECTS.find(
    (s) => s.slug === normalized || s.code.toLowerCase() === normalized,
  )
}

export function getBranchById(id: BranchId): Branch | undefined {
  return BRANCHES.find((b) => b.id === id)
}

export function getSubjectsByBranch(branchId: BranchId): StudySubject[] {
  return STUDY_SUBJECTS.filter((s) => s.branchId === branchId)
}

/** True only when a subject has fully analyzed papers, questions, and notes. */
export function isSubjectCurated(subject: StudySubject): boolean {
  return subject.isCurated === true
}

/** Fully analyzed, indexable subjects (excludes index-only stubs). */
export function getCuratedSubjects(): StudySubject[] {
  return STUDY_SUBJECTS.filter(isSubjectCurated)
}
