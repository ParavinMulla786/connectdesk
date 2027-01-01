# ConnectDesk – Real-Time Customer Support Platform

**A full-stack MERN customer support SaaS application featuring multi-tenant workspace architecture, secure customer chat widget integration, and real-time messaging using Socket.IO.**

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-Backend-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-API-000000?logo=express)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Socket.IO](https://img.shields.io/badge/Socket.IO-Real--Time-010101?logo=socket.io)](https://socket.io/)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)

**GitHub Repository:** [ParavinMulla786/connectdesk](https://github.com/ParavinMulla786/connectdesk)

---

## 📌 Project Overview

ConnectDesk is a real-time customer support platform that helps businesses communicate with their website visitors through an embeddable live chat widget and a centralized support dashboard.

Businesses can create their own workspaces, configure website domains, receive customer messages, and manage conversations through administrators and support agents.

The platform follows a workspace-based multi-tenant architecture that keeps business data separated while allowing multiple workspaces to use the same application.

Unlike a basic chat application, ConnectDesk combines customer-facing widget integration, separate authentication flows, role-based access control, workspace-level data isolation, and real-time communication.

## ✨ Key Features

### 🔐 1. Authentication & Role-Based Access Control
- Admin and agent authentication.
- JWT-based authentication.
- Secure password hashing.
- Protected frontend routes and backend APIs.
- Role-based authorization.
- Workspace-specific user access.

### 🏢 2. Multi-Tenant Workspace Management
- Workspace creation during registration.
- Workspace-specific customer and conversation data.
- Workspace settings management.
- Website URL configuration.
- Allowed-domain management.
- Admin-only workspace settings updates.
- Workspace-level data isolation.

### 💬 3. Secure Embeddable Customer Chat Widget
- Customer-facing chat widget for external websites.
- Workspace identification.
- Customer identification.
- Widget-specific JWT authentication.
- Website-origin and allowed-domain validation.
- Real-time customer-agent communication.
- Dedicated widget demonstration page.

### 📥 4. Real-Time Agent Inbox
- Centralized customer conversation inbox.
- Instant message updates using Socket.IO.
- Conversation search and filtering.
- Admin-controlled conversation assignment.
- Unread message counts.
- Mark conversations as read.
- Close and reopen conversations.
- Agents can access only their assigned conversations.

### 👥 5. Customer Management
- Workspace-specific customer listing.
- Customer name and email information.
- Conversation count per customer.
- Customer search functionality.
- Customer activity information.

### 🟢 6. Agent Management & Presence
- Workspace agent listing.
- Agent online/offline status.
- Last-seen information.
- Conversation assignment by administrators.

### 🛡️ 7. Security & Reliability
- JWT authentication and authorization.
- Workspace-scoped database queries.
- Widget customer authentication.
- Protected Socket.IO conversation rooms.
- Helmet security headers.
- CORS configuration.
- API rate limiting.
- Input validation.
- Centralized error handling.

---

## ⭐ What Makes ConnectDesk Different?

The main engineering focus of ConnectDesk is combining multiple real-world SaaS concepts into one application.

| Feature | Implementation |
|---|---|
| Multi-tenant architecture | Workspace-based data isolation |
| External website integration | Embeddable customer chat widget |
| Separate authentication | Dashboard JWT and widget customer JWT |
| Website security | Allowed-domain and origin validation |
| Real-time communication | Socket.IO |
| Access control | Admin and agent role-based permissions |
| Conversation security | Workspace and agent authorization |
| Agent availability | Online/offline presence and last-seen tracking |

**Signature feature:** A business can configure its workspace, authorize its website domain, integrate the customer chat widget, receive customer messages, and manage conversations through authorized support agents in real time.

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
       Authentication                 Socket.IO
             |                             |
             +--------------+--------------+
                            |
                         MongoDB
                            |
             +--------------+--------------+
             |              |              |
           Users         Customers    Conversations
                                           |
                                        Messages
```

### Real-Time Messaging Workflow

1. A customer opens the ConnectDesk chat widget on a supported website.
2. The widget identifies the workspace and validates the website origin.
3. The customer is identified and authenticated through the widget authentication flow.
4. The customer sends a message through the widget.
5. The backend validates the request and stores the message in MongoDB.
6. Socket.IO delivers the message to authorized conversation participants.
7. The support agent replies through the dashboard.
8. The customer receives the response without refreshing the page.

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

*This shows the main application structure. Additional files and nested folders are omitted for readability.*

---

## ⚙️ Installation & Setup

### Prerequisites

Install the following:

- Node.js and npm
- MongoDB local installation or MongoDB Atlas
- Git
- Visual Studio Code or another code editor

### Step 1: Clone the Repository

```bash
git clone https://github.com/ParavinMulla786/connectdesk.git
```

```bash
cd connectdesk
```

### Step 2: Install Backend Dependencies

```bash
cd server
npm install
```

### Step 3: Install Frontend Dependencies

Open another terminal from the project root:

```bash
cd client
npm install
```

### Step 4: Configure Environment Variables

Create the required `.env` files for the backend and frontend.

Configure the environment variables required by the application source code, including:

- MongoDB connection string.
- Backend server port.
- JWT authentication secret.
- Widget JWT authentication secret.
- Frontend application URL.
- Frontend API base URL.

Use the exact variable names expected by the existing application configuration.

**Security:** Never commit `.env` files, database credentials, or authentication secrets to GitHub.

### Step 5: Start MongoDB

Make sure your local MongoDB service is running or your configured MongoDB Atlas database is accessible.

### Step 6: Start the Backend

From the `server` directory:

```bash
npm run dev
```

Backend URL:

```text
http://localhost:5000
```

Health check:

```text
http://localhost:5000/api/health
```

### Step 7: Start the Frontend

From the `client` directory, open another terminal:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

### Step 8: Access ConnectDesk

Open your browser:

```text
http://localhost:5173
```

Register an administrator account to create a workspace, then log in to access the dashboard.

---

## 🧪 Testing & Build

### Run Backend Tests

From the project root:

```bash
npm test
```

The current automated test suite covers:

- Health endpoint response.
- Unknown API route handling.
- Registration field validation.
- Email validation.
- Login validation.
- Protected agent API authentication.

**Current test status:** 7 automated tests passing.

### Build Frontend

From the project root:

```bash
npm run build
```

### Build Customer Chat Widget

From the client directory:

```bash
npm run build:widget
```

---

## 🔌 API Overview

The backend exposes RESTful APIs under the `/api` base path.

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

---

## 🖥️ Main Application Pages

| Page | Functionality |
|---|---|
| Register | Create an account and workspace |
| Login | Authenticate dashboard users |
| Dashboard | Workspace overview |
| Inbox | View and manage conversations |
| Conversation | Exchange real-time messages |
| Customers | View customer information |
| Agents | View agents and their availability |
| Settings | Configure workspace settings |
| Widget Preview | Demonstrate customer chat integration |

---

## 🔒 Security Implementation

Security is an important part of the ConnectDesk architecture.

Implemented controls include:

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
- Input validation and centralized error handling.

**Production deployment considerations:** Use HTTPS, strong independent secrets, secure environment configuration, production database credentials, and appropriately configured CORS and allowed domains.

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

*These are planned improvements and are not represented as currently implemented features.*

---

## 🎯 Technical Concepts Demonstrated

Through ConnectDesk, the project demonstrates practical implementation of:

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
