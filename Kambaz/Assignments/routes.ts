import type { Express, Request, Response } from "express";
import AssignmentsDao from "./dao";
import { requireFaculty } from "../Quizzes/access";

export default function AssignmentRoutes(app: Express) {
  const dao = AssignmentsDao();

  const findAssignmentsForCourse = async (req: Request, res: Response) => {
    const courseId = req.params.courseId as string;
    const assignments = await dao.findAssignmentsForCourse(courseId);
    res.json(assignments);
  };

  const findAssignmentById = async (req: Request, res: Response) => {
    const assignmentId = req.params.assignmentId as string;
    const assignment = await dao.findAssignmentById(assignmentId);
    if (!assignment) {
      res.status(404).json({ message: `Unable to find Assignment with ID ${assignmentId}` });
      return;
    }
    res.json(assignment);
  };

  const createAssignmentForCourse = async (req: Request, res: Response) => {
    if (!requireFaculty(req, res)) return;
    const courseId = req.params.courseId as string;
    const assignment = await dao.createAssignment({ ...req.body, course: courseId });
    res.json(assignment);
  };

  const deleteAssignment = async (req: Request, res: Response) => {
    if (!requireFaculty(req, res)) return;
    const assignmentId = req.params.assignmentId as string;
    await dao.deleteAssignment(assignmentId);
    res.sendStatus(200);
  };

  const updateAssignment = async (req: Request, res: Response) => {
    if (!requireFaculty(req, res)) return;
    const assignmentId = req.params.assignmentId as string;
    await dao.updateAssignment(assignmentId, req.body);
    const assignment = await dao.findAssignmentById(assignmentId);
    if (!assignment) {
      res.status(404).json({ message: `Unable to update Assignment with ID ${assignmentId}` });
      return;
    }
    res.json(assignment);
  };

  app.get("/api/courses/:courseId/assignments", findAssignmentsForCourse);
  app.post("/api/courses/:courseId/assignments", createAssignmentForCourse);
  app.get("/api/assignments/:assignmentId", findAssignmentById);
  app.put("/api/assignments/:assignmentId", updateAssignment);
  app.delete("/api/assignments/:assignmentId", deleteAssignment);
}
