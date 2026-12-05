import {
  GoogleSignin,
  isErrorWithCode,
  statusCodes,
} from '@react-native-google-signin/google-signin';
import {
  GoogleAuthProvider,
  User,
  onAuthStateChanged,
  signInWithCredential,
  signOut,
} from 'firebase/auth';
import { auth } from '../../FirebaseConfig';

GoogleSignin.configure({
  webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
});

/**
 * Signs the user in via Google OAuth and links the credential to Firebase Auth.
 * Returns null if the user cancels the sign-in flow.
 */
export async function signInWithGoogle(): Promise<User | null> {
  try {
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    const response = await GoogleSignin.signIn();

    if (response.type !== 'success') {
      return null;
    }

    const { idToken } = response.data;
    if (!idToken) {
      throw new Error('Token ID Google tidak ditemukan.');
    }

    const credential = GoogleAuthProvider.credential(idToken);
    const userCredential = await signInWithCredential(auth, credential);
    return userCredential.user;
  } catch (error) {
    if (isErrorWithCode(error)) {
      if (error.code === statusCodes.SIGN_IN_CANCELLED) {
        return null;
      }
      if (error.code === statusCodes.IN_PROGRESS) {
        throw new Error('Proses login sedang berlangsung.');
      }
      if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        throw new Error('Google Play Services tidak tersedia atau perlu diperbarui.');
      }
    }
    throw error;
  }
}

/**
 * Signs out from both Firebase Authentication and the local Google Sign-In session.
 */
export async function signOutUser(): Promise<void> {
  await signOut(auth);
  if (GoogleSignin.hasPreviousSignIn()) {
    await GoogleSignin.signOut();
  }
}

/**
 * Subscribes to Firebase Authentication state changes.
 */
export function subscribeToAuthChanges(
  callback: (user: User | null) => void
): () => void {
  return onAuthStateChanged(auth, callback);
}
