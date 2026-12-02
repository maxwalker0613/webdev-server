import type { Express, Request, Response } from "express";
import UsersDao from "./dao";

export default function UserRoutes(app: Express) {
  const dao = UsersDao();

  const signup = async (req: Request, res: Response) => {
    const user = await dao.findUserByUsername(req.body.username);
    if (user) {
      res.status(400).json({ message: "Username already in use" });
      return;
    }
    const role = req.body.role === "FACULTY" ? "FACULTY" : "STUDENT";
    const currentUser = await dao.createUser({ ...req.body, role });
    req.session["currentUser"] = currentUser;
    res.json(currentUser);
  };

  const signin = async (req: Request, res: Response) => {
    const { username, password } = req.body;
    const currentUser = await dao.findUserByCredentials(username, password);
    if (currentUser) {
      req.session["currentUser"] = currentUser;
      res.json(currentUser);
    } else {
      res.status(401).json({ message: "Unable to login. Try again later." });
    }
  };

  const profile = async (req: Request, res: Response) => {
    const currentUser = req.session["currentUser"];
    if (!currentUser) {
      res.sendStatus(401);
      return;
    }
    res.json(currentUser);
  };

  const signout = async (req: Request, res: Response) => {
    req.session.destroy(() => {
      res.sendStatus(200);
    });
  };

  const updateUser = async (req: Request, res: Response) => {
    const userId = req.params.userId as string;
    await dao.updateUser(userId, req.body);
    const updatedUser = await dao.findUserById(userId);
    const currentUser = req.session["currentUser"];
    if (currentUser && currentUser._id === userId) {
      req.session["currentUser"] = updatedUser;
    }
    res.json(updatedUser);
  };

  const findAllUsers = async (req: Request, res: Response) => {
    const { role, name } = req.query;
    if (role) {
      res.json(await dao.findUsersByRole(role as string));
      return;
    }
    if (name) {
      res.json(await dao.findUsersByPartialName(name as string));
      return;
    }
    res.json(await dao.findAllUsers());
  };

  const findUserById = async (req: Request, res: Response) => {
    const user = await dao.findUserById(req.params.userId as string);
    res.json(user);
  };

  const createUser = async (req: Request, res: Response) => {
    const user = await dao.createUser(req.body);
    res.json(user);
  };

  const deleteUser = async (req: Request, res: Response) => {
    const status = await dao.deleteUser(req.params.userId as string);
    res.json(status);
  };

  app.post("/api/users/signup", signup);
  app.post("/api/users/signin", signin);
  app.post("/api/users/signout", signout);
  app.post("/api/users/profile", profile);
  app.get("/api/users", findAllUsers);
  app.post("/api/users", createUser);
  app.get("/api/users/:userId", findUserById);
  app.put("/api/users/:userId", updateUser);
  app.delete("/api/users/:userId", deleteUser);
}
