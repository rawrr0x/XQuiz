export interface CachedQuizAttempt {
  id: number;
  userId: number;
  userEmail: string;
  quizId: number;
  quizTitle: string;
  companyId: number;
  companyName: string;
  answers: number;
  rightAnswers: number;
  score: number;
  completedAt: Date;
}
