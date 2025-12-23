export interface ClassInfo {
  id: string;
  name: string;
  grade: string;
  totalScore: number;
  ranking: number;
  lastUpdated: string;
}

export interface ScoreRecord {
  id: string;
  classId: string;
  classname: string;
  score: number;
  reason: string;
  operator: string;
  time: string;
  type: 'add' | 'subtract';
}

export interface ScoreHistory {
  classId: string;
  records: ScoreRecord[];
}

export interface ScoreContextType {
  classes: ClassInfo[];
  addScore: (classId: string, score: number, reason: string, operator: string) => void;
  subtractScore: (classId: string, score: number, reason: string, operator: string) => void;
  getClassHistory: (classId: string) => ScoreRecord[];
  searchClass: (keyword: string) => ClassInfo[];
  sortByScore: () => void;
  exportData: () => void;
  importData: (data: any) => void;
  resetAllScores: () => void;
}

export interface FilterOptions {
  grade?: string;
  search?: string;
  sortBy?: 'score' | 'name' | 'ranking';
  sortOrder?: 'asc' | 'desc';
}
