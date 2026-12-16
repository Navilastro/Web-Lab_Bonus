import mongoose from 'mongoose';
import { toJSONConfig } from './toJSON.js';

const courseSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Course name is required'],
      trim: true,
      minlength: [2, 'Course name must be at least 2 characters'],
      maxlength: [80, 'Course name must be at most 80 characters'],
    },
    code: {
      type: String,
      required: [true, 'Course code is required'],
      trim: true,
      uppercase: true,
      unique: true,
    },
  },
  {
    timestamps: true,
    toJSON: toJSONConfig,
  }
);

const Course = mongoose.model('Course', courseSchema);

export default Course;
