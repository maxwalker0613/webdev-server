import model from "./model";
import { v4 as uuidv4 } from "uuid";

export default function CoursesDao() {
  function findAllCourses() {
    return model.find();
  }
  function findCourseById(courseId: string) {
    return model.findById(courseId);
  }
  function createCourse(course: any) {
    const newCourse = { ...course, _id: uuidv4() };
    return model.create(newCourse);
  }
  function deleteCourse(courseId: string) {
    return model.deleteOne({ _id: courseId });
  }
  function updateCourse(courseId: string, courseUpdates: any) {
    return model.updateOne({ _id: courseId }, { $set: courseUpdates });
  }
  return {
    findAllCourses,
    findCourseById,
    createCourse,
    deleteCourse,
    updateCourse,
  };
}
