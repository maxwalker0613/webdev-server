import model from "./model";
import { v4 as uuidv4 } from "uuid";

export default function ModulesDao() {
  function findModulesForCourse(courseId: string) {
    return model.find({ course: courseId });
  }
  function findModuleById(moduleId: string) {
    return model.findById(moduleId);
  }
  function createModule(module: any) {
    const newModule = { ...module, _id: uuidv4() };
    return model.create(newModule);
  }
  function deleteModule(moduleId: string) {
    return model.deleteOne({ _id: moduleId });
  }
  function updateModule(moduleId: string, moduleUpdates: any) {
    return model.updateOne({ _id: moduleId }, { $set: moduleUpdates });
  }
  return {
    findModulesForCourse,
    findModuleById,
    createModule,
    deleteModule,
    updateModule,
  };
}
