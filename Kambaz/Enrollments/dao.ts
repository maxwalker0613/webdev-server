import model from "./model";
import "../Courses/model";
import "../Users/model";

export default function EnrollmentsDao() {
  async function findCoursesForUser(userId: string) {
    const enrollments = await model.find({ user: userId }).populate("course");
    return enrollments.map((enrollment: any) => enrollment.course).filter(Boolean);
  }
  async function findUsersForCourse(courseId: string) {
    const enrollments = await model.find({ course: courseId }).populate("user");
    return enrollments.map((enrollment: any) => enrollment.user).filter(Boolean);
  }
  async function enrollUserInCourse(userId: string, courseId: string) {
    const existing = await model.findOne({ user: userId, course: courseId });
    if (existing) return existing;
    return model.create({
      user: userId,
      course: courseId,
      _id: `${userId}-${courseId}`,
    });
  }
  function unenrollUserFromCourse(userId: string, courseId: string) {
    return model.deleteOne({ user: userId, course: courseId });
  }
  function unenrollAllUsersFromCourse(courseId: string) {
    return model.deleteMany({ course: courseId });
  }
  return {
    findCoursesForUser,
    findUsersForCourse,
    enrollUserInCourse,
    unenrollUserFromCourse,
    unenrollAllUsersFromCourse,
  };
}
