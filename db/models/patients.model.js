import mongoose from "mongoose";

const patientSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
    },

    phoneNumber: {
      type: String,
      required: true,
      trim: true,
      // unique: true,
    },

    age: {
      type: Number,
      required: true,
      min: 1,
    },

    gender: {
      type: String,
      required: true,
      enum: ["male", "female"],
    },

    governorate: {
      type: String,
      required: true,
      trim: true,
    },

    city: {
      type: String,
      required: true,
      trim: true,
    },

    preferredDaysForVisit: [
      {
        type: String,
        enum: ["sat", "sun", "mon", "tue", "wed", "thu"],
      },
    ],

    sufferingFrom: {
      type: String,
      required: true,
      enum: [
        "tooth pain",
        "pain with cold or hot",
        "severe pain at night",
        "food gets stuck",
        "bleeding gums",
        "gum swelling",
        "need cleaning",
        "need extraction",
        "wisdom tooth pain",
        "checkup",
        "other",
      ],
    },

    caseDetails: {
      type: String,
      trim: true,
      default: "",
    },

    xRayPhoto: {
      type: String, // image path or cloud url
      default: "",
    },

    role: {
      type: String,
      default: "patient",
    },
  },
  {
    timestamps: false,
    versionKey:false,
    
  }
);

export const PatientModel = mongoose.model("Patient", patientSchema);