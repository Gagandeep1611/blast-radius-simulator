import { Schema, model } from "mongoose";

const serviceSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    owner: {
      type: String,
      required: true,
      trim: true,
    },

    criticality: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },

    status: {
      type: String,
      enum: ["healthy", "failed", "impacted"],
      default: "healthy",
    },
  },
  {
    timestamps: true,
  }
);

const Service = model("Service", serviceSchema);

export default Service;