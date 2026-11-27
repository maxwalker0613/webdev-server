import model from "./model";
import { v4 as uuidv4 } from "uuid";

export default function UsersDao() {
  const createUser = (user: any) => {
    const newUser = { ...user, _id: uuidv4() };
    return model.create(newUser);
  };
  const findAllUsers = () => model.find();
  const findUserById = (userId: string) => model.findById(userId);
  const findUserByUsername = (username: string) =>
    model.findOne({ username: username });
  const findUserByCredentials = (username: string, password: string) =>
    model.findOne({ username, password });
  const updateUser = (userId: string, user: any) =>
    model.updateOne({ _id: userId }, { $set: user });
  const deleteUser = (userId: string) => model.deleteOne({ _id: userId });
  return {
    createUser,
    findAllUsers,
    findUserById,
    findUserByUsername,
    findUserByCredentials,
    updateUser,
    deleteUser,
  };
}
