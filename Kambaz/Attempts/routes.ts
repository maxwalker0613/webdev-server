import type { Express, Request, Response } from "express";
import AttemptsDao from "./dao";
import QuizzesDao from "../Quizzes/dao";
import { isFaculty } from "../Quizzes/access";
import { gradeQuiz, stripAnswers } from "./grading";

export default function AttemptRoutes(app: Express) {
  const dao = AttemptsDao();
  const quizzesDao = QuizzesDao();

  const attemptsAllowed = (quiz: any) =>
    quiz.multipleAttempts ? Number(quiz.howManyAttempts) || 1 : 1;

  const availabilityError = (quiz: any) => {
    const now = new Date();
    if (quiz.availableDate && now < new Date(quiz.availableDate)) {
      return "Quiz is not available yet";
    }
    if (quiz.untilDate && now > new Date(quiz.untilDate)) {
      return "Quiz is closed";
    }
    return null;
  };

  const openQuizForStudent = async (req: Request, res: Response, accessCode?: string) => {
    const user = req.session["currentUser"];
    if (!user) {
      res.sendStatus(401);
      return null;
    }
    if (isFaculty(user)) {
      res.status(403).json({ message: "Faculty use the preview" });
      return null;
    }
    const quiz = await quizzesDao.findQuizById(req.params.quizId as string);
    if (!quiz || !quiz.published) {
      res.status(404).json({ message: "Quiz not found" });
      return null;
    }
    const unavailable = availabilityError(quiz);
    if (unavailable) {
      res.status(403).json({ message: unavailable });
      return null;
    }
    if (quiz.accessCode && quiz.accessCode !== accessCode) {
      res.status(403).json({ message: "Incorrect access code" });
      return null;
    }
    const used = await dao.countAttempts(quiz._id, user._id);
    if (used >= attemptsAllowed(quiz)) {
      res.status(403).json({ message: "No attempts remaining" });
      return null;
    }
    return { user, quiz, used };
  };

  const startQuiz = async (req: Request, res: Response) => {
    const opened = await openQuizForStudent(req, res, req.body.accessCode);
    if (!opened) return;
    res.json({
      attemptNumber: opened.used + 1,
      questions: stripAnswers(opened.quiz.questions),
    });
  };

  const submitAttempt = async (req: Request, res: Response) => {
    const opened = await openQuizForStudent(req, res, req.body.accessCode);
    if (!opened) return;
    const { user, quiz, used } = opened;
    const { answers, score } = gradeQuiz(quiz, req.body.answers);
    const attempt = await dao.createAttempt({
      quiz: quiz._id,
      user: user._id,
      attemptNumber: used + 1,
      answers,
      score,
      startedAt: req.body.startedAt ? new Date(req.body.startedAt) : new Date(),
      submittedAt: new Date(),
    });
    res.json(attempt);
  };

  const findResults = async (req: Request, res: Response) => {
    const user = req.session["currentUser"];
    if (!user) {
      res.sendStatus(401);
      return;
    }
    const quiz = await quizzesDao.findQuizById(req.params.quizId as string);
    if (!quiz || !quiz.published) {
      res.status(404).json({ message: "Quiz not found" });
      return;
    }
    const attempt = await dao.findLastAttempt(quiz._id, user._id);
    const attemptsUsed = await dao.countAttempts(quiz._id, user._id);
    const reveal = Boolean(attempt) && quiz.showCorrectAnswers !== "NEVER";
    res.json({
      attempt,
      attemptsUsed,
      attemptsAllowed: attemptsAllowed(quiz),
      questions: reveal ? quiz.questions : stripAnswers(quiz.questions),
    });
  };

  const previewQuiz = async (req: Request, res: Response) => {
    const user = req.session["currentUser"];
    if (!user) {
      res.sendStatus(401);
      return;
    }
    if (!isFaculty(user)) {
      res.sendStatus(403);
      return;
    }
    const quiz = await quizzesDao.findQuizById(req.params.quizId as string);
    if (!quiz) {
      res.status(404).json({ message: "Quiz not found" });
      return;
    }
    const { answers, score } = gradeQuiz(quiz, req.body.answers);
    res.json({ answers, score, questions: quiz.questions });
  };

  app.post("/api/quizzes/:quizId/start", startQuiz);
  app.post("/api/quizzes/:quizId/attempts", submitAttempt);
  app.get("/api/quizzes/:quizId/results", findResults);
  app.post("/api/quizzes/:quizId/preview", previewQuiz);
}
