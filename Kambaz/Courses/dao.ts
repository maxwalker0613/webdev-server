import model from "./model";
import { v4 as uuidv4 } from "uuid";

export default function CoursesDao(db: any) {
  function findAllCourses() {
    return model.find();
  }
  async function findCoursesForEnrolledUser(userId: string) {
    const { enrollments } = db;
    const courses = await model.find();
    return courses.filter((course: any) =>
      enrollments.some(
        (enrollment: any) =>
          enrollment.user === userId && enrollment.course === course._id
      )
    );
  }
  function findCourseById(courseId: string) {
    return model.findById(courseId);
  }
  function createCourse(course: any) {
    const newCourse = { ...course, _id: uuidv4() };
    return model.create(newCourse);
  }
  async function deleteCourse(courseId: string) {
    db.enrollments = db.enrollments.filter(
      (enrollment: any) => enrollment.course !== courseId
    );
    return model.deleteOne({ _id: courseId });
  }
  function updateCourse(courseId: string, courseUpdates: any) {
    return model.updateOne({ _id: courseId }, { $set: courseUpdates });
  }
  return {
    findAllCourses,
    findCoursesForEnrolledUser,
    findCourseById,
    createCourse,
    deleteCourse,
    updateCourse,
  };
}
