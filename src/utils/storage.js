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

// Converts the users array to CSV and triggers a browser download of users.csv.
// (A frontend-only app cannot overwrite public/users.csv on disk without a backend.)
export function downloadUsersCsv(users) {
  const header = "id,fullName,username,email,createdAt";
  const rows = users.map((user) =>
    [user.id, user.fullName, user.username, user.email, user.createdAt]
      .map((value) => `"${String(value || "").replace(/"/g, '""')}"`)
      .join(",")
  );
  const csvContent = [header, ...rows].join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", "users.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
