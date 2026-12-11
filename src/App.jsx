import { useEffect, useState } from "react";
import Navbar from "./components/Navbar";
import Login from "./components/Login";
import Register from "./components/Register";
import Feed from "./components/Feed";
import CreatePost from "./components/CreatePost";
import Profile from "./components/Profile";
import {
  getUsers,
  saveUsers,
  getPosts,
  savePosts,
  getCurrentUserId,
  saveCurrentUserId,
  getSamplePosts,
} from "./utils/storage";
import {
  registerUser,
  loginUser,
  loadSampleUsersFromCsv,
} from "./utils/auth";

// Main application component: manages user session, posts, and page navigation.
function App() {
  // Load initial users, posts, and session from localStorage when the app starts.
  const [users, setUsers] = useState(() => getUsers());
  const [posts, setPosts] = useState(() => {
    const savedPosts = getPosts();
    const samplePosts = getSamplePosts();
    const savedPostIds = new Set(savedPosts.map((post) => post.id));

    // Add any missing sample posts without deleting posts created by the user.
    const missingSamplePosts = samplePosts.filter(
      (post) => !savedPostIds.has(post.id)
    );
    const combinedPosts = [...savedPosts, ...missingSamplePosts];

    if (missingSamplePosts.length > 0) {
      savePosts(combinedPosts);
    }

    return combinedPosts;
  });
  const [currentUserId, setCurrentUserId] = useState(() => {
    const savedId = getCurrentUserId();
    const savedUsers = getUsers();
    const userExists = savedUsers.some((user) => user.id === savedId);
    return userExists ? savedId : null;
  });

  // Track which auth screen ("login" or "register") and main page ("home", "create", "profile") to show.
  const [authView, setAuthView] = useState("login");
  const [authNotice, setAuthNotice] = useState("");
  const [activePage, setActivePage] = useState("home");

  // Load sample accounts and merge only missing ones with accounts already saved locally.
  useEffect(() => {
    let isMounted = true;

    loadSampleUsersFromCsv().then((sampleUsers) => {
      if (!isMounted || sampleUsers.length === 0) {
        return;
      }

      // Re-read storage so accounts registered while the CSV is loading are preserved.
      const storedUsers = getUsers();
      const missingSampleUsers = sampleUsers.filter((sampleUser) =>
        !storedUsers.some(
          (user) =>
            user.id === sampleUser.id ||
            user.email?.toLowerCase() === sampleUser.email.toLowerCase() ||
            user.username?.toLowerCase() === sampleUser.username.toLowerCase()
        )
      );

      if (missingSampleUsers.length === 0) {
        return;
      }

      const combinedUsers = [...storedUsers, ...missingSampleUsers];
      const saveResult = saveUsers(combinedUsers);

      if (saveResult.success) {
        setUsers(combinedUsers);
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  // Find the full user object for the currently logged-in user.
  const currentUser =
    users.find((user) => user.id === currentUserId) || null;

  // Registers a new user and saves them to localStorage.
  async function handleRegister(formData) {
    const result = await registerUser(formData, users);
    if (!result.success) {
      return result;
    }

    const updatedUsers = [...users, result.user];
    const saveResult = saveUsers(updatedUsers);
    if (!saveResult.success) {
      return saveResult;
    }

    setUsers(updatedUsers);
    setAuthNotice("Account created successfully! Please log in.");
    setAuthView("login");
    return { success: true };
  }

  // Verifies login credentials and persists the active session ID.
  async function handleLogin(identifier, password) {
    const result = await loginUser(identifier, password, users);
    if (!result.success) {
      return result;
    }

    const sessionResult = saveCurrentUserId(result.user.id);
    if (!sessionResult.success) {
      return sessionResult;
    }

    setCurrentUserId(result.user.id);
    setAuthNotice("");
    setActivePage("home");
    return { success: true };
  }

  // Logs out the current user without deleting any accounts, posts, or comments.
  function handleLogout() {
    saveCurrentUserId(null);
    setCurrentUserId(null);
    setAuthView("login");
    setActivePage("home");
  }

  // Publishes a new photograph and stores its compressed Data URL in this browser.
  function handlePublishPost({ imageData, caption }) {
    if (!currentUser) {
      return { success: false, error: "You must be logged in to publish." };
    }

    const newPost = {
      id: `post_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      authorId: currentUser.id,
      imageData,
      caption,
      createdAt: new Date().toISOString(),
      comments: [],
    };

    const updatedPosts = [newPost, ...posts];
    const saveResult = savePosts(updatedPosts);
    if (!saveResult.success) {
      return saveResult;
    }

    setPosts(updatedPosts);
    setActivePage("home");
    return { success: true };
  }

  // Adds a comment to a specific post and saves the updated posts array.
  function handleAddComment(postId, commentText) {
    if (!currentUser) {
      return { success: false, error: "You must be logged in to comment." };
    }

    const newComment = {
      id: `comment_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      userId: currentUser.id,
      text: commentText,
      createdAt: new Date().toISOString(),
    };

    // Map over posts to append the new comment only to the matching post.
    const updatedPosts = posts.map((post) => {
      if (post.id !== postId) {
        return post;
      }
      return {
        ...post,
        comments: [...post.comments, newComment],
      };
    });

    const saveResult = savePosts(updatedPosts);
    if (!saveResult.success) {
      return saveResult;
    }

    setPosts(updatedPosts);
    return { success: true };
  }

  // Show Login or Register screen when no user is logged in.
  if (!currentUser) {
    return (
      <div className="auth-page">
        {authView === "login" ? (
          <Login
            onLogin={handleLogin}
            noticeMessage={authNotice}
            onSwitchToRegister={() => {
              setAuthNotice("");
              setAuthView("register");
            }}
          />
        ) : (
          <Register
            onRegister={handleRegister}
            onSwitchToLogin={() => {
              setAuthNotice("");
              setAuthView("login");
            }}
          />
        )}
      </div>
    );
  }

  // Show the main LensLoop interface when logged in.
  return (
    <div className="app-shell">
      <Navbar
        activePage={activePage}
        onNavigate={setActivePage}
        onLogout={handleLogout}
        currentUser={currentUser}
      />

      <main className="main-content">
        {activePage === "home" && (
          <Feed
            posts={posts}
            users={users}
            onAddComment={handleAddComment}
            onCreatePostClick={() => setActivePage("create")}
          />
        )}

        {activePage === "create" && (
          <CreatePost
            onPublish={handlePublishPost}
            onCancel={() => setActivePage("home")}
          />
        )}

        {activePage === "profile" && (
          <Profile
            currentUser={currentUser}
            posts={posts}
            onBackToHome={() => setActivePage("home")}
            onCreatePost={() => setActivePage("create")}
          />
        )}
      </main>
    </div>
  );
}

export default App;
