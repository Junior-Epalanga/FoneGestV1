import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, signInAnonymously, type Auth } from 'firebase/auth';
import { initializeFirestore, persistentLocalCache, type Firestore } from 'firebase/firestore';

const required = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_STORAGE_BUCKET',
  'VITE_FIREBASE_MESSAGING_SENDER_ID',
  'VITE_FIREBASE_APP_ID',
] as const;

export function isFirebaseConfigured(): boolean {
  return required.every((k) => {
    const v = import.meta.env[k as keyof ImportMetaEnv];
    return typeof v === 'string' && v.length > 0 && !v.startsWith('YOUR_');
  });
}

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let firestore: Firestore | null = null;

export async function initFirebase(): Promise<{
  app: FirebaseApp;
  auth: Auth;
  firestore: Firestore;
}> {
  if (app && auth && firestore) return { app, auth, firestore };

  const config = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
  };

  app = initializeApp(config);
  auth = getAuth(app);
  await signInAnonymously(auth);

  firestore = initializeFirestore(app, {
    localCache: persistentLocalCache(),
  });

  return { app, auth, firestore };
}

export function getFirebaseInstances() {
  if (!app || !auth || !firestore) {
    throw new Error('Firebase não inicializado');
  }
  return { app, auth, firestore };
}
