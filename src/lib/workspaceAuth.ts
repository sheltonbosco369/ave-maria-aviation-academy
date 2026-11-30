import { getApp, getApps, initializeApp, type FirebaseOptions } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  type Auth,
  type User,
} from 'firebase/auth';

export const SCOPES = [
  'https://www.googleapis.com/auth/gmail.send',
  'https://www.googleapis.com/auth/spreadsheets',
] as const;

const localFirebaseModules = import.meta.glob<{ default: FirebaseOptions }>(
  '../../firebase-applet-config.json',
  { eager: true },
);

function resolveFirebaseConfig(): FirebaseOptions | null {
  const localConfig = Object.values(localFirebaseModules)[0]?.default;
  if (localConfig?.apiKey && localConfig?.projectId) {
    return localConfig;
  }
  return null;
}

const resolvedConfig = resolveFirebaseConfig();
const app = resolvedConfig
  ? getApps().length > 0
    ? getApp()
    : initializeApp(resolvedConfig)
  : null;
const auth: Auth | null = app ? getAuth(app) : null;

const provider = new GoogleAuthProvider();
for (const scope of SCOPES) {
  provider.addScope(scope);
}
provider.setCustomParameters({
  prompt: 'select_account',
});

// Flag to indicate if we are in the middle of a sign-in flow.
let isSigningIn = false;
// Cache the OAuth access token strictly in memory (never in localStorage or sessionStorage).
let cachedAccessToken: string | null = null;
let cachedUser: User | null = null;

export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void,
) => {
  if (!auth) {
    onAuthFailure?.();
    return () => {};
  }

  return onAuthStateChanged(auth, (user: User | null) => {
    cachedUser = user;
    if (user) {
      if (cachedAccessToken) {
        onAuthSuccess?.(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        onAuthFailure?.();
      }
    } else {
      cachedAccessToken = null;
      onAuthFailure?.();
    }
  });
};

// Must be called from a button click or user interaction.
export const googleSignIn = async (): Promise<{
  user: User;
  accessToken: string;
}> => {
  if (!auth) {
    throw new Error(
      'Google sign-in is only available when the academy Admissions Desk backend and Firebase configuration are active.',
    );
  }

  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Could not obtain Google access permission. Please try signing in again.');
    }

    cachedAccessToken = credential.accessToken;
    cachedUser = result.user;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
};

export const getAccessToken = (): string | null => cachedAccessToken;

export const getCurrentUser = (): User | null => cachedUser ?? auth?.currentUser ?? null;

export const clearCachedAccessToken = (): void => {
  cachedAccessToken = null;
};

export const logout = async (): Promise<void> => {
  cachedAccessToken = null;
  cachedUser = null;
  if (auth) {
    await auth.signOut();
  }
};
