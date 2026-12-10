# LensLoop

**Tagline:** *"A community through the lens."*

---

## Team Members

| Name | SRN |
| --- | --- |
| Harshini Reddy P | R25EF205 |
| Misba Thahseen | R25EF144 |
| Hemant Saxena | R25EF100 |
| Anvith EP | R25EF032 |

---

## 1. Project Introduction (In Simple Words)

**LensLoop** is a simple, clean photography social media website built with React. Think of it like a lightweight version of Instagram made just for sharing photos.

Anyone can create an account, log in, upload a photo from their computer with a caption, browse a gallery of photos shared by everyone, click any photo to enlarge it and leave comments, and check their own profile page to see all the photos they have posted.

We built this project to be easy to read, easy to explain, and easy to modify without needing a complicated backend server or database.

---

## 2. Problem Statement

Photographers need a simple, distraction-free space to showcase their photographs and receive feedback from people who appreciate their work. LensLoop provides a clean, photography-first community platform where users can publish images, read captions, and interact through comments without unnecessary clutter.

---

## 3. Technologies Used

- **React (JSX)** – Functional components and hooks (`useState`) for building the interactive user interface.
- **Vite** – Fast local development server and build tool.
- **HTML5 & HTML Canvas API** – Page structure and client-side image resizing/compression.
- **CSS3** – Minimal black, white, and light-grey responsive styling.
- **Web Crypto API (`PBKDF2`)** – Salted password hashing for local demonstration authentication.
- **Browser `localStorage`** – Persistent client-side storage for users, posts, comments, and login sessions.

---

## 4. Features Implemented

- **Account Registration & Login:**
  - Registration with Full Name, Username, Email, Password, and Confirm Password.
  - Validation for required fields, matching passwords, unique username, and unique email.
  - Salted PBKDF2 password hashing via `window.crypto.subtle` (for local demo purposes).
  - Persistent login session across page refreshes and clean logout.
- **Navigation Bar:**
  - Simple state-based navigation between **Home**, **Create Post**, **My Profile**, and **Logout**.
- **Home Photography Feed:**
  - Displays all uploaded photographs sorted newest-first.
  - Shows author `@username`, photograph, caption, publication date/time, and comments.
  - Helpful empty-state message when no posts exist yet.
- **Create Post & Image Compression:**
  - Accepts image files only, displays a live preview, and lets the user write a caption.
  - Uses the HTML Canvas API to resize images (max 1200px) and compress them to ~400 KB or less before saving.
  - Handles `localStorage` quota errors gracefully with clear messages.
- **Comments:**
  - Logged-in users can comment on any post; empty comments are blocked.
  - Comments appear immediately under the post with the commenter's `@username` and timestamp.
- **My Profile:**
  - Displays the logged-in user's full name, `@username`, email, total post count, and a responsive photo grid of their own uploads.

---

## 5. Folder Structure

```text
Online Photograph/
├── public/
├── src/
│   ├── components/
│   │   ├── CommentSection.jsx   # Displays comments and handles new comment submission
│   │   ├── CreatePost.jsx       # Image upload, Canvas compression, preview, and publish form
│   │   ├── Feed.jsx             # Sorts and renders all photography posts
│   │   ├── Login.jsx            # Login form and validation feedback
│   │   ├── Navbar.jsx           # Top navigation bar for switching sections
│   │   ├── PostCard.jsx         # Single post card (author, photo, caption, date, comments)
│   │   ├── Profile.jsx          # User info and grid of the user's own photographs
│   │   └── Register.jsx         # Account registration form
│   ├── utils/
│   │   ├── auth.js              # PBKDF2 password hashing, registration, and login checks
│   │   └── storage.js           # Safe localStorage read/write helpers and quota handling
│   ├── App.jsx                  # Main state manager and conditional page rendering
│   ├── index.css                # Minimal black-and-white responsive styles
│   └── main.jsx                 # React entry point
├── index.html
├── package.json
└── README.md
```

---

## 6. Instructions to Install and Run the Project

1. Make sure **Node.js** (v18 or newer) is installed on your computer.
2. Open a terminal in the project folder and install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open the local URL shown in the terminal (usually `http://localhost:5173`) in your browser.

---

## 7. Explanation of `localStorage`

Because LensLoop has no backend server or database, all data is saved directly in your browser's `localStorage` under three keys defined in `src/utils/storage.js`:

- `lensloop_users` – An array of registered user objects (`id`, `fullName`, `username`, `email`, `passwordSalt`, `passwordHash`, `createdAt`).
- `lensloop_posts` – An array of post objects (`id`, `authorId`, `imageData`, `caption`, `createdAt`, `comments`).
- `lensloop_currentUserId` – The `id` of the currently logged-in user so refreshing the page keeps you signed in.

Every time a user registers, logs in, logs out, publishes a photo, or adds a comment, React updates its state and writes the updated data back to `localStorage`.

---

## 8. Important Application Limitations

- **Browser-Only Storage:** Data is stored only inside the specific browser on the device you are using. Opening the app on a different browser or another computer will show separate data.
- **No Real-Time Online Sync:** Multiple accounts created in the *same* browser share the same feed and can comment on each other's posts, but there is no server synchronizing data across the internet.
- **Demo Authentication Only:** Although passwords are hashed with PBKDF2 in `src/utils/auth.js`, client-side browser authentication is for demonstration purposes only and is not secure for production use.
- **Storage Limit:** Browser `localStorage` typically has a ~5 MB limit per origin. Images are compressed to under 400 KB in `src/components/CreatePost.jsx` to fit more photos, and quota errors are caught in `src/utils/storage.js`.

---

## 9. Possible Future Enhancements

- Backend API and cloud database (e.g., PostgreSQL or MongoDB) for multi-device sync.
- Cloud object storage (e.g., S3 or Cloudinary) for full-resolution photographs.
- Like/bookmark buttons, user search, and following other photographers.
- Profile picture uploads and bio editing.
- Post deletion and caption editing.

---
