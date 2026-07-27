// Local stand-in for Firebase, used only when no Firebase config is present.
//
// This exists so the app is reviewable and demonstrable without credentials —
// it is NOT a security boundary and is not meant for real users. Data lives in
// this browser's localStorage and never leaves the device. The moment a real
// Firebase config is supplied, `isFirebaseConfigured` flips and none of this
// code runs.

const USERS_KEY = "compass.demo.users";
const SESSION_KEY = "compass.demo.session";
const PROFILE_KEY = (uid) => `compass.demo.profile.${uid}`;

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// Not password security — just avoiding plaintext passwords sitting in devtools
// on a shared school computer while the demo is being reviewed.
async function digest(password) {
  const bytes = new TextEncoder().encode(`compass-demo:${password}`);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function fail(code) {
  const err = new Error(code);
  err.code = code;
  return err;
}

const listeners = new Set();

function notify() {
  const user = currentUser();
  listeners.forEach((fn) => fn(user));
}

export function currentUser() {
  const session = read(SESSION_KEY, null);
  if (!session) return null;
  const users = read(USERS_KEY, {});
  const record = users[session.uid];
  return record ? { uid: record.uid, email: record.email, displayName: record.displayName } : null;
}

export function onAuthChange(callback) {
  listeners.add(callback);
  // Match Firebase's contract: fire once with the current state.
  queueMicrotask(() => callback(currentUser()));
  return () => listeners.delete(callback);
}

/**
 * `buildProfile` receives the new user and returns the profile to persist. The
 * profile is written before the session is opened, so auth subscribers never
 * observe a signed-in user without a profile.
 */
export async function signUp(email, password, displayName, buildProfile) {
  const users = read(USERS_KEY, {});
  const normalized = email.trim().toLowerCase();

  if (Object.values(users).some((u) => u.email === normalized)) {
    throw fail("auth/email-already-in-use");
  }
  if (password.length < 6) throw fail("auth/weak-password");

  const uid = `demo_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  const user = { uid, email: normalized, displayName };

  users[uid] = { ...user, passwordHash: await digest(password) };
  write(USERS_KEY, users);
  write(PROFILE_KEY(uid), buildProfile(user));

  write(SESSION_KEY, { uid });
  notify();
  return user;
}

export async function signIn(email, password) {
  const users = read(USERS_KEY, {});
  const normalized = email.trim().toLowerCase();
  const record = Object.values(users).find((u) => u.email === normalized);

  if (!record) throw fail("auth/user-not-found");
  if (record.passwordHash !== (await digest(password))) throw fail("auth/invalid-credential");

  write(SESSION_KEY, { uid: record.uid });
  notify();
  return { uid: record.uid, email: record.email, displayName: record.displayName };
}

export async function signOut() {
  localStorage.removeItem(SESSION_KEY);
  notify();
}

export async function sendReset(email) {
  const users = read(USERS_KEY, {});
  const normalized = email.trim().toLowerCase();
  if (!Object.values(users).some((u) => u.email === normalized)) {
    throw fail("auth/user-not-found");
  }
  // No mail service in demo mode. The UI says so.
}

export async function loadProfile(uid) {
  return read(PROFILE_KEY(uid), null);
}

export async function saveProfile(uid, data) {
  const existing = read(PROFILE_KEY(uid), {});
  write(PROFILE_KEY(uid), { ...existing, ...data });
}
