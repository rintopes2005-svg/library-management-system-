# 📚 Digital Library System — MERN Stack (Project 15)

A complete Digital Library Management System built with MongoDB, Express, React, and Node.js.

---

## 🗂️ Project Structure

```
library-system/
├── backend/              # Node.js + Express API
│   ├── models/           # MongoDB Mongoose models
│   │   ├── User.js       # Members & Librarians
│   │   ├── Book.js       # Book catalog
│   │   ├── Issue.js      # Book issues & returns
│   │   └── Fine.js       # Late return fines
│   ├── routes/           # Express API routes
│   │   ├── auth.js       # Register, Login, JWT
│   │   ├── books.js      # CRUD for books
│   │   ├── members.js    # CRUD for members
│   │   ├── issues.js     # Issue & return books
│   │   └── fines.js      # Fine management
│   ├── middleware/
│   │   └── auth.js       # JWT protect + librarian guard
│   ├── server.js         # Express entry point
│   ├── .env.example      # Environment variables template
│   └── package.json
│
└── frontend/             # React application
    └── src/
        ├── context/      # AuthContext (JWT state)
        ├── utils/        # Axios API calls
        ├── components/   # Navbar
        ├── pages/        # All page components
        └── index.css     # Global styling
```

---

## ✅ All Requirements Implemented

### Modules
- ✅ Authentication Module — Member & Librarian roles with JWT
- ✅ Book Management — Add, edit, delete books with copy tracking
- ✅ Member Management — Register, view, manage members
- ✅ Issue/Return Module — Issue books, track returns, due dates
- ✅ Fine Calculation — ₹5/day automatic fine for late returns
- ✅ Search Module — Search by title, author, category, ISBN

### CRUD Entities
- ✅ Users (Members + Librarians)
- ✅ Books (add, update details, delete)
- ✅ Members (register, update, delete)
- ✅ Issues (issue book, return, track)
- ✅ Fines (calculate, record, mark paid)

### Special Requirements
- ✅ Track available copies of each book
- ✅ Prevent borrowing when no copies available
- ✅ 14-day due date from issue date
- ✅ Automatic ₹5/day fine for late returns
- ✅ Search with filters (title, author, category)
- ✅ Max 3 books per member borrowing limit
- ✅ Prevent duplicate borrows of same book
- ✅ Responsive design

---

## 🚀 Setup Instructions

### Prerequisites
- Node.js (v16+)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

---

### 1. Clone / Download Project

```bash
cd library-system
```

---

### 2. Setup Backend

```bash
cd backend
npm install
```

Create `.env` file (copy from `.env.example`):
```bash
cp .env.example .env
```

Edit `.env`:
```
MONGO_URI=mongodb://localhost:27017/digital_library
JWT_SECRET=your_super_secret_key_change_this_in_production
PORT=5000
```

Start backend server:
```bash
npm run dev   # Development with nodemon
# OR
npm start     # Production
```

Backend will run at: http://localhost:5000

---

### 3. Setup Frontend

```bash
cd ../frontend
npm install
npm start
```

Frontend will run at: http://localhost:3000

---

### 4. Create Librarian Account (First Time)

1. Open the app at http://localhost:3000
2. Go to Login page
3. Click **"Create Librarian Account (First Time Setup)"** button
4. Login with:
   - Email: `librarian@library.com`
   - Password: `librarian123`

---

## 🔑 Default Credentials

| Role | Email | Password |
|------|-------|----------|
| Librarian | librarian@library.com | librarian123 |
| Member | Register via /register | (your choice) |

---

## 📡 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new member |
| POST | /api/auth/login | Login (returns JWT) |
| GET | /api/auth/profile | Get current user profile |
| POST | /api/auth/seed-librarian | Create first librarian |

### Books
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/books | Get all books (with search filters) |
| GET | /api/books/:id | Get single book |
| POST | /api/books | Add book (Librarian only) |
| PUT | /api/books/:id | Update book (Librarian only) |
| DELETE | /api/books/:id | Delete book (Librarian only) |
| GET | /api/books/meta/categories | Get all categories |

### Members
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/members | Get all members (Librarian only) |
| GET | /api/members/:id | Get member by ID |
| PUT | /api/members/:id | Update member |
| DELETE | /api/members/:id | Delete member (Librarian only) |

### Issues
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/issues | Get issues (role-based) |
| POST | /api/issues | Issue book (Librarian only) |
| PUT | /api/issues/:id/return | Return book (Librarian only) |
| GET | /api/issues/my-history | Member's borrow history |

### Fines
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/fines | Get fines (role-based) |
| PUT | /api/fines/:id/pay | Mark fine as paid (Librarian only) |

---

## 🗄️ MongoDB Collections

| Collection | Purpose |
|------------|---------|
| `users` | Stores members and librarians |
| `books` | Stores book info and copy count |
| `issues` | Tracks book issues and returns |
| `fines` | Records fines for late returns |

---

## 🎨 Navigation Structure

### Public
- Home, Login, Register, Browse Books

### Member
- Dashboard, My Borrowed Books, My Fines, Profile

### Librarian
- Dashboard, Manage Books, Manage Members, Issue Book, View Fines

---

## 🔧 Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, React Router v6, Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB with Mongoose ODM |
| Auth | JWT (JSON Web Tokens) + bcryptjs |
| Styling | Custom CSS (no framework dependency) |
| Notifications | react-hot-toast |

---

## 💡 Business Logic

- **Fine Rate:** ₹5 per day for late returns
- **Borrow Limit:** Maximum 3 books per member
- **Due Date:** 14 days from issue date
- **Copy Tracking:** Available copies decrement on issue, increment on return
- **Overdue Detection:** Automatic status update when due date passes
