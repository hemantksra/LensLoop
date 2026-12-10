// NOTE: This is a local demonstration authentication helper using browser storage.
// It is NOT secure production authentication because all user data lives in the browser.

// Converts a Uint8Array of bytes into a hexadecimal string for storage.
function bytesToHex(bytes) {
  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

// Converts a hexadecimal string back into a Uint8Array.
function hexToBytes(hex) {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.slice(i, i + 2), 16);
  }
  return bytes;
}

// Generates a salted PBKDF2 password hash using the browser's built-in Web Crypto API.
// If existingSaltHex is omitted, a new random 16-byte salt is created.
export async function hashPassword(password, existingSaltHex = null) {
  const encoder = new TextEncoder();
  const saltBytes = existingSaltHex
    ? hexToBytes(existingSaltHex)
    : window.crypto.getRandomValues(new Uint8Array(16));

  // Import the plain password as key material for PBKDF2.
  const keyMaterial = await window.crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveBits"]
  );

  // Derive a 256-bit hash using SHA-256 and 100,000 iterations.
  const derivedBits = await window.crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: saltBytes,
      iterations: 100000,
      hash: "SHA-256",
    },
    keyMaterial,
    256
  );

  return {
    salt: bytesToHex(saltBytes),
    hash: bytesToHex(new Uint8Array(derivedBits)),
  };
}

// Verifies a plain-text password against a stored salt and PBKDF2 hash.
export async function verifyPassword(password, storedSalt, storedHash) {
  if (!storedSalt || !storedHash) {
    return false;
  }

  const { hash } = await hashPassword(password, storedSalt);
  return hash === storedHash;
}

// Validates registration inputs and creates a new user object.
// Returns { success: true, user } or { success: false, error }.
export async function registerUser(formData, existingUsers) {
  const fullName = formData.fullName.trim();
  const username = formData.username.trim();
  const email = formData.email.trim().toLowerCase();
  const password = formData.password;
  const confirmPassword = formData.confirmPassword;

  // Ensure all required fields are filled.
  if (!fullName || !username || !email || !password || !confirmPassword) {
    return { success: false, error: "All fields are required." };
  }

  // Ensure password and confirmation match.
  if (password !== confirmPassword) {
    return { success: false, error: "Passwords do not match." };
  }

  // Check if the username is already taken (case-insensitive).
  const usernameExists = existingUsers.some(
    (user) => user.username.toLowerCase() === username.toLowerCase()
  );
  if (usernameExists) {
    return { success: false, error: "That username is already taken." };
  }

  // Check if the email is already registered.
  const emailExists = existingUsers.some(
    (user) => user.email.toLowerCase() === email
  );
  if (emailExists) {
    return { success: false, error: "An account with that email already exists." };
  }

  // Hash the password before saving the user object.
  const { salt, hash } = await hashPassword(password);

  const newUser = {
    id: `user_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    fullName,
    username,
    email,
    passwordSalt: salt,
    passwordHash: hash,
    createdAt: new Date().toISOString(),
  };

  return { success: true, user: newUser };
}

// Checks login credentials (email or username + password) against stored users.
// Returns { success: true, user } or { success: false, error }.
export async function loginUser(identifier, password, existingUsers) {
  const cleanedIdentifier = identifier.trim().toLowerCase();

  if (!cleanedIdentifier || !password) {
    return {
      success: false,
      error: "Please enter both your email/username and password.",
    };
  }

  // Find a user whose email or username matches the input.
  const matchedUser = existingUsers.find(
    (user) =>
      user.email.toLowerCase() === cleanedIdentifier ||
      user.username.toLowerCase() === cleanedIdentifier
  );

  if (!matchedUser) {
    return { success: false, error: "Invalid username/email or password." };
  }

  // Verify the entered password against the stored PBKDF2 hash.
  const isPasswordValid = await verifyPassword(
    password,
    matchedUser.passwordSalt,
    matchedUser.passwordHash
  );

  if (!isPasswordValid) {
    return { success: false, error: "Invalid username/email or password." };
  }

  return { success: true, user: matchedUser };
}

// Loads initial sample users from /users.csv and hashes their passwords for localStorage.
export async function loadSampleUsersFromCsv() {
  try {
    const response = await fetch("/users.csv");
    if (!response.ok) {
      return [];
    }

    const csvText = await response.text();
    const lines = csvText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    // Skip the header row (id,fullName,username,email,password,createdAt).
    if (lines.length <= 1) {
      return [];
    }

    const sampleUsers = [];
    for (let i = 1; i < lines.length; i += 1) {
      const [id, fullName, username, email, password, createdAt] = lines[i]
        .split(",")
        .map((cell) => cell.trim());

      if (!id || !fullName || !username || !email || !password) {
        continue;
      }

      const { salt, hash } = await hashPassword(password);
      sampleUsers.push({
        id,
        fullName,
        username,
        email: email.toLowerCase(),
        passwordSalt: salt,
        passwordHash: hash,
        createdAt: createdAt || new Date().toISOString(),
      });
    }

    return sampleUsers;
  } catch (error) {
    console.error("Failed to load sample users from /users.csv:", error);
    return [];
  }
}
