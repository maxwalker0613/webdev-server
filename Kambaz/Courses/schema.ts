import mongoose from "mongoose";
const courseSchema = new mongoose.Schema(
  {
    _id: String,
    name: String,
    number: String,
    credits: Number,
    description: String,
    department: String,
    term: String,
    startDate: String,
    endDate: String,
    image: String,
  },
  { collection: "courses" }
);
export default courseSchema;
