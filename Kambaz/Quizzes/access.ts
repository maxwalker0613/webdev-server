export const isFaculty = (user: any) =>
  user?.role === "FACULTY" || user?.role === "ADMIN";
