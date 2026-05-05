# 🚀 Advanced Task Management System

A professional, full-stack Task Management System built with the MERN stack (MongoDB, Express, React, Node.js). This application is designed for productivity, featuring advanced task organization, progress tracking, and secure authentication.

## ✨ Key Features

### 📋 Task Management (Week 1 & 2)
- **Full CRUD Operations**: Create, Read, Update, and Delete tasks.
- **Rich Task Details**: Titles, descriptions, status (Pending, In Progress, Completed), priorities (Low, Medium, High), and due dates.
- **Categorization & Tagging**: Organize tasks by category and searchable tags.
- **Subtasks**: Break down complex tasks into manageable subtasks with individual progress tracking.
- **Recurring Tasks**: Support for Daily, Weekly, and Monthly recurring tasks.

### 🔐 Security & Auth (Week 3)
- **User Authentication**: Secure Register and Login flow.
- **JWT Authorization**: Protected API routes using JSON Web Tokens.
- **Secure Password Reset**: OTP-based password recovery system.
- **User Profiles**: Manage personal information and application settings.

### 📈 Advanced Functionality (Week 3)
- **Real-time Search**: Find tasks instantly by title or description.
- **Advanced Filtering**: Filter tasks by status, priority, or category.
- **Interactive Dashboard**: Visual analytics using Recharts (Pie charts for distribution, Bar charts for categories).
- **Progress Tracking**: Global and task-level progress indicators.
- **Drag-and-Drop Reordering**: Intuitively organize your task list.
- **Bulk Operations**: Update or delete multiple tasks at once.
- **CSV Export**: Export your task data for external use.
- **Activity Logging**: Track history of changes for every task.
- **Notifications**: Stay updated with a built-in notification system.

## 🛠️ Tech Stack

- **Frontend**: React.js, Vite, Axios, Recharts, Framer Motion, Lucide React, Tailwind CSS.
- **Backend**: Node.js, Express.js.
- **Database**: MongoDB (Mongoose ODM).
- **Testing**: Vitest, React Testing Library (Frontend), Jest, Supertest (Backend).
- **Security**: JWT, BcryptJS, Express Validator.

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB account (Atlas or local)

### Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file based on `.env.example` and add your MongoDB URI and JWT secret:
   ```env
   PORT=5001
   MONGO_URI=your_mongodb_uri
   JWT_SECRET=your_jwt_secret
   ```
4. Start the server:
   ```bash
   npm run dev
   ```

### Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

## 🧪 Testing

### Backend Tests
```bash
cd backend
npm test
```

### Frontend Tests
```bash
cd frontend
npm test
```

## 📄 Submission Details
- **Developer**: Intern Name
- **Project**: Task Management System with Advanced Features
- **Deadline**: 28 April, 2026

---
*Built as part of the Software Development Internship Program.*
