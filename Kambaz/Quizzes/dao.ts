import model from "./model";
import { v4 as uuidv4 } from "uuid";

function prepare(quiz: any) {
  if (Array.isArray(quiz.questions)) {
    quiz.questions = quiz.questions.map((q: any) => ({
      ...q,
      _id: q._id || uuidv4(),
    }));
    quiz.points = quiz.questions.reduce(
      (sum: number, q: any) => sum + (Number(q.points) || 0),
      0
    );
  }
  return quiz;
}

export default function QuizzesDao() {
  function findQuizzesForCourse(courseId: string) {
    return model.find({ course: courseId }).lean();
  }
  function findQuizById(quizId: string) {
    return model.findById(quizId).lean();
  }
  function createQuiz(courseId: string, quiz: any) {
    return model.create(prepare({ ...quiz, _id: uuidv4(), course: courseId }));
  }
  function updateQuiz(quizId: string, quizUpdates: any) {
    return model.updateOne({ _id: quizId }, { $set: prepare(quizUpdates) });
  }
  function deleteQuiz(quizId: string) {
    return model.deleteOne({ _id: quizId });
  }
  return {
    findQuizzesForCourse,
    findQuizById,
    createQuiz,
    updateQuiz,
    deleteQuiz,
  };
}
