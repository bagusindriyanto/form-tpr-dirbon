export type PIC = 'Produksi' | 'MT' | 'Trainer' | 'QC';
export type Shift = '1' | '2';
export type OutputType = 'SPO' | 'GR';
export type Section = 'TPR' | 'Dirbon';
export type Division = 'tpr' | 'dirbon';
export type ProblemAction = 'Start' | 'Finish';

export type LineGroup = {
  value: Section;
  items: string[];
};

export type Leader = {
  name: string;
  nip: string;
  division: string;
  section: string;
  job: string;
};

export type Operator = {
  name: string;
  nip: string;
  division: string;
  section: string;
  job: string;
};

export type Problem = {
  id: number;
  timestamp: string;
  line: string;
  problem: string;
  pic: PIC;
  start: string;
  rowNumber: number;
};

export type Target = {
  date: string;
  line: string;
  shift: Shift;
  spo: string;
  style: string;
  prcs: string[];
  parts: string[];
  size: string;
  molding: number;
  manPower: number;
  workingHour: number;
  leader: Leader['nip'];
  operators: Operator['nip'][];
  target: number;
};

export type StyleGroup = Record<string, Style>;

export type SizeGroup = Record<string, string[]>;

export type TargetPAGroup = Record<string, number>;

export type Style = {
  style: string;
  styleCode: string;
  parts: Record<string, string>;
};

export type TargetFormData = Omit<Target, 'date' | 'manPower'> & {
  isManualTarget?: boolean;
};

export type OutputFormData = {
  line: string;
  shift: Shift;
  // type: OutputType;
  spo: string;
  style: string;
  prcs: string[];
  parts: string[];
  size: string;
  hour: number;
  actual: number;
  repair?: number;
  reject?: number;
};

export type ProblemFormData = {
  line: string;
  hour: number;
  problem: string;
  pic: PIC;
};

export type UpdateProblemData = {
  rowNumber: number;
  action: ProblemAction;
};

export type ActiveTargetEntry = {
  size: string;
  prcs: string[];
  workingHour: number;
  manPower: number;
};

// Key: `${line}|${shift}|${style}|${prcs.join(', ')}`
export type ActiveTargetGroup = Record<string, ActiveTargetEntry[]>;

export type GasFunctions = {
  getMembers: () => { leaders: Leader[]; operators: Operator[] };
  getStyles: () => StyleGroup;
  getSizes: () => SizeGroup;
  getTargets: () => TargetPAGroup;
  getActiveTargetGroups: () => ActiveTargetGroup;
  getProblems: () => Problem[];
  addTarget: (formData: TargetFormData) => void;
  addOutput: (formData: OutputFormData) => void;
  addProblem: (formData: ProblemFormData) => void;
  updateProblem: ({
    rowNumber,
    action,
  }: {
    rowNumber: number;
    action: ProblemAction;
  }) => void;
};
