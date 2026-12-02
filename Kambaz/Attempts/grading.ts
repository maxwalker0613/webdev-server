function gradeQuestion(question: any, answer: any) {
  let correct = false;
  if (question.type === "MULTIPLE_CHOICE") {
    correct = answer === question.correctChoiceId;
  } else if (question.type === "TRUE_FALSE") {
    correct = answer === question.correctBoolean;
  } else if (question.type === "FILL_IN_BLANK") {
    const given = String(answer ?? "").trim().toLowerCase();
    correct = (question.possibleAnswers ?? []).some(
      (possible: string) => possible.trim().toLowerCase() === given
    );
  }
  return {
    questionId: question._id,
    answer,
    correct,
    pointsEarned: correct ? Number(question.points) || 0 : 0,
  };
}

export function gradeQuiz(quiz: any, submitted: any[]) {
  const byQuestion = new Map(
    (submitted ?? []).map((item: any) => [item.questionId, item.answer])
  );
  const answers = quiz.questions.map((question: any) =>
    gradeQuestion(question, byQuestion.get(question._id))
  );
  const score = answers.reduce((sum: number, a: any) => sum + a.pointsEarned, 0);
  return { answers, score };
}

export function stripAnswers(questions: any[]) {
  return questions.map(
    ({ correctChoiceId, correctBoolean, possibleAnswers, ...rest }: any) => rest
  );
}
