# Kambaz Quizzes (server)

Final project API for CS 5610 Web Development, Fall 2026. Author: Yuxin Li, Section 09 (individual project).

* API: https://webdev-server-project-7yvu.onrender.com
* Client repository: https://github.com/maxwalker0613/webdev-client/tree/project

## Stack

Express 5, TypeScript run with tsx, Mongoose 9, express-session, MongoDB Atlas.

## Run locally

1. npm install
2. Copy .env.example to .env and fill in the values
3. npm run dev

Environment variables: SERVER_ENV, CLIENT_URL, SERVER_URL, SESSION_SECRET, DATABASE_CONNECTION_STRING.

## Quiz API

| Method | Path | Who |
|---|---|---|
| GET | /api/courses/:courseId/quizzes | Signed in users |
| POST | /api/courses/:courseId/quizzes | Faculty |
| GET | /api/quizzes/:quizId | Signed in users |
| PUT | /api/quizzes/:quizId | Faculty |
| DELETE | /api/quizzes/:quizId | Faculty |
| POST | /api/quizzes/:quizId/start | Student |
| POST | /api/quizzes/:quizId/attempts | Student |
| GET | /api/quizzes/:quizId/results | Student |
| POST | /api/quizzes/:quizId/preview | Faculty |

Students receive quizzes without correct answers, and all grading happens on the server.

## Data model

Collections: users, courses, modules, enrollments, assignments, quizzes (with embedded questions), and attempts (one document per student submission).
