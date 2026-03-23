export const quizCreateData = {
  title: 'quiz_1',
  description: 'description for quiz',
  completionFrequency: 1,
  questions: [
    {
      title: 'question_1',
      answers: [
        {
          title: 'answers_1',
          type: 'CORRECT',
        },
        {
          title: 'answers_2',
          type: 'INCORRECT',
        },
      ],
      maxAnswersCount: 1,
    },
    {
      title: 'question_2',
      answers: [
        {
          title: 'answers_3',
          type: 'INCORRECT',
        },
        {
          title: 'answers_4',
          type: 'CORRECT',
        },
      ],
      maxAnswersCount: 1,
    },
  ],
};

export const quizSubmitData = {
  quizId: 1,
  questions: [
    {
      questionId: 1,
      answers: [
        {
          answerId: 1,
        },
      ],
      maxAnswersCount: 1,
    },
    {
      questionId: 2,
      answers: [
        {
          answerId: 3,
        },
      ],
      maxAnswersCount: 1,
    },
  ],
};

export const mockedQuiz = {
  id: 1,
  title: 'quiz_1',
  description: 'description for quiz',
  completionFrequency: 1,
  companyId: 1,
  questions: [
    {
      id: 1,
      title: 'question_1',
      quizId: 1,
      answers: [
        {
          id: 1,
          title: 'answers_1 for question 1',
          type: 'CORRECT',
          questionId: 1,
        },
        {
          id: 2,
          title: 'answers_2 for question 1',
          type: 'INCORRECT',
          questionId: 1,
        },
      ],
      maxAnswersCount: 1,
    },
    {
      id: 2,
      title: 'question_2',
      quizId: 1,
      answers: [
        {
          id: 3,
          title: 'answers_1 for question 2',
          type: 'INCORRECT',
          questionId: 1,
        },
        {
          id: 4,
          title: 'answers_2 for question 2',
          type: 'CORRECT',
          questionId: 1,
        },
      ],
      maxAnswersCount: 1,
    },
  ],
};

export const mockedQuizAttempt = {
  id: 1,
  userId: 2,
  userEmail: 'member@gmail.com',
  quizId: 1,
  quizTitle: 'quiz_1',
  companyId: 1,
  companyName: 'company_1',
  answers: 2,
  rightAnswers: 1,
  score: 0.5,
};
