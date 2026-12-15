// Checks that a Google sign-in token is real.
const admin = require("firebase-admin");

/** Checking a token only needs the project id, not a private key. */
async function verifyGoogleIdToken(idToken) {
  if (!admin.apps.length) admin.initializeApp({ projectId: process.env.FIREBASE_PROJECT_ID });
  return admin.auth().verifyIdToken(idToken);
}

module.exports = { verifyGoogleIdToken };
