/**
 * World Legends - Types & Interfaces
 */

export type QuestionCategory = 
  | 'Countries'
  | 'Capital Cities'
  | 'Flags'
  | 'Landmarks'
  | 'Geography'
  | 'World Facts';

export interface TriviaQuestion {
  id: string;
  category: QuestionCategory;
  question: string;
  options: [string, string, string, string]; // Exactly 4 choices
  correctAnswerIndex: number; // 0, 1, 2, or 3
  explanation: string;
}

export interface RoundResult {
  questionId: string;
  category: QuestionCategory;
  userAnswerIndex: number;
  correctAnswerIndex: number;
  isCorrect: boolean;
  timeSpentSeconds: number;
  pointsEarned: number;
}
