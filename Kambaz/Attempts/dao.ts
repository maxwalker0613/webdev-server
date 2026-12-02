import model from "./model";
import { v4 as uuidv4 } from "uuid";

export default function AttemptsDao() {
  function findAttemptsForUser(userId: string, quizIds: string[]) {
    return model
      .find({ user: userId, quiz: { $in: quizIds } })
      .sort({ attemptNumber: 1 })
      .lean();
  }
  function findLastAttempt(quizId: string, userId: string) {
    return model
      .findOne({ quiz: quizId, user: userId })
      .sort({ attemptNumber: -1 })
      .lean();
  }
  function countAttempts(quizId: string, userId: string) {
    return model.countDocuments({ quiz: quizId, user: userId });
  }
  function createAttempt(attempt: any) {
    return model.create({ ...attempt, _id: uuidv4() });
  }
  function deleteAttemptsForQuiz(quizId: string) {
    return model.deleteMany({ quiz: quizId });
  }
  return {
    findAttemptsForUser,
    findLastAttempt,
    countAttempts,
    createAttempt,
    deleteAttemptsForQuiz,
  };
}
