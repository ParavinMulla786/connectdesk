
import jwt from "jsonwebtoken";
import Customer from "../models/Customer.js";

const createWidgetToken = (customer) => {
  return jwt.sign(
    {
      type: "widget_customer",
      customerId: customer._id.toString(),
      workspaceId: customer.workspaceId.toString(),
    },
    process.env.WIDGET_JWT_SECRET,
    { expiresIn: "1d" }
  );
};

// Identify an existing customer or create a new customer.
export const identifyCustomer = async (req, res, next) => {
  try {
    const { name, email, externalId } = req.body;
    const workspaceId = req.widgetWorkspaceId;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Customer name is required.",
      });
    }

    const normalizedEmail = email?.trim().toLowerCase() || "";
    const normalizedExternalId = externalId?.trim() || "";

    let customer = null;

    // Prefer externalId when the website provides one.
    if (normalizedExternalId) {
      customer = await Customer.findOne({
        workspaceId,
        externalId: normalizedExternalId,
      });
    }

    // Otherwise, use the email address.
    if (!customer && normalizedEmail) {
      customer = await Customer.findOne({
        workspaceId,
        email: normalizedEmail,
      });
    }

    if (customer) {
      customer.name = name.trim();

      if (normalizedEmail) {
        customer.email = normalizedEmail;
      }

      if (normalizedExternalId) {
        customer.externalId = normalizedExternalId;
      }

      await customer.save();
    } else {
      customer = await Customer.create({
        name: name.trim(),
        email: normalizedEmail,
        externalId: normalizedExternalId || undefined,
        workspaceId,
      });
    }

    const sessionToken = createWidgetToken(customer);

    return res.status(200).json({
      success: true,
      message: "Customer identified successfully.",
      customer: {
        id: customer._id,
        name: customer.name,
        email: customer.email,
      },
      sessionToken,
    });
  } catch (error) {
    next(error);
  }
};

// Get customers belonging to the logged-in user's workspace.
export const getCustomers = async (req, res, next) => {
  try {
    const customers = await Customer.find({
      workspaceId: req.user.workspaceId,
    })
      .select("name email externalId createdAt")
      .sort({ createdAt: -1 })
      .limit(100);

    return res.status(200).json({
      success: true,
      count: customers.length,
      customers,
    });
  } catch (error) {
    next(error);
  }
};
