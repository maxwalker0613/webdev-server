import type { Express, Request, Response } from "express";
import QuizzesDao from "./dao";
import AttemptsDao from "../Attempts/dao";
import { isFaculty } from "./access";

export default function QuizRoutes(app: Express) {
  const dao = QuizzesDao();
  const attemptsDao = AttemptsDao();

  const requireFaculty = (req: Request, res: Response) => {
    const currentUser = req.session["currentUser"];
    if (!currentUser) {
      res.sendStatus(401);
      return false;
    }
    if (!isFaculty(currentUser)) {
      res.sendStatus(403);
      return false;
    }
    return true;
  };

  const summarize = (quiz: any, faculty: boolean) => {
    const { questions, accessCode, ...rest } = quiz;
    const summary: any = { ...rest, questionCount: questions?.length ?? 0 };
    if (faculty) summary.accessCode = accessCode;
    else summary.hasAccessCode = Boolean(accessCode);
    return summary;
  };

  const findQuizzesForCourse = async (req: Request, res: Response) => {
    const currentUser = req.session["currentUser"];
    if (!currentUser) {
      res.sendStatus(401);
      return;
    }
    const faculty = isFaculty(currentUser);
    const quizzes = await dao.findQuizzesForCourse(req.params.courseId as string);
    const visible = faculty ? quizzes : quizzes.filter((quiz: any) => quiz.published);
    const summaries = visible.map((quiz: any) => summarize(quiz, faculty));
    if (!faculty) {
      const attempts = await attemptsDao.findAttemptsForUser(
        currentUser._id,
        visible.map((quiz: any) => quiz._id)
      );
      const last = new Map<string, any>();
      const used = new Map<string, number>();
      attempts.forEach((attempt: any) => {
        last.set(attempt.quiz, attempt);
        used.set(attempt.quiz, (used.get(attempt.quiz) ?? 0) + 1);
      });
      summaries.forEach((summary: any) => {
        summary.lastScore = last.get(summary._id)?.score ?? null;
        summary.attemptsUsed = used.get(summary._id) ?? 0;
      });
    }
    res.json(summaries);
  };

  const findQuizById = async (req: Request, res: Response) => {
    const currentUser = req.session["currentUser"];
    if (!currentUser) {
      res.sendStatus(401);
      return;
    }
    const quizId = req.params.quizId as string;
    const quiz = await dao.findQuizById(quizId);
    if (!quiz) {
      res.status(404).json({ message: `Unable to find Quiz with ID ${quizId}` });
      return;
    }
    if (isFaculty(currentUser)) {
      res.json(quiz);
      return;
    }
    if (!quiz.published) {
      res.sendStatus(403);
      return;
    }
    res.json(summarize(quiz, false));
  };

  const createQuiz = async (req: Request, res: Response) => {
    if (!requireFaculty(req, res)) return;
    const quiz = await dao.createQuiz(req.params.courseId as string, req.body);
    res.json(quiz);
  };

  const updateQuiz = async (req: Request, res: Response) => {
    if (!requireFaculty(req, res)) return;
    const quizId = req.params.quizId as string;
    const { _id, course, ...updates } = req.body;
    await dao.updateQuiz(quizId, updates);
    const quiz = await dao.findQuizById(quizId);
    if (!quiz) {
      res.status(404).json({ message: `Unable to update Quiz with ID ${quizId}` });
      return;
    }
    res.json(quiz);
  };

  const deleteQuiz = async (req: Request, res: Response) => {
    if (!requireFaculty(req, res)) return;
    const quizId = req.params.quizId as string;
    await attemptsDao.deleteAttemptsForQuiz(quizId);
    await dao.deleteQuiz(quizId);
    res.sendStatus(200);
  };

  app.get("/api/courses/:courseId/quizzes", findQuizzesForCourse);
  app.post("/api/courses/:courseId/quizzes", createQuiz);
  app.get("/api/quizzes/:quizId", findQuizById);
  app.put("/api/quizzes/:quizId", updateQuiz);
  app.delete("/api/quizzes/:quizId", deleteQuiz);
}
