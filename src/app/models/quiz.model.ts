// src/app/models/quiz.model.ts

export type QuestionType = 
  | 'single-choice' | 'multi-choice' | 'fill-blank' | 'matching' 
  | 'code-block' | 'cloze-text' | 'sequencing'
  | 'boolean-matrix' | 'hotspot-grid' | 'essay-long';

export interface Option { 
  _id?: string; 
  text: string; 
  image?: string; 
}

export interface MatchingPair { 
  _id?: string; 
  sourceText: string; 
  targetMatchId: string; 
}

export interface ContentNode {
  type: 'text' | 'image';
  value: string; 
  alt?: string;  
}

export interface IQuestion {
  _id: string;
  type: QuestionType;
  text: string;           
  contentNodes?: ContentNode[]; 
  points: number;
  options?: Option[];         
  matchingPairs?: MatchingPair[]; 
  clozeTemplate?: string;   
  matrixRows?: Option[]; 
  clozeBlanksCount?: number;
  tags?: string[];
  difficulty?: 'easy' | 'medium' | 'hard';
  createdBy?: string;
}

export interface IQuiz {
  _id: string;
  title: string;
  description?: string;
  timeLimitMinutes: number;
  questions: string[] | IQuestion[];
  createdBy?: string; 
}