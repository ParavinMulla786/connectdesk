import jwt from "jsonwebtoken";
import Customer from "../models/Customer.js";

const widgetAuthMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Customer session token is required.",
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(
      token,
      process.env.WIDGET_JWT_SECRET
    );

    if (
      decoded.type !== "widget_customer" ||
      !decoded.customerId ||
      !decoded.workspaceId
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid customer session.",
      });
    }

    if (
      !req.widgetWorkspaceId ||
      req.widgetWorkspaceId.toString() !== decoded.workspaceId
    ) {
      return res.status(403).json({
        success: false,
        message: "Customer workspace access denied.",
      });
    }

    const customer = await Customer.findOne({
      _id: decoded.customerId,
      workspaceId: decoded.workspaceId,
    }).select("_id name email workspaceId");

    if (!customer) {
      return res.status(401).json({
        success: false,
        message: "Customer account not found.",
      });
    }

    req.widgetCustomer = {
      customerId: customer._id.toString(),
      name: customer.name,
      email: customer.email,
      workspaceId: customer.workspaceId.toString(),
    };

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired customer session.",
    });
  }
};

export default widgetAuthMiddleware;
