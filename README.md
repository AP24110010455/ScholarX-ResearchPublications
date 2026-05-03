# ResearchHub 🎓

ResearchHub is a comprehensive MERN stack platform designed to streamline the academic publication process. It features a complete peer-review workflow, role-based access control (RBAC), AI-driven research assistance, and robust file management using MongoDB GridFS.

## 🚀 Features

- **Role-Based Dashboards**: Tailored experiences for Researchers, Reviewers, Editors, and Administrators.
- **Manuscript Management**: Secure submission, version tracking, and automated status updates.
- **Peer-Review Workflow**: Integrated system for assigning reviewers, submitting feedback, and editorial decision-making.
- **AI Research Assistant**: An integrated chatbot powered by OpenAI to assist with academic queries and manuscript formatting.
- **Public Library**: A searchable repository for published research papers accessible to the academic community.
- **Advanced Analytics**: Visual insights for researchers and system-wide logging for administrators.
- **Secure Authentication**: JWT-based authentication with encrypted password storage.

## 🛠️ Tech Stack

- **Frontend**: React (Vite), Tailwind CSS, Lucide React, Framer Motion.
- **Backend**: Node.js, Express.js.
- **Database**: MongoDB (Mongoose) with GridFS for large file storage.
- **AI Integration**: OpenAI API.
- **Tools**: Concurrent processing, Nodemon, JWT, Bcrypt.

## 📁 Project Structure

```text
researchhub/
├── backend/
│   ├── config/             # Database and security configurations
│   ├── controllers/        # Business logic for all routes
│   ├── middleware/         # Auth and RBAC middlewares
│   ├── models/             # Mongoose schemas (Users, Manuscripts, Reviews)
│   ├── routes/             # API endpoints
│   ├── utils/              # Helper functions (AI helpers, file handlers)
│   └── server.js           # Main entry point for the backend
├── frontend/
│   ├── public/             # Static assets
│   └── src/
│       ├── components/     # Reusable UI components
│       ├── pages/          # Main page views
│       ├── context/        # Global state management
│       ├── services/       # API service layers
│       └── App.jsx         # Main React application
├── package.json            # Root configuration for concurrent execution
└── .gitignore              # Environment and dependency exclusions
```

## ⚙️ Installation & Setup

### Prerequisites
- Node.js (v16+)
- MongoDB (running locally or a Cloud URI)

### 1. Clone and Install Dependencies
```bash
# Install root dependencies (concurrently)
npm install

# Install both frontend and backend dependencies
npm run install-all
```

### 2. Environment Configuration
Create a `.env` file in the `backend/` directory:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/researchhub
JWT_SECRET=your_jwt_secret
FRONTEND_URL=http://localhost:5173
OPENAI_API_KEY=your_openai_key
```

### 3. Seed Database (Optional)
To populate the system with test users and sample manuscripts:
```bash
cd backend
node seedDatabase.js
```

## 🏃 Running the Project

You can run both the frontend and backend concurrently from the root directory:

```bash
npm run dev
```

- **Frontend**: http://localhost:5173
- **Backend**: http://localhost:5000

## 🛡️ User Roles & Credentials (Demo)

| Role | Username | Password |
|------|----------|----------|
| Researcher | researcher@hub.com | password123 |
| Reviewer | reviewer@hub.com | password123 |
| Editor | editor@hub.com | password123 |
| Admin | admin@hub.com | password123 |

---
*Built with ❤️ for the Academic Community.*
