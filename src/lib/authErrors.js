// Firebase error codes are not safe to show a student. Map every code we can
// actually hit onto plain language, and fall back to something calm rather than
// leaking a raw SDK message.

const MESSAGES = {
  "auth/invalid-credential": "Incorrect email or password.",
  "auth/wrong-password": "Incorrect email or password.",
  "auth/user-not-found": "No account exists with that email.",
  "auth/invalid-email": "That doesn't look like a valid email address.",
  "auth/user-disabled": "This account has been disabled. Contact support for help.",
  "auth/too-many-requests": "Too many attempts. Wait a few minutes and try again.",
  "auth/email-already-in-use": "An account already exists with this email.",
  "auth/weak-password": "Password must be at least 6 characters.",
  "auth/missing-password": "Please enter your password.",
  "auth/network-request-failed": "Couldn't reach the server. Check your connection and try again.",
  "auth/operation-not-allowed": "Email sign-in isn't enabled for this project yet.",

  // The failure mode this project actually shipped with: a dead or missing web
  // API key. Say what it is instead of showing "auth/api-key-not-valid".
  "auth/api-key-not-valid": "Compass isn't connected to its account service yet. Check the Firebase settings.",
  "auth/invalid-api-key": "Compass isn't connected to its account service yet. Check the Firebase settings.",
  "auth/configuration-not-found": "Compass isn't connected to its account service yet. Check the Firebase settings.",
};

export function friendlyAuthError(error) {
  if (!error) return "Something went wrong. Please try again.";

  const code = error.code || "";
  if (MESSAGES[code]) return MESSAGES[code];

  // Some SDK builds surface the key problem in the message rather than the code.
  if (/api-key-not-valid|api key not valid/i.test(error.message || "")) {
    return MESSAGES["auth/api-key-not-valid"];
  }

  return "Something went wrong. Please try again.";
}
