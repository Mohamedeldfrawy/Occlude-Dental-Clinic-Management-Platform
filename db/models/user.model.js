import mongoose from "mongoose";

const studentSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[a-zA-Z0-9._%+-]+@.+\.edu(\.eg)?$/, "Invalid university email"]
    
    },

    studentIdCard: {
      type: String, // store image path or cloud URL
      required: true,
      trim: true,
    },

    
    universityName: {
      type: String,
      required: true,
      trim: true,
    },

    academicLevel: {
      type: String,
      required: true,
      enum: [
        "Level 1",
        "Level 2",
        "Level 3",
        "Level 4",
        "Level 5",
      ],
    },

    governorate: {
      type: String,
      required: true,
      trim: true,
    },

    phoneNumber: {
      type: String,
      required: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      minlength: 6,
    },

   

    role: {
      type: String,
      default: "student",
    },
  },
  {
    timestamps: true,
  }
);

export const StudentModel = mongoose.model("Student", studentSchema);

 