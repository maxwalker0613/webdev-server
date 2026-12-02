import mongoose from "mongoose";

const answerSchema = new mongoose.Schema(
  {
    questionId: String,
    answer: mongoose.Schema.Types.Mixed,
    correct: Boolean,
    pointsEarned: Number,
  },
  { _id: false }
);

const attemptSchema = new mongoose.Schema(
  {
    _id: String,
    quiz: { type: String, ref: "QuizModel", required: true },
    user: { type: String, ref: "UserModel", required: true },
    attemptNumber: Number,
    answers: [answerSchema],
    score: Number,
    startedAt: Date,
    submittedAt: Date,
  },
  { collection: "attempts" }
);
attemptSchema.index({ quiz: 1, user: 1, attemptNumber: 1 }, { unique: true });
export default attemptSchema;