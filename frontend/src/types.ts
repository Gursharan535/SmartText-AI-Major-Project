// Major Project/ frontend/src/types.ts
export interface User {
  id: string;
  name: string;
  email: string;
  major?: string;
  avatar?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface Chapter {
  id: string;
  title: string;
  extractedText: string;
  uploadDate: string;
}

export interface Summary {
  chapterId: string;
  summary: string;
  keyNotes: string[];
  importantConcepts: string[];
  mindMapData?: {
    center: string;
    branches: {
      label: string;
      subItems: string[];
    }[];
  };
  diagramNotes?: {
    title: string;
    description: string;
    imageUrl?: string;
  }[];
}

export type Difficulty = 'Easy' | 'Moderate' | 'Hard';

export interface Question {
  id: string;
  text: string;
  type: 'MCQ' | 'Short' | 'Long';
  difficulty: Difficulty;
  options?: string[]; // For MCQs
  correctAnswer?: string; // For MCQs
  explanation?: string;
}

export interface MCQ extends Question {
  type: 'MCQ';
  options: string[];
  correctAnswer: string;
}

export interface TestPaper {
  id: string;
  title: string;
  marks: 15 | 25 | 40 | 80;
  questions: Question[];
  generatedAt: string;
}

export interface EvaluationResult {
  score: number;
  total: number;
  correctAnswers: number;
  incorrectAnswers: number;
  details: {
    questionId: string;
    isCorrect: boolean;
    userAnswer: string;
    correctAnswer: string;
    explanation?: string;
  }[];
}
