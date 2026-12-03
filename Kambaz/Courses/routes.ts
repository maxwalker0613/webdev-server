import type { Express, Request, Response } from "express";
import CoursesDao from "./dao";
import EnrollmentsDao from "../Enrollments/dao";

export default function CourseRoutes(app: Express) {
  const dao = CoursesDao();
  const enrollmentsDao = EnrollmentsDao();

  const findAllCourses = async (req: Request, res: Response) => {
    const courses = await dao.findAllCourses();
    res.json(courses);
  };

  const findCoursesForEnrolledUser = async (req: Request, res: Response) => {
    let userId = req.params.userId as string;
    if (userId === "current") {
      const currentUser = req.session["currentUser"];
      if (!currentUser) {
        res.sendStatus(401);
        return;
      }
      userId = currentUser._id;
    }
    const courses = await enrollmentsDao.findCoursesForUser(userId);
    res.json(courses);
  };

  const findCourseById = async (req: Request, res: Response) => {
    const course = await dao.findCourseById(req.params.courseId as string);
    res.json(course);
  };

  const findUsersForCourse = async (req: Request, res: Response) => {
    const users = await enrollmentsDao.findUsersForCourse(
      req.params.courseId as string
    );
    res.json(users);
  };

  const createCourse = async (req: Request, res: Response) => {
    const currentUser = req.session["currentUser"];
    if (!currentUser) {
      res.sendStatus(401);
      return;
    }
    const newCourse = await dao.createCourse(req.body);
    await enrollmentsDao.enrollUserInCourse(currentUser._id, newCourse._id);
    res.json(newCourse);
  };

  const deleteCourse = async (req: Request, res: Response) => {
    const courseId = req.params.courseId as string;
    await enrollmentsDao.unenrollAllUsersFromCourse(courseId);
    await dao.deleteCourse(courseId);
    res.sendStatus(200);
  };

  const updateCourse = async (req: Request, res: Response) => {
    const courseId = req.params.courseId as string;
    await dao.updateCourse(courseId, req.body);
    const course = await dao.findCourseById(courseId);
    if (!course) {
      res.status(404).json({ message: `Unable to update Course with ID ${courseId}` });
      return;
    }
    res.json(course);
  };

  const createCourseRecord = async (req: Request, res: Response) => {
    const course = await dao.createCourse(req.body);
    res.json(course);
  };

  app.get("/api/courses", findAllCourses);
  app.post("/api/courses", createCourseRecord);
  app.get("/api/courses/:courseId", findCourseById);
  app.get("/api/courses/:courseId/users", findUsersForCourse);
  app.get("/api/users/:userId/courses", findCoursesForEnrolledUser);
  app.post("/api/users/current/courses", createCourse);
  app.delete("/api/courses/:courseId", deleteCourse);
  app.put("/api/courses/:courseId", updateCourse);
}
