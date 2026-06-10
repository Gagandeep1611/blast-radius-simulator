import { Schema, model } from "mongoose";

const simulationSchema = new Schema({
  failedServices: [
    {
      type: Schema.Types.ObjectId,
      ref: "Service",
      required: true,
    },
  ],

  impactedServices: [
    {
      type: Schema.Types.ObjectId,
      ref: "Service",
      required: true,
    },
  ],

  dependencyPaths: {
    type: [[String]],
    default: [],
  },
  dependencyDepth: {
    type: Number,
    required: true,
  },
  affectedCount: {
    type: Number,
    required: true,
  },
  severityScore: {
    type: Number,
    required: true,
  },

  severityLevel: {
    type: String,
    required: true,
  },
}, {
  timestamps: true,
});

const Simulation = model("Simulation", simulationSchema);

export default Simulation;