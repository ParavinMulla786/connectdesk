# ConnectDesk — Real-Time Customer Support Platform

**A MERN Stack customer support platform with real-time messaging, a multi-tenant workspace architecture, and an embeddable customer chat widget.**

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-Backend-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express.js-API-000000?logo=express)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Socket.IO](https://img.shields.io/badge/Socket.IO-Real--Time-010101?logo=socket.io)](https://socket.io/)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

---

## 📌 Overview

ConnectDesk is a real-time customer support application designed to help businesses manage customer conversations through a centralized support dashboard.

It provides an embeddable chat widget through which website visitors can contact a support team. Administrators and agents can manage incoming conversations, exchange messages instantly, assign conversations, and track customer activity.

The application follows a workspace-based architecture with role-based access control and workspace-scoped data access.

This project demonstrates practical full-stack development concepts, including REST API design, authentication, authorization, real-time communication, database relationships, middleware, and frontend-backend integration.

## ✨ Key Features

### 🔐 Authentication & Authorization
- Admin and agent authentication.
- JWT-based authentication.
- Protected frontend routes and backend APIs.
- Role-based access control.
- Password hashing.
- Workspace-specific user access.

### 🏢 Workspace Management
- Workspace creation during registration.
- Workspace-specific customer and conversation data.
- Workspace settings management.
- Website URL and allowed-domain configuration.
- Admin-only workspace settings updates.

### 💬 Customer Chat Widget
- Customer-facing website chat widget.
- Customer identification.
- Secure widget authentication.
- Workspace and allowed-domain validation.
- Real-time customer-agent messaging.
- Widget demonstration page.

### 📥 Agent Inbox
- Centralized conversation inbox.
- Real-time message updates using Socket.IO.
- Conversation search and filtering.
- Conversation assignment.
- Unread message counts.
- Mark conversations as read.
- Close and reopen conversations.
- Agents can access conversations assigned to them.

### 👥 Customer Management
- Customer listing.
- Customer email and profile information.
- Conversation count per customer.
- Customer search.
- Customer activity information.

### 🟢 Agent Management
- Workspace agent listing.
- Agent online/offline presence.
- Last-seen information.
- Admin-controlled conversation assignment.

### ⚙️ Security & Reliability
- Helmet security headers.
- CORS configuration.
- API rate limiting.
- Request validation.
- Centralized error handling.
- Workspace-scoped database queries.
- Protected Socket.IO conversation rooms.

## 🛠️ Tech Stack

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

## 🏗️ Application Architecture

```text
                    CONNECTDESK
                         |
          +--------------+--------------+
          |                             |
     Customer Website              Support Dashboard
          |                             |
     Chat Widget                  React Application
          |                             |
          +--------------+--------------+
                         |
                    REST APIs
                         |
                  Express Server
                         |
          +--------------+--------------+
          |                             |
     JWT Authentication            Socket.IO
          |                             |
          +--------------+--------------+
                         |
                    MongoDB
                         |
          +--------------+--------------+
          |              |              |
       Users         Customers     Conversations
                                      |
                                   Messages
```

### Real-Time Messaging Flow

1. A customer opens the embedded chat widget.
2. The widget validates the workspace and website origin.
3. The customer is identified and authenticated.
4. A customer message is sent to the backend.
5. The backend stores the message in MongoDB.
6. Socket.IO delivers the message to authorized conversation participants.
7. The agent replies from the support dashboard.
8. The customer receives the reply without refreshing the page.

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

*The structure above describes the main application areas; individual folders may contain additional files.*

## ⚙️ Getting Started

### Prerequisites

Install the following before running the project:

- Node.js and npm.
- MongoDB (local installation or MongoDB Atlas).
- Git.
- A code editor such as VS Code.

### 1. Clone the Repository

```bash
git clone https://github.com/ParavinMulla786/connectdesk.git
```

```bash
cd connectdesk
```

### 2. Install Dependencies

Install backend dependencies:

```bash
cd server
npm install
```

Install frontend dependencies:

```bash
cd ../client
npm install
```

### 3. Configure Environment Variables

Create the backend `.env` file using the variable names and configuration expected by the existing backend source code.

Configure your MongoDB connection, authentication secrets, server port, frontend origin, and widget authentication settings.

Create the frontend environment file using the variable names expected by the existing Vite application.

**Important:** Never commit `.env` files, database credentials, or JWT secrets to GitHub.

### 4. Start MongoDB

Make sure your MongoDB service is running and the configured database is accessible.

### 5. Start the Backend

Open a terminal:

```bash
cd server
npm run dev
```

Backend:

```text
http://localhost:5000
```

Health endpoint:

```text
http://localhost:5000/api/health
```

### 6. Start the Frontend

Open another terminal:

```bash
cd client
npm run dev
```

Frontend:

```text
http://localhost:5173
```

### 7. Open ConnectDesk

Visit:

```text
http://localhost:5173
```

Register an administrator account and create a workspace. You can then log in and use the support dashboard.

## 🧪 Testing

Run backend automated tests from the project root:

```bash
npm test
```

The current automated test suite covers:

- Health endpoint.
- Unknown API route handling.
- Registration validation.
- Email validation.
- Login validation.
- Authentication-protected agent endpoints.

Build the frontend:

```bash
npm run build
```

Build the customer widget using the client package script:

```bash
cd client
npm run build:widget
```

## 🔌 API Overview

The backend exposes REST APIs under `/api`.

| Module | Endpoint | Purpose |
|---|---|---|
| Health | `GET /api/health` | Check server health |
| Authentication | `/api/auth` | Registration, login and current user |
| Conversations | `/api/conversations` | List and manage conversations |
| Messages | `/api/messages` | Retrieve, send and mark messages as read |
| Customers | `/api/customers` | Retrieve workspace customers |
| Agents | `/api/agents` | Manage and list workspace agents |
| Workspace | `/api/workspaces` | Retrieve and update workspace settings |

Most dashboard endpoints require JWT authentication. Widget endpoints use widget-specific authentication and workspace validation.

## 🖥️ Main Application Pages

| Page | Description |
|---|---|
| Login | User authentication |
| Register | Create an account and workspace |
| Dashboard | Workspace overview |
| Inbox | Manage customer conversations |
| Conversation | View and reply to messages |
| Customers | View customer information |
| Agents | View workspace agents and presence |
| Settings | Manage workspace configuration |
| Widget Preview | Demonstrate the customer chat experience |

## 🔒 Security Considerations

ConnectDesk includes several security controls:

- JWT-based authentication.
- Password hashing.
- Role-based authorization.
- Workspace-level data isolation.
- Widget origin and allowed-domain validation.
- Widget customer JWT verification.
- Protected Socket.IO conversation access.
- API rate limiting.
- HTTP security headers.
- Input validation and centralized error handling.

Production deployment should additionally use HTTPS, strong independent secrets, secure environment configuration, and a production MongoDB database.

## 🚀 Future Improvements

Potential improvements for future versions include:

- Email notifications for new customer messages.
- File and image attachments.
- Advanced analytics and reporting.
- Conversation tags and priority management.
- Automated assignment rules.
- Docker-based deployment.
- Expanded integration and end-to-end testing.

These are planned improvements, not claims about currently implemented functionality.

## 🎯 Learning Outcomes

This project helped demonstrate practical experience with:

- Building a full-stack MERN application.
- Designing RESTful APIs.
- Implementing JWT authentication and role-based access.
- Designing workspace-based multi-tenant data access.
- Implementing real-time communication with Socket.IO.
- Managing MongoDB schemas and relationships.
- Integrating frontend and backend systems.
- Testing API behavior.
- Using Git and GitHub for source control.

## 👩‍💻 Developer

**Paravin Mulla**

B.Tech Computer Science Engineering | MERN Stack Developer

- GitHub: [ParavinMulla786](https://github.com/ParavinMulla786)
- LinkedIn: [Paravin Mulla](https://linkedin.com/in/paravin-mulla-bb2abb2b7/)
- Portfolio: [paravin-portfolio.vercel.app](https://paravin-portfolio.vercel.app/)

## 📄 License

This project is licensed under the MIT License. See the `LICENSE` file for details.

---

**Built with React, Node.js, Express, MongoDB, and Socket.IO.**
