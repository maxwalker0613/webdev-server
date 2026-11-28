import model from "./model";
import { v4 as uuidv4 } from "uuid";

export default function AssignmentsDao() {
  function findAssignmentsForCourse(courseId: string) {
    return model.find({ course: courseId });
  }
  function findAssignmentById(assignmentId: string) {
    return model.findById(assignmentId);
  }
  function createAssignment(assignment: any) {
    const newAssignment = { ...assignment, _id: uuidv4() };
    return model.create(newAssignment);
  }
  function deleteAssignment(assignmentId: string) {
    return model.deleteOne({ _id: assignmentId });
  }
  function updateAssignment(assignmentId: string, assignmentUpdates: any) {
    return model.updateOne({ _id: assignmentId }, { $set: assignmentUpdates });
  }
  return {
    findAssignmentsForCourse,
    findAssignmentById,
    createAssignment,
    deleteAssignment,
    updateAssignment,
  };
}
