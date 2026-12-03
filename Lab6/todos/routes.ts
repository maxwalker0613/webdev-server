import type { Express, Request, Response } from "express";
import { v4 as uuidv4 } from "uuid";
import model from "./model";

export default function TodoRoutes(app: Express) {
  const findTodos = async (req: Request, res: Response) => {
    const { completed } = req.query;
    const filter: any = {};
    if (completed === "true") filter.completed = true;
    if (completed === "false") filter.completed = false;
    res.json(await model.find(filter));
  };
  const findCompletedTodos = async (_req: Request, res: Response) => {
    res.json(await model.find({ completed: true }));
  };
  const findTodoById = async (req: Request, res: Response) => {
    const todo = await model.findById(req.params.id as string);
    if (!todo) {
      res.status(404).json({ message: "Todo not found" });
      return;
    }
    res.json(todo);
  };
  const createTodo = async (req: Request, res: Response) => {
    const todo = await model.create({ completed: false, ...req.body, _id: uuidv4() });
    res.json(todo);
  };
  const updateTodo = async (req: Request, res: Response) => {
    const id = req.params.id as string;
    await model.updateOne({ _id: id }, { $set: req.body });
    const todo = await model.findById(id);
    if (!todo) {
      res.status(404).json({ message: "Todo not found" });
      return;
    }
    res.json(todo);
  };
  const deleteTodo = async (req: Request, res: Response) => {
    const status = await model.deleteOne({ _id: req.params.id as string });
    res.json(status);
  };

  app.get("/lab6/todos", findTodos);
  app.get("/lab6/todos/completed", findCompletedTodos);
  app.get("/lab6/todos/:id", findTodoById);
  app.post("/lab6/todos", createTodo);
  app.put("/lab6/todos/:id", updateTodo);
  app.delete("/lab6/todos/:id", deleteTodo);
}
