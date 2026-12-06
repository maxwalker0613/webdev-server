import type { Express, Request, Response } from "express";
import ModulesDao from "./dao";
import { requireFaculty } from "../Quizzes/access";

export default function ModuleRoutes(app: Express) {
  const dao = ModulesDao();

  const findModulesForCourse = async (req: Request, res: Response) => {
    const courseId = req.params.courseId as string;
    const modules = await dao.findModulesForCourse(courseId);
    res.json(modules);
  };

  const createModuleForCourse = async (req: Request, res: Response) => {
    if (!requireFaculty(req, res)) return;
    const courseId = req.params.courseId as string;
    const created = await dao.createModule({ ...req.body, course: courseId });
    res.json(created);
  };

  const deleteModule = async (req: Request, res: Response) => {
    if (!requireFaculty(req, res)) return;
    const moduleId = req.params.moduleId as string;
    await dao.deleteModule(moduleId);
    res.sendStatus(200);
  };

  const updateModule = async (req: Request, res: Response) => {
    if (!requireFaculty(req, res)) return;
    const moduleId = req.params.moduleId as string;
    await dao.updateModule(moduleId, req.body);
    const module = await dao.findModuleById(moduleId);
    if (!module) {
      res.status(404).json({ message: `Unable to update Module with ID ${moduleId}` });
      return;
    }
    res.json(module);
  };

  app.get("/api/courses/:courseId/modules", findModulesForCourse);
  app.post("/api/courses/:courseId/modules", createModuleForCourse);
  app.delete("/api/modules/:moduleId", deleteModule);
  app.put("/api/modules/:moduleId", updateModule);
}
