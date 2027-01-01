
import mongoose from "mongoose";

const customerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    email: {
      type: String,
      lowercase: true,
      trim: true,
      default: "",
    },

    workspaceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Workspace",
      required: true,
    },

    externalId: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

customerSchema.index({ workspaceId: 1, email: 1 });
customerSchema.index(
  { workspaceId: 1, externalId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      externalId: { $type: "string" },
    },
  }
);

const Customer = mongoose.model("Customer", customerSchema);

export default Customer;
