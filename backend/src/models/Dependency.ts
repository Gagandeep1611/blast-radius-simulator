import { Schema, model } from "mongoose";

/**
 * Represents a dependency relationship
 * between two services.
 */
const dependencySchema = new Schema(
  {
    sourceServiceId: {
      type: Schema.Types.ObjectId,
      ref: "Service",
      required: true,
    },

    targetServiceId: {
      type: Schema.Types.ObjectId,
      ref: "Service",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate dependency relationships
dependencySchema.index(
  {
    sourceServiceId: 1,
    targetServiceId: 1,
  },
  {
    unique: true,
  }
);

const Dependency = model(
  "Dependency",
  dependencySchema
);

export default Dependency;