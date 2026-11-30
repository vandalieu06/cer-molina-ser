import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { getFirestore, type Firestore } from "firebase-admin/firestore";

import { env, firebasePrivateKey } from "@lib/env";

/**
 * Firebase Admin solo se inicializa cuando llega la primera petición que lo usa.
 * Así `pnpm build` (público y sin secretos) y el CI no necesitan credenciales.
 */
let cachedApp: App | null = null;

export function getFirebaseApp(): App {
  if (cachedApp) return cachedApp;

  const existing = getApps()[0];
  if (existing) {
    cachedApp = existing;
    return cachedApp;
  }

  cachedApp = initializeApp({
    credential: cert({
      projectId: env("FIREBASE_PROJECT_ID"),
      clientEmail: env("FIREBASE_CLIENT_EMAIL"),
      privateKey: firebasePrivateKey(),
    }),
    projectId: env("FIREBASE_PROJECT_ID"),
  });

  return cachedApp;
}

export function getDb(): Firestore {
  return getFirestore(getFirebaseApp());
}

export function getAuthAdmin(): Auth {
  return getAuth(getFirebaseApp());
}
