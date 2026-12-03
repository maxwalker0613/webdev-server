import type { Express, Request, Response } from "express";
import mongoose from "mongoose";
import TodoRoutes from "./todos/routes";

export default function Lab6(app: Express) {
  app.get("/lab6/status", (_req: Request, res: Response) => {
    const configured = Boolean(process.env.DATABASE_CONNECTION_STRING);
    const status: any = {
      mongo: mongoose.connection.readyState === 1,
      readyState: mongoose.connection.readyState,
      configured,
      database: mongoose.connection.name,
    };
    if (!configured) status.note = "DATABASE_CONNECTION_STRING not set";
    res.json(status);
  });
  TodoRoutes(app);
}
