# 🚀 Headless CMS Platform

A full-stack headless CMS where users can upload and manage content (blogs, images, PDFs, videos) and serve it to any website via a public API with unique API keys.

---

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [API Documentation](#-api-documentation)
- [Postman Testing Guide](#-postman-testing-guide)

---

## ✨ Features

- **User Authentication** — Signup/Login with JWT tokens
- **Project System** — Create projects, each with a unique API key (`cms_` prefix)
- **Multi-Type Content** — Blog posts, images, PDFs, and videos
- **File Uploads** — Images & PDFs via Multer (stored locally in `/uploads/`)
- **Video Support** — YouTube/Vimeo links with auto-embed
- **Public API** — Fetch content using API key (header or query param)
- **Security** — Helmet, CORS, rate limiting (per-route), JWT auth
- **Modern Frontend** — React + Tailwind CSS with toast notifications
- **Content Preview** — Modal previews for all content types
- **Copy API Endpoint** — One-click copy for integration

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Auth | JWT (jsonwebtoken + bcryptjs) |
| File Upload | Multer |
| Frontend | React 18, Vite |
| Styling | Tailwind CSS |
| HTTP Client | Axios |
| Routing | React Router v6 |
| Security | Helmet, CORS, express-rate-limit |

---

## 📁 Project Structure

```
headless-cms/
├── backend/
│   ├── config/
│   │   ├── db.js              # MongoDB connection
│   │   └── security.js        # Helmet & CORS config
│   ├── controllers/
│   │   ├── authController.js   # Register, login, getMe
│   │   ├── contentController.js # CRUD for content
│   │   └── projectController.js # CRUD for projects + API key
│   ├── middleware/
│   │   ├── apiKeyAuth.js       # Public API key validation
│   │   ├── auth.js             # JWT authentication
│   │   ├── rateLimiter.js      # Rate limiting (API, auth, public)
│   │   └── upload.js           # Multer file upload config
│   ├── models/
│   │   ├── Content.js          # Content schema (blog/image/pdf/video)
│   │   ├── Project.js          # Project schema with API key
│   │   └── User.js             # User schema with password hashing
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── contentRoutes.js
│   │   ├── projectRoutes.js
│   │   └── publicRoutes.js
│   ├── uploads/                # Uploaded files stored here
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   └── server.js               # Express app entry point
│
├── frontend/
│   ├── src/
│   │   ├── api/axios.js        # Axios instance with JWT interceptor
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx  # Auth state management
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── ProjectDetail.jsx
│   │   │   └── AddContent.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
│
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v16+ — [Download](https://nodejs.org/)
- **MongoDB** — [Install locally](https://www.mongodb.com/try/download/community) or use [MongoDB Atlas](https://www.mongodb.com/atlas) (free tier)
- **Git** (optional)

### 1. Clone / Download

```bash
cd headless-cms
```

### 2. Setup Backend

```bash
cd backend

# Install dependencies
npm install

# Create .env file (already included, but verify settings)
# Edit .env if using MongoDB Atlas or custom settings

# Start the backend server
npm run dev
```

The backend starts on **http://localhost:5000**

### 3. Setup Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start the dev server
npm run dev
```

The frontend starts on **http://localhost:3000** (proxies API calls to backend)

### 4. Open the App

Visit **http://localhost:3000** in your browser. Create an account and start managing content!

---

## 🔐 Environment Variables

### Backend `.env`

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/headless-cms
JWT_SECRET=your_super_secret_jwt_key_change_this
JWT_EXPIRE=7d
CORS_ORIGIN=http://localhost:3000,http://localhost:5173
NODE_ENV=development
```

| Variable | Description | Default |
|---|---|---|
| `PORT` | Backend server port | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017/headless-cms` |
| `JWT_SECRET` | Secret key for JWT signing (⚠️ change in production!) | — |
| `JWT_EXPIRE` | Token expiration time | `7d` |
| `CORS_ORIGIN` | Comma-separated allowed origins | `http://localhost:3000` |
| `NODE_ENV` | Environment mode | `development` |

> **For MongoDB Atlas**: Replace `MONGO_URI` with your Atlas connection string:
> `mongodb+srv://username:password@cluster.mongodb.net/headless-cms`

---

## 📖 API Documentation

**Base URL**: `http://localhost:5000/api`

### Auth Routes

#### Register
```
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "123456"
}
```
**Response** `201`:
```json
{
  "success": true,
  "token": "eyJhbGciOiJI...",
  "user": { "id": "...", "name": "John Doe", "email": "john@example.com" }
}
```

#### Login
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "123456"
}
```
**Response** `200`:
```json
{
  "success": true,
  "token": "eyJhbGciOiJI...",
  "user": { "id": "...", "name": "John Doe", "email": "john@example.com" }
}
```

#### Get Current User
```
GET /api/auth/me
Authorization: Bearer <token>
```

---

### Project Routes (🔒 Requires Auth Token)

> All project routes require: `Authorization: Bearer <token>`

#### Create Project
```
POST /api/projects
Content-Type: application/json

{
  "name": "My Website",
  "description": "Content for my portfolio site"
}
```
**Response** `201`:
```json
{
  "success": true,
  "data": {
    "_id": "...",
    "name": "My Website",
    "description": "Content for my portfolio site",
    "apiKey": "cms_a1b2c3d4e5f6...",
    "user": "...",
    "createdAt": "2025-01-01T00:00:00.000Z"
  }
}
```

#### Get All Projects
```
GET /api/projects
Authorization: Bearer <token>
```

#### Get Single Project
```
GET /api/projects/:projectId
Authorization: Bearer <token>
```

#### Update Project
```
PUT /api/projects/:projectId
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Updated Name"
}
```

#### Delete Project
```
DELETE /api/projects/:projectId
Authorization: Bearer <token>
```

#### Regenerate API Key
```
POST /api/projects/:projectId/regenerate-key
Authorization: Bearer <token>
```

---

### Content Routes (🔒 Requires Auth Token)

> All content routes require: `Authorization: Bearer <token>`

#### Add Content (Blog)
```
POST /api/projects/:projectId/content
Content-Type: multipart/form-data

type: blog
title: My First Blog Post
description: This is the blog content with full description...
file: [image file]  (optional cover image)
```

#### Add Content (Image)
```
POST /api/projects/:projectId/content
Content-Type: multipart/form-data

type: image
title: Hero Banner
description: Main landing page hero image
file: [image file]
```

#### Add Content (PDF)
```
POST /api/projects/:projectId/content
Content-Type: multipart/form-data

type: pdf
title: Company Brochure
description: 2025 product catalog
file: [pdf file]
```

#### Add Content (Video)
```
POST /api/projects/:projectId/content
Content-Type: application/json

{
  "type": "video",
  "title": "Product Demo",
  "description": "Watch our product in action",
  "videoUrl": "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
}
```

#### Get All Content for a Project
```
GET /api/projects/:projectId/content
Authorization: Bearer <token>
```

#### Filter by Type
```
GET /api/projects/:projectId/content?type=blog
Authorization: Bearer <token>
```

#### Update Content
```
PUT /api/projects/:projectId/content/:contentId
Authorization: Bearer <token>
```

#### Delete Content
```
DELETE /api/projects/:projectId/content/:contentId
Authorization: Bearer <token>
```

---

### Public API Routes (🔑 Requires API Key)

> These routes are for **external websites** to consume content. No JWT needed — just the project API key.

#### Get All Content
```
GET /api/public/content
x-api-key: cms_a1b2c3d4e5f6...
```
**Or using query parameter:**
```
GET /api/public/content?apiKey=cms_a1b2c3d4e5f6...
```

**Response** `200`:
```json
{
  "success": true,
  "count": 5,
  "data": [
    {
      "_id": "...",
      "type": "blog",
      "title": "My First Blog Post",
      "description": "Full blog content...",
      "fileUrl": "/uploads/image-123.jpg",
      "createdAt": "2025-01-01T00:00:00.000Z"
    }
  ]
}
```

#### Filter by Content Type
```
GET /api/public/content?type=blog
x-api-key: cms_a1b2c3d4e5f6...
```

#### Get Single Content
```
GET /api/public/content/:contentId
x-api-key: cms_a1b2c3d4e5f6...
```

---

### Rate Limits

| Route | Limit | Window |
|---|---|---|
| `/api/*` (general) | 100 requests | 15 minutes |
| `/api/auth/*` | 20 requests | 15 minutes |
| `/api/public/*` | 60 requests | 1 minute (per API key) |

When rate limited, you'll receive `429 Too Many Requests`.

---

## 🧪 Postman Testing Guide

### Setup Postman

1. **Import or create a new collection** called "Headless CMS"
2. **Create an environment** with these variables:

| Variable | Initial Value |
|---|---|
| `baseUrl` | `http://localhost:5000/api` |
| `token` | _(leave empty, set after login)_ |
| `projectId` | _(leave empty, set after creating project)_ |
| `apiKey` | _(leave empty, set after creating project)_ |

### Test Flow

#### Step 1: Register
- `POST` → `{{baseUrl}}/auth/register`
- Body (JSON): `{ "name": "Test User", "email": "test@test.com", "password": "123456" }`
- ✅ Copy the `token` from response → set `{{token}}` variable

#### Step 2: Login (alternative)
- `POST` → `{{baseUrl}}/auth/login`
- Body (JSON): `{ "email": "test@test.com", "password": "123456" }`
- ✅ Copy token → set `{{token}}`

#### Step 3: Create Project
- `POST` → `{{baseUrl}}/projects`
- Headers: `Authorization: Bearer {{token}}`
- Body (JSON): `{ "name": "My Website", "description": "Portfolio content" }`
- ✅ Copy `_id` → set `{{projectId}}`
- ✅ Copy `apiKey` → set `{{apiKey}}`

#### Step 4: Add Blog Content
- `POST` → `{{baseUrl}}/projects/{{projectId}}/content`
- Headers: `Authorization: Bearer {{token}}`
- Body (form-data):
  - `type`: `blog`
  - `title`: `My First Post`
  - `description`: `This is the content of my blog post`
  - `file`: [select an image file]

#### Step 5: Add Video Content
- `POST` → `{{baseUrl}}/projects/{{projectId}}/content`
- Headers: `Authorization: Bearer {{token}}`
- Body (JSON):
  ```json
  {
    "type": "video",
    "title": "Demo Video",
    "description": "Product demo",
    "videoUrl": "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
  }
  ```

#### Step 6: Test Public API
- `GET` → `{{baseUrl}}/public/content`
- Headers: `x-api-key: {{apiKey}}`
- ✅ No auth token needed — this is what external websites use!

#### Step 7: Filter Content
- `GET` → `{{baseUrl}}/public/content?type=blog`
- Headers: `x-api-key: {{apiKey}}`

### Postman Auto-Set Token Script

Add this to the **Tests** tab of your Login/Register request to auto-save the token:

```javascript
if (pm.response.code === 200 || pm.response.code === 201) {
    var json = pm.response.json();
    pm.environment.set("token", json.token);
}
```

---

## 🔧 Usage on Your Website

Once you have content in your CMS, fetch it from any website:

```javascript
// Fetch all content
const response = await fetch('http://localhost:5000/api/public/content', {
  headers: { 'x-api-key': 'cms_your_api_key_here' }
});
const { data } = await response.json();

// Filter by type
const blogs = await fetch('http://localhost:5000/api/public/content?type=blog', {
  headers: { 'x-api-key': 'cms_your_api_key_here' }
});
```

```html
<!-- Example: Display blog posts -->
<script>
  fetch('http://localhost:5000/api/public/content?type=blog', {
    headers: { 'x-api-key': 'YOUR_API_KEY' }
  })
  .then(res => res.json())
  .then(({ data }) => {
    data.forEach(post => {
      document.getElementById('posts').innerHTML += `
        <article>
          <h2>${post.title}</h2>
          <p>${post.description}</p>
          ${post.fileUrl ? `<img src="http://localhost:5000${post.fileUrl}" />` : ''}
        </article>
      `;
    });
  });
</script>
```

---

## 📝 License

MIT — use it however you like!
