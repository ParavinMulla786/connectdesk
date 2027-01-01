
import mongoose from "mongoose";

const workspaceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Workspace name is required"],
      trim: true,
      maxlength: 100,
    },

    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    website: {
      type: String,
      trim: true,
      default: "",
    },

    allowedDomains: {
      type: [String],
      default: [],
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

workspaceSchema.index({ ownerId: 1 });

const Workspace = mongoose.model("Workspace", workspaceSchema);

export default Workspace;
