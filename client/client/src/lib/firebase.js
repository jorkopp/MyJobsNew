// Opens the Google sign-in popup with Firebase.
import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider, signInWithPopup } from 'firebase/auth'

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

// without the settings the rest of the site still works, just not Google sign in
const auth = config.apiKey ? getAuth(initializeApp(config)) : null

/** Opens the Google popup and returns a token our API can check. */
export async function getGoogleToken() {
  if (!auth) throw new Error('Google sign in is not set up.')
  const provider = new GoogleAuthProvider()
  provider.setCustomParameters({ prompt: 'select_account' })
  try {
    const { user } = await signInWithPopup(auth, provider)
    return await user.getIdToken()
  } catch (err) {
    const closed = ['auth/popup-closed-by-user', 'auth/cancelled-popup-request'].includes(err.code)
    throw new Error(closed ? 'Google sign in was canceled.' : err.message, { cause: err })
  }
}
