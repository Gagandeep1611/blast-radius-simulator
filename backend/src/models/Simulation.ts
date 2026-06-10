import { Schema, model } from "mongoose";

/**
 * Represents a historical failure simulation
 * and its resulting blast radius analysis.
 */
const simulationSchema = new Schema(
  {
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
      enum: [
        "Low",
        "Medium",
        "High",
        "Critical",
      ],
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const Simulation = model(
  "Simulation",
  simulationSchema
);

export default Simulation;