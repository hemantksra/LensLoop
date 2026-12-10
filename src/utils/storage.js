// LocalStorage keys used across the LensLoop application.
export const STORAGE_KEYS = {
  USERS: "lensloop_users",
  POSTS: "lensloop_posts",
  CURRENT_USER_ID: "lensloop_currentUserId",
};

// Reads and parses a JSON array from localStorage safely.
// Returns an empty array if the key is missing or contains invalid data.
function readArrayFromStorage(key) {
  try {
    const rawData = localStorage.getItem(key);
    if (!rawData) {
      return [];
    }

    const parsedData = JSON.parse(rawData);
    return Array.isArray(parsedData) ? parsedData : [];
  } catch (error) {
    console.error(`Failed to read "${key}" from localStorage:`, error);
    return [];
  }
}

// Writes data to localStorage and handles storage quota errors gracefully.
// Returns { success: true } or { success: false, error: "..." }.
function writeToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return { success: true };
  } catch (error) {
    console.error(`Failed to save "${key}" to localStorage:`, error);

    // Detect browser storage quota exceeded errors.
    const isQuotaError =
      error instanceof DOMException &&
      (error.name === "QuotaExceededError" ||
        error.name === "NS_ERROR_DOM_QUOTA_REACHED");

    if (isQuotaError) {
      return {
        success: false,
        error:
          "Browser storage limit reached. Try uploading a smaller photo or removing older posts.",
      };
    }

    return {
      success: false,
      error: "Could not save data to localStorage. Please check browser settings.",
    };
  }
}

// Reads all registered users from localStorage.
export function getUsers() {
  return readArrayFromStorage(STORAGE_KEYS.USERS);
}

// Saves the updated users array to localStorage.
export function saveUsers(users) {
  return writeToStorage(STORAGE_KEYS.USERS, users);
}

// Reads all photography posts from localStorage.
export function getPosts() {
  return readArrayFromStorage(STORAGE_KEYS.POSTS);
}

// Saves the updated posts array to localStorage.
export function savePosts(posts) {
  return writeToStorage(STORAGE_KEYS.POSTS, posts);
}

// Reads the currently logged-in user's ID from localStorage.
export function getCurrentUserId() {
  try {
    return localStorage.getItem(STORAGE_KEYS.CURRENT_USER_ID) || null;
  } catch (error) {
    console.error("Failed to read current user ID from localStorage:", error);
    return null;
  }
}

// Saves or clears the currently logged-in user's ID in localStorage.
export function saveCurrentUserId(userId) {
  try {
    if (userId) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER_ID, userId);
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER_ID);
    }
    return { success: true };
  } catch (error) {
    console.error("Failed to update current user session:", error);
    return {
      success: false,
      error: "Could not update login session in localStorage.",
    };
  }
}

// Sends the updated users CSV to the Vite dev middleware so public/users.csv is updated on disk.
export async function updateUsersCsv(users) {
  const header = "id,fullName,username,email,createdAt";
  const rows = users.map((user) =>
    [user.id, user.fullName, user.username, user.email, user.createdAt]
      .map((value) => `"${String(value || "").replace(/"/g, '""')}"`)
      .join(",")
  );
  const csvContent = `${[header, ...rows].join("\n")}\n`;

  try {
    await fetch("/api/update-users-csv", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ csv: csvContent }),
    });
  } catch (error) {
    console.error("Could not update public/users.csv:", error);
  }
}

// Saves an uploaded photo to public/photos/ via the Vite dev middleware
// and returns its public URL path (e.g. /photos/photo_user_123.jpg).
export async function savePhotoToFolder(imageData, userId) {
  try {
    const response = await fetch("/api/save-photo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ imageData, userId }),
    });

    if (!response.ok) {
      return { success: false, imagePath: imageData };
    }

    const data = await response.json();
    if (data.success && data.imagePath) {
      return { success: true, imagePath: data.imagePath };
    }
    return { success: false, imagePath: imageData };
  } catch (error) {
    console.error("Could not save photo to public/photos/:", error);
    return { success: false, imagePath: imageData };
  }
}

// Initial sample posts linking all 10 local photos in public/photos/ to the sample users.
export function getSamplePosts() {
  return [
    {
      id: "post_sample_1",
      authorId: "user_sample_1",
      imageData: "/photos/Screenshot%202026-12-10%20105144.png",
      caption: "Morning light and quiet streets.",
      createdAt: "2026-12-10T09:30:00.000Z",
      comments: [],
    },
    {
      id: "post_sample_2",
      authorId: "user_sample_2",
      imageData: "/photos/Screenshot%202026-12-10%20105224.png",
      caption: "Chasing shadows and clean lines.",
      createdAt: "2026-12-10T09:35:00.000Z",
      comments: [],
    },
    {
      id: "post_sample_3",
      authorId: "user_sample_3",
      imageData: "/photos/Screenshot%202026-12-10%20105311.png",
      caption: "A calm moment captured through the lens.",
      createdAt: "2026-12-10T09:40:00.000Z",
      comments: [],
    },
    {
      id: "post_sample_4",
      authorId: "user_sample_4",
      imageData: "/photos/Screenshot%202026-12-10%20105417.png",
      caption: "Details you only notice when you slow down.",
      createdAt: "2026-12-10T09:45:00.000Z",
      comments: [],
    },
    {
      id: "post_sample_5",
      authorId: "user_sample_5",
      imageData: "/photos/Screenshot%202026-12-10%20105447.png",
      caption: "Natural tones and soft afternoon light.",
      createdAt: "2026-12-10T09:50:00.000Z",
      comments: [],
    },
    {
      id: "post_sample_6",
      authorId: "user_sample_1",
      imageData: "/photos/Screenshot%202026-12-10%20105540.png",
      caption: "Framing the everyday in a new way.",
      createdAt: "2026-12-10T09:55:00.000Z",
      comments: [],
    },
    {
      id: "post_sample_7",
      authorId: "user_sample_2",
      imageData: "/photos/Screenshot%202026-12-10%20105800.png",
      caption: "Golden hour reflections.",
      createdAt: "2026-12-10T10:00:00.000Z",
      comments: [],
    },
    {
      id: "post_sample_8",
      authorId: "user_sample_3",
      imageData: "/photos/Screenshot%202026-12-10%20110041.png",
      caption: "Simple composition, strong contrast.",
      createdAt: "2026-12-10T10:05:00.000Z",
      comments: [],
    },
    {
      id: "post_sample_9",
      authorId: "user_sample_4",
      imageData: "/photos/Screenshot%202026-12-10%20110109.png",
      caption: "Weekend walk with the camera.",
      createdAt: "2026-12-10T10:10:00.000Z",
      comments: [],
    },
    {
      id: "post_sample_10",
      authorId: "user_sample_5",
      imageData: "/photos/Screenshot%202026-12-10%20110224.png",
      caption: "One last frame before sunset.",
      createdAt: "2026-12-10T10:15:00.000Z",
      comments: [],
    },
  ];
}
