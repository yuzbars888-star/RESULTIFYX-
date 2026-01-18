
export interface Subject {
  id: string;
  name: string;
  totalMarks: number;
  obtainedMarks: number;
}

export interface GlobalSubject {
  id: string;
  name: string;
  totalMarks: number;
}

export interface Student {
  id: string; // Manual Roll No / ID
  name: string;
  fatherName?: string;
  address?: string;
  dob?: string;
  gender?: string;
  age?: string;
  joiningDate?: string;
  schoolName?: string;
  photo?: string; // base64 student picture
  subjects: Subject[];
  totalObtained: number;
  totalMax: number;
  percentage: number;
  grade: string;
  remarksEn: string;
  remarksUr: string;
  position?: number;
}

export enum Language {
  EN = 'en',
  UR = 'ur'
}

export type SortField = 'name' | 'percentage' | 'grade' | 'position';
export type SortOrder = 'asc' | 'desc';
