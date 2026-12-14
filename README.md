# Team-Sync – Project Management App

**Keep every project in sync!**

Team-Sync is a web-based project management application that helps teams organize projects, manage tasks, assign work, and track progress in one place.

## 🚀 Live Demo

- **Live Website:** https://team-sync-three-peach.vercel.app
- **Backend API:** https://team-sync-sutj.onrender.com
- **GitHub Repository:** https://github.com/meghna288/Team-Sync

## ✨ Features

- **User Authentication:** Register and log in securely.
- **Dashboard:** View project and task information in one place.
- **Project Management:** Create, view, update, and delete projects.
- **Task Management:** Create tasks, update task details, and manage task status.
- **Team Management:** Add team members and assign tasks.
- **My Tasks:** View and manage your assigned tasks.
- **Calendar:** Keep track of important task dates.
- **Notifications:** Stay updated with project and task activities.
- **Comments:** Communicate through task comments.
- **Reports:** View project and task progress.
- **Settings:** Manage account settings.

## 🛠️ Tech Stack

### Frontend
- React.js
- Vite
- JavaScript
- CSS
- Axios
- React Router
- Lucide React

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcryptjs

### Deployment
- Frontend: Vercel
- Backend: Render
- Database: MongoDB Atlas

## 📁 Project Structure

```text
Team-Sync/
│
├── client/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── index.js
│   └── package.json
│
├── .gitignore
└── README.md
```

## ⚙️ Run the Project Locally

### 1. Clone the Repository

```bash
git clone git@github.com:meghna288/Team-Sync.git
```

```bash
cd Team-Sync
```

### 2. Setup Backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Start the backend:

```bash
npm run dev
```

### 3. Setup Frontend

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` folder:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the local URL shown in your terminal to use the application.

## 🔐 Security

- Passwords are hashed using bcryptjs.
- JWT is used for authentication.
- Environment variables are used for sensitive configuration.
- Secret keys and database credentials should never be uploaded to GitHub.

## 👩‍💻 Author

**Meghna Soni**

- GitHub: https://github.com/meghna288

---

⭐ If you like this project, consider giving it a star!