
import axios from "axios";

const widgetApi = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Identify customer and obtain widget session.
export const identifyCustomer = async ({
  workspaceId,
  name,
  email,
}) => {
  const response = await widgetApi.post(
    "/customers/identify",
    { name, email },
    {
      headers: {
        "X-Workspace-ID": workspaceId,
      },
    }
  );

  return response.data;
};

// Create a conversation with the first customer message.
export const createConversation = async ({
  workspaceId,
  sessionToken,
  message,
}) => {
  const response = await widgetApi.post(
    "/conversations",
    { message },
    {
      headers: {
        "X-Workspace-ID": workspaceId,
        Authorization: `Bearer ${sessionToken}`,
      },
    }
  );

  return response.data;
};

// Retrieve conversation message history.
export const getWidgetMessages = async ({
  workspaceId,
  sessionToken,
  conversationId,
}) => {
  const response = await widgetApi.get(
    `/messages/widget/${conversationId}`,
    {
      headers: {
        "X-Workspace-ID": workspaceId,
        Authorization: `Bearer ${sessionToken}`,
      },
    }
  );

  return response.data;
};

export default widgetApi;
