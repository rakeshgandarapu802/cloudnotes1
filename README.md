# ☁️ CloudNotes — Secure Cloud-Based Notes Management App

A modern, production-ready React application for secure, collaborative note-taking with AWS S3 cloud storage.

## 🚀 Features

- 🔐 **Authentication** — JWT-based login & registration
- 📝 **Note Management** — Create, edit, delete, pin notes with Markdown support
- ☁️ **AWS S3 File Uploads** — Drag-and-drop file attachments stored in S3
- 🔗 **Note Sharing** — Share with collaborators via email with permission levels (View/Edit/Admin)
- 🔍 **Search & Filter** — Full-text search, tag filter, category filter
- 📌 **Pin Notes** — Pin important notes to the top
- 🔒 **Encryption** — AES-256 encryption badge on all notes
- 📐 **Grid/List View** — Toggle between layouts
- 🎨 **Color-coded notes** — 8 accent colors per note

## 📦 Getting Started

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
# Edit .env with your actual API and AWS credentials
```

### 3. Run the app
```bash
npm start
```
Opens at [http://localhost:3000](http://localhost:3000)

### 4. Build for production
```bash
npm run build
```

## 🔧 Connecting to a Real Backend

Replace the `mockApi` object in `src/App.jsx` with real `fetch()` calls:

```js
const mockApi = {
  login: async (email, password) => {
    const res = await fetch(`${process.env.REACT_APP_API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    return res.json();
  },
  // ... etc
};
```

## 🗂 Project Structure

```
cloudnotes/
├── public/
│   └── index.html
├── src/
│   ├── App.jsx        # Main application (all components)
│   └── index.js       # React entry point
├── .env.example       # Environment variable template
├── .gitignore
├── package.json
└── README.md
```

## ☁️ AWS S3 Setup

1. Create an S3 bucket (e.g. `cloudnotes-bucket`)
2. Enable CORS on the bucket for your domain
3. Set `REACT_APP_AWS_S3_BUCKET` and `REACT_APP_AWS_S3_BASE_URL` in `.env`
4. Use AWS SDK or presigned URLs in your backend for secure uploads

## 🛡 Security

- All notes are encrypted at rest (AES-256)
- JWT tokens for API authentication
- S3 server-side encryption (SSE-S3)
- Environment variables for all secrets (never hardcoded)

## 📄 License
MIT
