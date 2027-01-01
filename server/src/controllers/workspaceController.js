
import Workspace from "../models/Workspace.js";

// GET /api/workspaces/me
// Get the logged-in user's workspace.
export const getMyWorkspace = async (req, res, next) => {
  try {
    const workspace = await Workspace.findOne({
      _id: req.user.workspaceId,
      isActive: true,
    }).select("-__v");

    if (!workspace) {
      return res.status(404).json({
        success: false,
        message: "Workspace not found.",
      });
    }

    return res.status(200).json({
      success: true,
      workspace,
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/workspaces/me
// Update workspace details and allowed domains.
export const updateMyWorkspace = async (req, res, next) => {
  try {
    const { name, website, allowedDomains } = req.body;

    const workspace = await Workspace.findOne({
      _id: req.user.workspaceId,
      isActive: true,
    });

    if (!workspace) {
      return res.status(404).json({
        success: false,
        message: "Workspace not found.",
      });
    }

    // Validate and update workspace name.
    if (name !== undefined) {
      if (
        typeof name !== "string" ||
        !name.trim() ||
        name.trim().length > 100
      ) {
        return res.status(400).json({
          success: false,
          message: "Workspace name must contain 1 to 100 characters.",
        });
      }

      workspace.name = name.trim();
    }

    // Validate and update website URL.
    if (website !== undefined) {
      if (typeof website !== "string") {
        return res.status(400).json({
          success: false,
          message: "Website must be a string.",
        });
      }

      const websiteValue = website.trim();

      if (websiteValue.length > 2048) {
        return res.status(400).json({
          success: false,
          message: "Website URL is too long.",
        });
      }

      if (!websiteValue) {
        workspace.website = "";
      } else {
        try {
          const urlValue = websiteValue.includes("://")
            ? websiteValue
            : `https://${websiteValue}`;

          const parsed = new URL(urlValue);

          if (
            !["http:", "https:"].includes(parsed.protocol) ||
            !parsed.hostname ||
            parsed.username ||
            parsed.password
          ) {
            throw new Error("Invalid website URL");
          }

          workspace.website = parsed.toString();
        } catch {
          return res.status(400).json({
            success: false,
            message:
              "Please enter a valid HTTP or HTTPS website URL.",
          });
        }
      }
    }

    // Validate and update allowed domains.
    if (allowedDomains !== undefined) {
      if (!Array.isArray(allowedDomains)) {
        return res.status(400).json({
          success: false,
          message: "Allowed domains must be an array.",
        });
      }

      const normalizedDomains = [];

      for (const item of allowedDomains) {
        if (
          typeof item !== "string" ||
          !item.trim() ||
          item.trim().length > 253
        ) {
          return res.status(400).json({
            success: false,
            message:
              "Every allowed domain must be a valid non-empty string.",
          });
        }

        let hostname;

        try {
          const value = item.trim().includes("://")
            ? item.trim()
            : `https://${item.trim()}`;

          const parsed = new URL(value);

          if (!["http:", "https:"].includes(parsed.protocol)) {
            throw new Error("Invalid protocol");
          }

          hostname = parsed.hostname.toLowerCase();

          if (
            !hostname ||
            parsed.username ||
            parsed.password ||
            parsed.pathname !== "/" ||
            parsed.search ||
            parsed.hash ||
            parsed.port
          ) {
            throw new Error("Invalid domain format");
          }

          // Reject wildcard and malformed hostnames.
          if (
            hostname.startsWith(".") ||
            hostname.endsWith(".") ||
            hostname.includes("..") ||
            hostname.includes("*")
          ) {
            throw new Error("Invalid hostname");
          }
        } catch {
          return res.status(400).json({
            success: false,
            message: `Invalid domain: ${item}`,
          });
        }

        const isLocalhost =
          hostname === "localhost" ||
          hostname === "127.0.0.1" ||
          hostname === "::1";

        const isDevelopment =
          process.env.NODE_ENV !== "production";

        if (isLocalhost && !isDevelopment) {
          return res.status(400).json({
            success: false,
            message:
              "Localhost domains are not allowed in production.",
          });
        }

        if (!normalizedDomains.includes(hostname)) {
          normalizedDomains.push(hostname);
        }
      }

      if (normalizedDomains.length > 50) {
        return res.status(400).json({
          success: false,
          message: "You can configure a maximum of 50 allowed domains.",
        });
      }

      workspace.allowedDomains = normalizedDomains;
    }

    await workspace.save();

    return res.status(200).json({
      success: true,
      message: "Workspace updated successfully.",
      workspace,
    });
  } catch (error) {
    next(error);
  }
};
