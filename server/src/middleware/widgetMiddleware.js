
import Workspace from "../models/Workspace.js";

const widgetMiddleware = async (req, res, next) => {
  try {
    const workspaceId = req.headers["x-workspace-id"];
    const origin = req.get("origin");

    if (!workspaceId) {
      return res.status(400).json({
        success: false,
        message: "Workspace ID is required",
      });
    }

    if (!origin) {
      return res.status(403).json({
        success: false,
        message: "Website origin is required",
      });
    }

    const workspace = await Workspace.findOne({
      _id: workspaceId,
      isActive: true,
    });

    if (!workspace) {
      return res.status(404).json({
        success: false,
        message: "Workspace not found",
      });
    }

    let originHost;

    try {
      const parsedOrigin = new URL(origin);

      if (!["http:", "https:"].includes(parsedOrigin.protocol)) {
        throw new Error("Invalid origin protocol");
      }

      originHost = parsedOrigin.hostname.toLowerCase();
    } catch {
      return res.status(403).json({
        success: false,
        message: "Invalid website origin",
      });
    }

    const allowed = workspace.allowedDomains.some((domain) => {
      return domain.toLowerCase() === originHost;
    });

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "This website is not allowed to use the widget",
      });
    }

    req.widgetWorkspaceId = workspace._id.toString();

    next();
  } catch (error) {
    next(error);
  }
};

export default widgetMiddleware;
