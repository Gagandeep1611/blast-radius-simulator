import { Schema, model } from "mongoose";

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

const Dependency = model("Dependency", dependencySchema);

export default Dependency;