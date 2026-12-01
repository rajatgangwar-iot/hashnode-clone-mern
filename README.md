# Hashnode — Developer Blogging & Publishing Platform (MERN Stack)

A full-stack developer blogging platform built with **MongoDB, Express.js, React.js (Vite), and Node.js**.

## Features Included (All PRD MVP Requirements)
- **Authentication & Security:** Register/Login with `bcryptjs` password hashing and JWT authentication (`Authorization: Bearer <token>`), persisted login session, and protected client/server routes.
- **Post CRUD & Ownership:** Create, edit, and delete posts as drafts or published articles; automatic URL slug generation; strict server-side author ownership checks.
- **Markdown & Syntax Highlighting:** Live split-screen Markdown editor and syntax-highlighted code blocks on published posts (`react-markdown` + `react-syntax-highlighter`).
- **Tags & Public Feed:** Dynamic tag creation/assignment, `/tags` directory with post counts, `/tag/:slug` filtered feed, title keyword search, and draft exclusion from all public views.
- **Profiles & Dashboard:** Private publishing dashboard (drafts + published), public author profile pages (`/profile/:id`), and profile settings (`/settings`).

---

## Local Setup Instructions

### 1. Prerequisites
- **Node.js** (v18+ LTS) and `npm`
- **MongoDB** running locally (`mongodb://127.0.0.1:27017`) or a **MongoDB Atlas** connection URI

### 2. Backend Setup (`server/`)
```bash
cd server
npm install
cp .env.example .env
```
Update `server/.env` if using MongoDB Atlas:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/hashnode_mern
JWT_SECRET=super_secret_jwt_key_change_this_in_production
CLIENT_URL=http://localhost:5173
```
Start the backend server:
```bash
npm run dev
```

### 3. Frontend Setup (`client/`)
Open a new terminal tab:
```bash
cd client
npm install
cp .env.example .env
npm run dev
```
Open **http://localhost:5173** in your browser.
