import type { Request, Response } from "express";

export const isFaculty = (user: any) =>
  user?.role === "FACULTY" || user?.role === "ADMIN";

export function requireFaculty(req: Request, res: Response) {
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
}
