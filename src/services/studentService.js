import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut as fbSignOut,
  onAuthStateChanged,
  updateProfile,
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db, isFirebaseConfigured } from "../firebase/firebase";
import * as demo from "./demoBackend";

// One API for the whole app. Every screen calls these functions and never
// touches Firebase directly, which is what lets demo mode be a drop-in.

export const STUDENTS_COLLECTION = "students";

/** The shape every new account starts with, so no screen has to null-check. */
export function emptyProfile(user, extra = {}) {
  return {
    uid: user.uid,
    email: user.email,
    firstName: "",
    lastName: "",
    grade: "",
    school: "",
    state: "",
    specialPrograms: [],
    careerGoals: [],
    dreamJob: "",
    collegeGoal: "",
    undecided: false,
    favoriteSubjects: [],
    hobbies: [],
    scenarios: [],
    interests: [],
    schedule: {
      schoolHours: "",
      clubs: "",
      sports: "",
      extracurriculars: "",
      job: "",
      familyResponsibilities: "",
    },
    barriers: [],
    otherBarrier: "",
    onboardingComplete: false,
    completedTasks: [],
    savedOpportunities: [],
    completedOpportunities: [],
    dismissedOpportunities: [],
    createdAt: new Date().toISOString(),
    ...extra,
  };
}

export function subscribeToAuth(callback) {
  if (!isFirebaseConfigured) return demo.onAuthChange(callback);
  return onAuthStateChanged(auth, (user) =>
    callback(user ? { uid: user.uid, email: user.email, displayName: user.displayName } : null)
  );
}

/**
 * Returns both the user and the freshly created profile. The caller seeds the
 * profile into context directly rather than waiting for the auth listener —
 * that listener can fire before the profile write lands, and a signed-in user
 * with a null profile would slip past the onboarding gate.
 */
export async function signUp({ email, password, firstName, lastName }) {
  const displayName = `${firstName} ${lastName}`.trim();
  const build = (user) => emptyProfile(user, { firstName, lastName });

  if (!isFirebaseConfigured) {
    const user = await demo.signUp(email, password, displayName, build);
    return { user, profile: build(user) };
  }

  const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
  await updateProfile(credential.user, { displayName });

  const user = { uid: credential.user.uid, email: credential.user.email, displayName };
  const profile = build(user);
  await setDoc(doc(db, STUDENTS_COLLECTION, user.uid), profile);
  return { user, profile };
}

export async function signIn({ email, password }) {
  if (!isFirebaseConfigured) return demo.signIn(email, password);
  const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
  return {
    uid: credential.user.uid,
    email: credential.user.email,
    displayName: credential.user.displayName,
  };
}

export async function signOut() {
  if (!isFirebaseConfigured) return demo.signOut();
  return fbSignOut(auth);
}

export async function sendPasswordReset(email) {
  if (!isFirebaseConfigured) return demo.sendReset(email);
  return sendPasswordResetEmail(auth, email.trim());
}

export async function loadProfile(uid) {
  if (!isFirebaseConfigured) return demo.loadProfile(uid);
  const snapshot = await getDoc(doc(db, STUDENTS_COLLECTION, uid));
  return snapshot.exists() ? snapshot.data() : null;
}

/**
 * Merge-write. Every screen that changes something — onboarding, checking off a
 * task, saving an opportunity — goes through here, so the profile stays the one
 * source of truth that recommendations regenerate from.
 */
export async function saveProfile(uid, patch) {
  const data = { ...patch, updatedAt: new Date().toISOString() };
  if (!isFirebaseConfigured) return demo.saveProfile(uid, data);
  return setDoc(doc(db, STUDENTS_COLLECTION, uid), data, { merge: true });
}
