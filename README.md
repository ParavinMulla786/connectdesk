# ConnectDesk – Real-Time Customer Support Platform

**ConnectDesk** is a full-stack MERN customer support SaaS application that helps businesses communicate with website visitors through an embeddable live chat widget and a centralized support dashboard.

It features workspace-based multi-tenancy, JWT authentication, role-based access control, website-domain validation, customer management, and real-time messaging using Socket.IO.

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/Node.js-Backend-339933?logo=node.js&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Express.js-API-000000?logo=express" alt="Express" />
  <img src="https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb&logoColor=white" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Socket.IO-Real--Time-010101?logo=socket.io" alt="Socket.IO" />
  <img src="https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?logo=javascript&logoColor=black" alt="JavaScript" />
</p>

**GitHub Repository:** [ParavinMulla786/connectdesk](https://github.com/ParavinMulla786/connectdesk)

**Live Application:** [https://connectdesk-saas.vercel.app](https://connectdesk-saas.vercel.app)

**Backend API:** [https://connectdesk-api-or1n.onrender.com](https://connectdesk-api-or1n.onrender.com)

---

## 📌 Table of Contents

1. Project Overview
2. Key Features
3. Technology Stack
4. Application Architecture
5. Project Structure
6. Installation and Local Setup
7. How to Use ConnectDesk
8. Customer Chat Widget Integration
9. Real-Time Messaging Workflow
10. API Overview
11. Testing and Build
12. Security Implementation
13. Troubleshooting
14. Future Enhancements
15. Developer

---

## 📌 Project Overview

ConnectDesk provides two connected experiences:

- **Business dashboard:** Administrators and support agents manage customers and conversations.
- **Customer chat widget:** Website visitors contact the business through a live chat interface.

Each business operates inside its own workspace. Workspace-specific information is separated so that users can access only the data permitted by their workspace and role.

The main engineering focus is combining SaaS architecture, external website integration, authentication, authorization, and real-time communication in one application.

## ✨ Key Features

### 1. Authentication and Authorization

- Admin and agent authentication.
- JWT-based dashboard authentication.
- Secure password hashing.
- Protected frontend routes and backend APIs.
- Role-based access control.
- Workspace-specific user access.

### 2. Workspace Management

- Workspace creation during registration.
- Workspace-specific customer and conversation data.
- Workspace settings management.
- Website URL configuration.
- Allowed-domain management.
- Admin-only workspace settings updates.
- Workspace-level data isolation.

### 3. Customer Chat Widget

- Customer-facing chat widget.
- Workspace identification.
- Customer identification.
- Separate widget authentication.
- Website-origin and allowed-domain validation.
- Real-time customer-agent communication.
- Dedicated widget demonstration page.

### 4. Real-Time Agent Inbox

- Centralized customer conversation inbox.
- Instant message updates using Socket.IO.
- Conversation search and filtering.
- Conversation assignment.
- Unread message counts.
- Mark conversations as read.
- Close and reopen conversations.
- Agent access restrictions for assigned conversations.

### 5. Customer Management

- Workspace-specific customer listing.
- Customer name and email information.
- Conversation count per customer.
- Customer search functionality.
- Customer activity information.

### 6. Agent Management

- Workspace agent listing.
- Agent online/offline status.
- Last-seen information.
- Administrator-controlled conversation assignment.

### 7. Security

- JWT authentication and authorization.
- Workspace-scoped database queries.
- Separate widget customer authentication.
- Protected Socket.IO conversation rooms.
- Helmet security headers.
- CORS configuration.
- API rate limiting.
- Input validation.
- Centralized error handling.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| UI | CSS, Bootstrap, Lucide Icons |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| Real-time communication | Socket.IO |
| API communication | Axios, REST APIs |
| Security | Helmet, CORS, Express Rate Limit |
| Testing | Node.js Test Runner, Native Fetch |
| Development tools | Git, GitHub, Postman, VS Code |

---

## 🏗️ Application Architecture

```text
                         CONNECTDESK
                              |
                +-------------+-------------+
                |                           |
          Customer Website            Support Dashboard
                |                           |
            Chat Widget                React Application
                |                           |
                +-------------+-------------+
                              |
                          REST APIs
                              |
                        Express Server
                              |
                +-------------+-------------+
                |                           |
          Authentication                 Socket.IO
                |                           |
                +-------------+-------------+
                              |
                            MongoDB
                              |
                +-------------+-------------+
                |             |             |
               Users       Customers   Conversations
                                             |
                                          Messages
```

### Real-Time Messaging Workflow

1. A customer opens the ConnectDesk chat widget.
2. The widget identifies the workspace.
3. The backend validates the website origin and allowed domain.
4. The customer is identified and authenticated through the widget authentication flow.
5. The customer sends a message.
6. The backend validates and stores the message in MongoDB.
7. Socket.IO delivers the message to authorized conversation participants.
8. The support agent replies from the dashboard.
9. The customer receives the response without refreshing the page.

---

## 📂 Project Structure

```text
connectdesk/
│
├── client/
│   ├── public/
│   │   ├── connectdesk-widget.js
│   │   ├── widget.js
│   │   └── demo.html
│   │
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── sockets/
│   │   └── App.jsx
│   │
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── sockets/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   │
│   ├── tests/
│   │   └── app.test.js
│   │
│   └── package.json
│
├── .gitignore
├── package.json
└── README.md
```

*This is a simplified overview. Additional nested files and folders are omitted.*

---

# ⚙️ Installation and Local Setup

## Prerequisites

Install the following:

- [Node.js](https://nodejs.org/)
- npm
- [MongoDB](https://www.mongodb.com/) local installation or MongoDB Atlas
- [Git](https://git-scm.com/)
- [Visual Studio Code](https://code.visualstudio.com/)

## Step 1: Clone the Repository

Open your terminal:

```bash
git clone https://github.com/ParavinMulla786/connectdesk.git
```

Navigate into the project:

```bash
cd connectdesk
```

## Step 2: Install Backend Dependencies

```bash
cd server
npm install
```

## Step 3: Install Frontend Dependencies

Open another terminal from the project root:

```bash
cd client
npm install
```

## Step 4: Configure Environment Variables

Create the backend and frontend `.env` files.

Configure the variables expected by the existing application source code.

The backend configuration needs the appropriate values for:

- MongoDB connection string.
- Backend server port.
- Dashboard JWT secret.
- Widget JWT secret.
- Frontend application URL.
- CORS and other required application settings.

Frontend environment configuration:

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

Use the exact backend environment variable names defined in the server configuration files.

**Important:** Never upload `.env` files, database credentials, JWT secrets, or private API keys to GitHub.

## Step 5: Start MongoDB

Make sure your local MongoDB service is running or your MongoDB Atlas database is accessible.

## Step 6: Start the Backend

Open a terminal:

```bash
cd server
npm run dev
```

Expected backend address:

```text
http://localhost:5000
```

Check the health endpoint:

```text
http://localhost:5000/api/health
```

## Step 7: Start the Frontend

Open a second terminal:

```bash
cd client
npm run dev
```

Expected frontend address:

```text
http://localhost:5173
```

## Step 8: Open ConnectDesk

Visit:

```text
http://localhost:5173
```

The application landing page should appear.

---

# 🚀 How to Use ConnectDesk

This section explains the complete application workflow, from creating a workspace to receiving and replying to customer messages.

## Part A: Administrator Setup

### Step 1: Create an Administrator Account

1. Open the ConnectDesk website.
2. Click **Get Started** or **Register**.
3. Enter your name.
4. Enter your email address.
5. Enter your workspace name.
6. Create a password.
7. Click **Create Workspace**.

Registration creates your administrator account and workspace.

### Step 2: Sign In

1. Open the Login page.
2. Enter your registered email address.
3. Enter your password.
4. Click **Sign In**.

After successful authentication, you should reach the dashboard.

### Step 3: Explore the Dashboard

The dashboard is the central workspace for managing support operations.

Depending on the available dashboard features, you can explore:

- Workspace overview.
- Conversation activity.
- Customer information.
- Agent information.
- Support inbox.

### Step 4: Configure Workspace Settings

Open **Settings** from the dashboard.

Review the workspace configuration and add the website information required for widget integration.

For example:

```text
Website URL:
https://example.com

Allowed Domain:
example.com
```

For local testing, configure the local hostname:

```text
localhost
```

Use the exact hostname format expected by the application's domain validation. Do not add an arbitrary domain or disable validation.

Save the settings.

### Step 5: Configure the Customer Widget

The customer widget must be associated with the correct workspace.

The widget uses a workspace identifier to connect visitors to the correct business.

Make sure the workspace configured in the widget matches the workspace where you are logged in.

---

## Part B: Managing Customer Conversations

### Step 6: Open the Inbox

Navigate to **Inbox**.

The inbox is where support agents receive and manage customer conversations.

When a customer sends a message through the widget, the corresponding conversation should appear in the inbox.

### Step 7: Open a Customer Conversation

1. Select a conversation from the inbox.
2. Review the customer's name and message.
3. Read the conversation history.
4. Check the assignment and conversation status, where available.

### Step 8: Reply to the Customer

1. Open the conversation.
2. Enter your reply in the message input.
3. Click the send button.
4. The backend stores the message.
5. Socket.IO delivers the response to the connected customer widget.

The customer should receive the reply without refreshing the page.

### Step 9: Manage Conversations

Use the available inbox controls to:

- Search conversations.
- Filter conversations.
- Assign conversations.
- Review unread messages.
- Mark messages as read.
- Close conversations.
- Reopen conversations.

Available actions depend on the user's role and permissions.

---

## Part C: Customer Management

### Step 10: Open Customers

Navigate to **Customers**.

The customer section provides workspace-specific customer information.

You can review:

- Customer names.
- Customer email addresses.
- Conversation counts.
- Customer activity information.

Use the search functionality to find a customer.

Customer records are created through the customer identification and messaging workflow.

---

## Part D: Agent Management

### Step 11: Open Agents

Navigate to **Agents**.

Administrators can review the support agents associated with their workspace.

Available information includes:

- Agent details.
- Online/offline status.
- Last-seen information.
- Conversation assignments.

Where supported, administrators can assign conversations to agents.

Agents should only access conversations permitted by their workspace and authorization rules.

---

# 💬 How to Use the Customer Chat Widget

The widget is the customer-facing part of ConnectDesk.

It allows website visitors to contact a business without creating a dashboard account.

## Step 1: Open Widget Preview

Visit:

```text
http://localhost:5173/widget-preview
```

For the deployed application:

```text
https://connectdesk-saas.vercel.app/widget-preview
```

The widget preview page demonstrates the customer-facing support experience.

## Step 2: Open the Chat Widget

Click the chat launcher.

The chat interface should open and display the customer identification form or welcome screen.

## Step 3: Identify Yourself

Enter the requested information, such as:

```text
Name: Test Customer
Email: customer@example.com
```

Submit the form to identify the customer.

## Step 4: Send a Message

Enter a test message:

```text
Hello, I need help with your service.
```

Click Send.

The widget submits the message to the backend and creates or uses the appropriate customer conversation.

## Step 5: Receive a Support Reply

1. Open the administrator dashboard in another browser tab.
2. Navigate to Inbox.
3. Find the customer's conversation.
4. Open it.
5. Reply:

```text
Hello! Thank you for contacting our support team.
How can we help you today?
```

6. Return to the customer widget.

The customer should receive the agent's reply through the real-time connection.

## Step 6: Test the Complete Flow

Repeat the process using a different customer name and email address.

Check that:

- The customer is identified correctly.
- A conversation is created.
- Messages are stored.
- Messages appear in the dashboard.
- Agent replies reach the customer.
- Conversations remain associated with the correct workspace.

---

# 🌐 Integrating the Widget into an External Website

ConnectDesk supports customer-facing widget integration with authorized websites.

## Step 1: Register Your Website Domain

Open workspace settings.

Add the website hostname to the allowed-domain configuration.

Example:

```text
example.com
```

For local testing:

```text
localhost
```

For the deployed application:

```text
connectdesk-saas.vercel.app
```

The exact domain must match the hostname validation performed by the backend.

## Step 2: Verify the Workspace

Confirm that the widget is configured with the correct workspace identifier.

Do not use a workspace ID from a different environment or database.

## Step 3: Load the Widget

Use the widget integration method and script generated or provided by your ConnectDesk implementation.

The repository contains widget-related assets under:

```text
client/public/
```

Review the actual widget script and its expected configuration before embedding it into another website.

Do not copy an arbitrary script URL or workspace ID. The script path, initialization method, and required configuration must match the implementation.

## Step 4: Test the External Website

1. Open the authorized website.
2. Refresh the page.
3. Open the ConnectDesk widget.
4. Identify yourself as a customer.
5. Send a test message.
6. Check the dashboard inbox.
7. Reply from the administrator or agent account.

**Security note:** Unauthorized websites should not be able to use the workspace widget.

---

# 🔄 Real-Time Messaging Workflow

```text
Customer opens website
          |
          v
ConnectDesk Chat Widget
          |
          v
Workspace Identification
          |
          v
Website Domain Validation
          |
          v
Customer Identification
          |
          v
Widget Authentication
          |
          v
Customer Sends Message
          |
          v
Express API Validation
          |
          v
MongoDB Message Storage
          |
          v
Socket.IO Event Delivery
          |
          v
Agent Receives Message
          |
          v
Agent Sends Reply
          |
          v
Customer Receives Reply
```

---

## 🔌 API Overview

The backend exposes REST APIs under the `/api` base path.

| Module | Endpoint | Description |
|---|---|---|
| Health | `GET /api/health` | Server health check |
| Authentication | `/api/auth` | Registration, login and current user |
| Conversations | `/api/conversations` | Conversation management |
| Messages | `/api/messages` | Message retrieval, sending and read status |
| Customers | `/api/customers` | Customer management |
| Agents | `/api/agents` | Agent listing and management |
| Workspace | `/api/workspaces` | Workspace settings |

Dashboard endpoints use JWT authentication where required. Customer widget endpoints use widget-specific authentication and workspace validation.

Refer to the route files in `server/src/routes/` for the exact HTTP methods, request payloads, and endpoint paths.

---

## 🧪 Testing and Build

### Run Backend Tests

From the project root:

```bash
npm test
```

The current documented automated test suite covers:

- Health endpoint response.
- Unknown API route handling.
- Registration field validation.
- Email validation.
- Login validation.
- Protected agent API authentication.

**Previously verified test status:** 7 automated tests passing. Run the tests again to verify the current repository state.

### Build the Frontend

From the project root:

```bash
npm run build
```

### Build the Customer Widget

From the client directory:

```bash
npm run build:widget
```

---

## 🖥️ Main Application Pages

| Page | Purpose |
|---|---|
| Landing | Introduces ConnectDesk |
| Register | Creates an administrator account and workspace |
| Login | Authenticates dashboard users |
| Dashboard | Workspace overview |
| Inbox | Manages customer conversations |
| Conversation | Exchanges real-time messages |
| Customers | Displays customer information |
| Agents | Displays agents and availability |
| Settings | Configures workspace settings |
| Widget Preview | Demonstrates the customer chat widget |

---

## 🔒 Security Implementation

ConnectDesk includes multiple security controls:

- Password hashing.
- JWT-based dashboard authentication.
- Separate widget customer authentication.
- Role-based authorization.
- Workspace-level data isolation.
- Allowed-domain and origin validation.
- Conversation-level access checks.
- Protected Socket.IO conversation rooms.
- CORS configuration.
- Helmet security headers.
- API rate limiting.
- Input validation.
- Centralized error handling.

### Production Security Recommendations

- Use HTTPS for all deployed environments.
- Keep dashboard and widget JWT secrets strong and independent.
- Never expose private secrets in frontend code.
- Configure CORS for trusted application origins.
- Restrict widget access to authorized domains.
- Protect database credentials.
- Validate all incoming API requests.
- Keep dependencies updated.

---

## 🛠️ Troubleshooting

### 1. Backend Is Not Starting

Check whether the backend environment variables are configured correctly.

Make sure MongoDB is running or your Atlas connection is accessible.

Check whether port `5000` is already in use.

### 2. Frontend Cannot Connect to Backend

Verify the frontend environment configuration:

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

Restart the Vite development server after changing environment variables.

### 3. Widget Says Website Is Not Allowed

This usually means the website hostname does not match the workspace's allowed-domain configuration.

Check:

1. The correct workspace is being used.
2. The current hostname is added to allowed domains.
3. The backend has the latest workspace settings.
4. The website is opened using the expected hostname.
5. The frontend is connected to the correct backend environment.

For example, `localhost` and `127.0.0.1` are different hostnames.

Do not disable domain validation to solve this issue.

### 4. Workspace Not Found

Check whether the workspace ID belongs to the database used by the currently running backend.

A production workspace may not exist in your local MongoDB database.

Use matching frontend, backend, database, and workspace configurations.

### 5. Messages Are Not Updating in Real Time

Check:

- Whether the backend is running.
- Whether Socket.IO is connected.
- Whether the correct Socket.IO URL is configured.
- Whether the customer and agent are connected to the correct conversation.
- Whether the authorization checks allow access to that conversation.

### 6. Deployed Backend Takes Time to Respond

The deployed backend uses Render's free service configuration. A sleeping service may take additional time to respond to its first request.

Wait for the backend to wake up, then refresh the application.

---

## 🚀 Deployment

ConnectDesk uses the following deployment configuration:

| Component | Platform | URL |
|---|---|---|
| Frontend | Vercel | [ConnectDesk](https://connectdesk-saas.vercel.app) |
| Backend | Render | [ConnectDesk API](https://connectdesk-api-or1n.onrender.com) |
| Database | MongoDB Atlas | Configured through backend environment variables |

### Frontend Environment Variables

```env
VITE_API_URL=https://connectdesk-api-or1n.onrender.com/api
VITE_SOCKET_URL=https://connectdesk-api-or1n.onrender.com
```

### Backend Environment Configuration

Configure the production database connection, JWT secrets, widget secret, and frontend origin through Render environment variables.

The frontend origin must match the deployed Vercel domain.

After deployment, test registration, login, workspace settings, widget domain validation, and real-time messaging.

---

## 🚀 Future Enhancements

Potential improvements for future versions:

- Email notifications for new customer messages.
- File and image attachments.
- Advanced analytics and reporting.
- Conversation tags and priority management.
- Automated conversation assignment.
- Docker-based deployment.
- Expanded integration and end-to-end testing.

*These are planned enhancements, not claims of existing functionality.*

---

## 🎯 Technical Concepts Demonstrated

Through ConnectDesk, this project demonstrates practical implementation of:

- Full-stack MERN application development.
- RESTful API architecture.
- JWT authentication and role-based authorization.
- Multi-tenant SaaS architecture.
- Workspace-level data isolation.
- Socket.IO real-time communication.
- MongoDB schema design and Mongoose.
- Middleware-based security.
- Frontend and backend integration.
- API testing and debugging.
- Git and GitHub version control.

---

## 👩‍💻 Developer

**Paravin Mulla**

B.Tech Computer Science Engineering | MERN Stack Developer

- **GitHub:** [ParavinMulla786](https://github.com/ParavinMulla786)
- **LinkedIn:** [Paravin Mulla](https://linkedin.com/in/paravin-mulla-bb2abb2b7/)
- **Portfolio:** [paravin-portfolio.vercel.app](https://paravin-portfolio.vercel.app/)

---

**ConnectDesk — Bringing customer conversations and support teams together in real time.**
